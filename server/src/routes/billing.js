import { Router } from 'express';
import Stripe from 'stripe';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { ah, badRequest, conflict, forbidden, notFound, unavailable } from '../lib/errors.js';
import { parse, z, reqStr } from '../lib/validate.js';
import { audit } from '../lib/audit.js';
import { notify } from '../lib/activity.js';
import { getSetting } from '../lib/settings.js';
import { effectivePlan, usage, invalidatePlans, storageStatus, STORAGE_MB } from '../lib/plans.js';
import { withLock } from '../lib/locks.js';
import { requireAuth } from '../middleware/auth.js';
import { redeemLimiter } from '../middleware/security.js';
import { getStripe, requireStripe, stripeMode } from '../services/stripe.js';
import { trialSettings } from '../services/billing/trial.js';
import { redeemPlanCode } from '../services/billing/coupons.js';
import { billingProvider, paddleConfig, paddleMode } from '../services/paddle.js';
import { paddleCheckout, paddleCancel, paddleResume, paddleChangePlan, paddlePortalUrl, paddleInvoiceUrl } from '../services/billing/paddleBilling.js';
import { polarConfig, polarMode } from '../services/polar.js';
import { polarCheckout, polarCancel, polarResume, polarChangePlan, polarPortalUrl } from '../services/billing/polarBilling.js';
import { manualMethods, manualMode, startManualPayment, submitManualPayment, cancelManualPayment, shapeClaim, MANUAL_METHODS } from '../services/billing/manual.js';

const r = Router();
// Signature verification is a local HMAC check and needs no real API key.
const verifier = new Stripe('sk_test_signature_verification_only');

/** File storage included with a plan (see STORAGE_MB in lib/plans.js); per member on Teams plans. */
const planStorageMb = (p) => (p.key === 'free' ? STORAGE_MB.free : p.perSeat ? STORAGE_MB.teamPerMember : STORAGE_MB.paid);

export function planFeatures(p) {
  const n = (v, unit) => (v < 0 ? `Unlimited ${unit}` : `${v.toLocaleString('en-US')} ${unit}`);
  const f = [
    n(p.maxCarriers, 'carrier records'),
    `${n(p.maxDiscoveryPerDay, 'FMCSA leads saved')} / day`,
    `Find leads: ${n(p.monthlyLeadGenLimit, 'leads')} / month, ${n(p.maxLeadGenerators, p.maxLeadGenerators === 1 ? 'saved generator' : 'saved generators')}${p.leadGenAutoRun ? ', scheduled runs' : ''}`,
    `${n(p.dailyEmailLimit, 'emails')} / day`,
    `${n(p.monthlyAiMessages, 'AI messages')} / month`,
    n(p.maxSequences, p.maxSequences === 1 ? 'sequence' : 'sequences'),
    p.maxAutomations === 0 ? 'No automations' : n(p.maxAutomations, p.maxAutomations === 1 ? 'automation' : 'automations'),
    'CRM, pipeline, prospecting & follow-ups',
  ];
  const storageMb = planStorageMb(p);
  f.push(`${storageMb >= 1024 ? `${Math.round((storageMb / 1024) * 10) / 10} GB` : `${storageMb} MB`} file storage${p.perSeat ? ' per member' : ''}`);
  if (p.advancedReports) f.push('Advanced reporting');
  if (p.trainingIncluded) f.push('Dispatch training entitlement');
  if (p.teamFeatures) f.push('Sales and dispatcher roles, permissions per role and member, signed carriers handed to dispatch, manager overview');
  return f;
}

const publicPlan = (p, provider = 'stripe', polarProducts = {}) => ({
  id: p.id, key: p.key, name: p.name, description: p.description, priceCents: p.priceCents, interval: p.interval,
  perSeat: p.perSeat, minSeats: p.minSeats, trialDays: p.trialDays,
  purchasable: p.key !== 'free' && (provider === 'manual' ? !!p.priceCents : !!(provider === 'paddle' ? p.paddlePriceId : provider === 'polar' ? polarProducts[p.key] : p.stripePriceId)),
  limits: {
    maxCarriers: p.maxCarriers, dailyEmailLimit: p.dailyEmailLimit, monthlyAiMessages: p.monthlyAiMessages, maxSequences: p.maxSequences,
    maxAutomations: p.maxAutomations, maxDiscoveryPerDay: p.maxDiscoveryPerDay,
    monthlyLeadGenLimit: p.monthlyLeadGenLimit, maxLeadGenerators: p.maxLeadGenerators,
    storageMb: planStorageMb(p),
  },
  leadGenAutoRun: p.leadGenAutoRun,
  advancedReports: p.advancedReports, trainingIncluded: p.trainingIncluded, teamFeatures: p.teamFeatures,
  features: planFeatures(p),
});

/** The active payment provider and whether it can take payments. */
async function paymentSetup() {
  const provider = await billingProvider();
  const mode = provider === 'paddle' ? await paddleMode() : provider === 'polar' ? await polarMode() : provider === 'manual' ? await manualMode() : await stripeMode();
  const polarProducts = provider === 'polar' ? (await polarConfig()).products : {};
  return { provider, mode, enabled: mode !== 'unconfigured', polarProducts };
}

/** With the free trial on, the Free plan is shown as the trial: the trial plan's features for a number of days. */
const trialCard = (free, trialPlan, days) => {
  // During the trial the account has the trial plan's limits, so the card and the comparison table show those.
  const t = publicPlan(trialPlan);
  return {
    ...publicPlan(free), name: 'Free trial', description: `Every ${trialPlan.name} feature free for ${days} days. No card needed.`,
    freeUnit: `for ${days} days`, features: t.features, limits: t.limits,
    leadGenAutoRun: t.leadGenAutoRun, advancedReports: t.advancedReports, trainingIncluded: t.trainingIncluded, teamFeatures: t.teamFeatures,
  };
};

r.get('/plans', ah(async (req, res) => {
  const [plans, t, pay] = await Promise.all([prisma.plan.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }), trialSettings(), paymentSetup()]);
  const trialPlan = t.days ? plans.find((p) => p.key === t.planKey) : null;
  res.json({
    plans: plans.map((p) => (p.key === 'free' && trialPlan ? trialCard(p, trialPlan, t.days) : publicPlan(p, pay.provider, pay.polarProducts))),
    trial: trialPlan ? { days: t.days, planKey: trialPlan.key } : null,
    provider: pay.provider,
    paymentsEnabled: pay.enabled,
  });
}));

r.use(requireAuth);

r.get('/me', ah(async (req, res) => {
  const [{ plan, subscription, trial }, u, storage, payments, pending, mode, pay] = await Promise.all([
    effectivePlan(req.user),
    usage(req.user),
    storageStatus(req.user),
    prisma.payment.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    // Paddle checkouts that were never paid are not "pending" (they are just abandoned overlays).
    prisma.subscription.findFirst({ where: { userId: req.user.id, status: { in: ['incomplete', 'past_due', 'unpaid'] }, OR: [{ provider: 'stripe' }, { stripeSubscriptionId: { not: null } }] }, include: { plan: true }, orderBy: { createdAt: 'desc' } }),
    stripeMode(),
    paymentSetup(),
  ]);
  const paddle = pay.provider === 'paddle' ? await paddleConfig() : null;
  // Manual payments: the methods (when manual is the provider) and the user's recent payments to show their status.
  const claims = await prisma.manualPayment.findMany({ where: { userId: req.user.id, status: { not: 'canceled' } }, include: { plan: true }, orderBy: { createdAt: 'desc' }, take: 5 });
  const manual = pay.provider === 'manual' || claims.length ? { ...(await manualMethods()), claims: claims.map(shapeClaim) } : null;
  const teamOwned = subscription?.teamId && subscription.userId !== req.user.id;
  res.json({
    plan: publicPlan(plan, pay.provider, pay.polarProducts),
    provider: pay.provider,
    paymentsEnabled: pay.enabled,
    ...(paddle ? { paddle: { environment: paddle.environment, clientToken: paddle.clientToken || null } } : {}),
    subscription: subscription && {
      provider: subscription.provider,
      id: subscription.id, status: subscription.status, seats: subscription.seats, planKey: subscription.plan.key,
      currentPeriodEnd: subscription.currentPeriodEnd, trialEndsAt: subscription.trialEndsAt, cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      managedByTeam: !!teamOwned, isOwner: subscription.userId === req.user.id, hasPortal: !!subscription.stripeCustomerId,
      granted: !subscription.stripeSubscriptionId && !subscription.stripeCheckoutId && subscription.provider !== 'manual',
      manual: subscription.provider === 'manual',
      // Cancel and resume work only for a subscription the payment provider runs (ownedLiveSubscription below).
      cancelable: subscription.userId === req.user.id && !!subscription.stripeSubscriptionId,
    },
    trial: trial ? { enabled: true, active: trial.active, locked: trial.locked, endsAt: trial.endsAt, daysLeft: trial.daysLeft, planName: trial.planName } : null,
    pendingSubscription: pending && { id: pending.id, status: pending.status, planKey: pending.plan.key, createdAt: pending.createdAt },
    usage: u,
    storage: { usedBytes: storage.usedBytes, limitBytes: storage.limitBytes, scope: storage.scope },
    payments: payments.map((p) => ({ id: p.id, amountCents: p.amountCents, currency: p.currency, status: p.status, description: p.description, invoiceUrl: p.provider === 'paddle' ? `/api/billing/payments/${p.id}/invoice` : p.invoiceUrl, invoicePdf: p.invoicePdf, periodStart: p.periodStart, periodEnd: p.periodEnd, paidAt: p.paidAt, createdAt: p.createdAt })),
    stripeMode: mode,
    paymentMode: pay.mode,
    ...(manual ? { manual } : {}),
  });
}));

/** "I've paid": the customer reports a manual payment with the method and the transaction ID. */
r.post('/manual/:id/submit', ah(async (req, res) => {
  const b = parse(z.object({
    method: z.enum(MANUAL_METHODS.map((m) => m.key)),
    transactionRef: z.string().trim().min(3).max(200),
    note: z.string().trim().max(1000).optional(),
  }), req.body);
  const row = await submitManualPayment(req.user, req.params.id, b);
  await audit(req, 'billing.manual_submitted', { entityType: 'manual_payment', entityId: row.id, details: { method: b.method, reference: row.reference } });
  res.json({ claim: shapeClaim(row) });
}));

r.delete('/manual/:id', ah(async (req, res) => {
  await cancelManualPayment(req.user, req.params.id);
  res.json({ ok: true });
}));

/** Redeem a code for free plan months (Admin → Codes). */
r.post('/redeem', redeemLimiter, ah(async (req, res) => {
  const body = parse(z.object({ code: z.string().trim().min(1).max(60) }), req.body);
  const out = await redeemPlanCode(req.user, body.code);
  await audit(req, 'billing.code_redeemed', { entityType: 'subscription', entityId: out.subscription.id, details: { plan: out.plan.key, months: out.months ?? null } });
  res.json({ plan: publicPlan(out.plan), months: out.months ?? null, phrase: `${out.phrase.charAt(0).toUpperCase()}${out.phrase.slice(1)}` });
}));

/**
 * The newest plan gift the user has not seen yet (an admin gifted it with "notify" on): the app shows a welcome card
 * once, then marks the notification read.
 */
r.get('/celebration', ah(async (req, res) => {
  const n = await prisma.notification.findFirst({
    where: { userId: req.user.id, type: 'plan_gift', readAt: null, createdAt: { gte: new Date(Date.now() - 60 * 86_400_000) } },
    orderBy: { createdAt: 'desc' },
  });
  const key = n?.link ? new URL(n.link, 'http://x').searchParams.get('gift') : null;
  const plan = key ? await prisma.plan.findUnique({ where: { key } }) : null;
  if (!n || !plan) return res.json({ celebration: null });
  res.json({ celebration: { notificationId: n.id, plan: publicPlan(plan), headline: n.title, message: n.body } });
}));

/** The invoice of one of the user's payments (Paddle invoices are fetched as a short-lived link). */
r.get('/payments/:id/invoice', ah(async (req, res) => {
  const p = await prisma.payment.findFirst({ where: { id: String(req.params.id), userId: req.user.id } });
  if (!p) throw notFound('Payment not found');
  if (p.provider === 'paddle' && p.stripeInvoiceId) return res.redirect(await paddleInvoiceUrl(p.stripeInvoiceId));
  if (p.invoiceUrl) return res.redirect(p.invoiceUrl);
  throw notFound('No invoice for this payment');
}));

async function customerIdFor(user) {
  const prev = await prisma.subscription.findFirst({ where: { userId: user.id, provider: 'stripe', stripeCustomerId: { not: null } }, orderBy: { createdAt: 'desc' } });
  return prev?.stripeCustomerId || null;
}

r.post('/checkout', ah(async (req, res) => {
  const body = parse(z.object({ planKey: reqStr(40), seats: z.coerce.number().int().min(1).max(500).optional() }), req.body);
  const plan = await prisma.plan.findUnique({ where: { key: body.planKey } });
  if (!plan || !plan.active) throw notFound('Plan not found');
  if (plan.key === 'free') throw badRequest('The Free plan does not need checkout');
  const { subscription: current } = await effectivePlan(req.user);
  // A plan paid manually is renewed by paying again (the new period is added to the current end date).
  const renewingManual = current?.provider === 'manual' && current.userId === req.user.id && (await billingProvider()) === 'manual';
  if (current && !renewingManual) throw conflict('You already have an active subscription. Use "Change plan" or manage it in the billing portal.');
  let teamId = null;
  let seats = 1;
  if (plan.perSeat) {
    const m = req.user.teamMembership;
    if (!m || m.role !== 'owner') throw forbidden('Create a team (Team page) and be its owner to buy a Teams plan');
    teamId = m.teamId;
    const members = await prisma.teamMember.count({ where: { teamId } });
    seats = Math.max(plan.minSeats, members, body.seats || 0);
  }
  // Paddle: the browser opens Paddle's checkout overlay with these details; the plan activates from Paddle's webhook.
  if ((await billingProvider()) === 'paddle') {
    const out = await paddleCheckout(req.user, plan, { seats, teamId });
    await audit(req, 'billing.checkout_started', { entityType: 'subscription', entityId: out.localSubscriptionId, details: { plan: plan.key, seats, provider: 'paddle' } });
    return res.json({ provider: 'paddle', checkout: out.checkout });
  }
  // Manual: the customer gets the amount and a reference to pay with, then reports the payment; an admin approves it.
  if ((await billingProvider()) === 'manual') {
    const claim = await startManualPayment(req.user, plan, { seats, teamId });
    await audit(req, 'billing.manual_started', { entityType: 'manual_payment', entityId: claim.id, details: { plan: plan.key, seats, reference: claim.reference } });
    return res.json({ provider: 'manual', claim: shapeClaim(claim), ...(await manualMethods()) });
  }
  // Polar: the browser is sent to Polar's hosted checkout; the plan activates from Polar's signed webhook.
  if ((await billingProvider()) === 'polar') {
    const out = await polarCheckout(req.user, plan, { seats, teamId });
    await audit(req, 'billing.checkout_started', { entityType: 'subscription', entityId: out.localSubscriptionId, details: { plan: plan.key, seats, provider: 'polar' } });
    return res.json({ provider: 'polar', url: out.url });
  }
  if (!plan.stripePriceId) throw unavailable(`The ${plan.name} plan is not linked to a Stripe price yet. An administrator must set its Stripe price ID (Admin → Plans).`);
  const stripe = await requireStripe();

  const local = await prisma.subscription.create({ data: { userId: req.user.id, teamId, planId: plan.id, status: 'incomplete', seats } });
  const customer = await customerIdFor(req.user);
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: plan.stripePriceId, quantity: seats }],
      ...(customer ? { customer } : { customer_email: req.user.email }),
      client_reference_id: req.user.id,
      metadata: { userId: req.user.id, planKey: plan.key, teamId: teamId || '', localSubscriptionId: local.id },
      subscription_data: {
        metadata: { userId: req.user.id, planKey: plan.key, teamId: teamId || '', localSubscriptionId: local.id },
        ...(plan.trialDays ? { trial_period_days: plan.trialDays } : {}),
      },
      allow_promotion_codes: true,
      success_url: `${config.appUrl}/app/billing?checkout=success`,
      cancel_url: `${config.appUrl}/app/billing?checkout=canceled`,
    });
    await prisma.subscription.update({ where: { id: local.id }, data: { stripeCheckoutId: session.id } });
    await audit(req, 'billing.checkout_started', { entityType: 'subscription', entityId: local.id, details: { plan: plan.key, seats } });
    res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    await prisma.subscription.delete({ where: { id: local.id } }).catch(() => {});
    if (err?.status) throw err;
    throw unavailable(`Stripe rejected the checkout request: ${err.message}`);
  }
}));

async function ownedLiveSubscription(user) {
  const sub = await prisma.subscription.findFirst({
    where: { userId: user.id, status: { in: ['active', 'trialing', 'past_due'] }, stripeSubscriptionId: { not: null } },
    include: { plan: true }, orderBy: { createdAt: 'desc' },
  });
  if (!sub) throw notFound('You have no subscription you manage. Team subscriptions are managed by the team owner.');
  return sub;
}

r.post('/portal', ah(async (req, res) => {
  const latest = await prisma.subscription.findFirst({ where: { userId: req.user.id, stripeCustomerId: { not: null } }, orderBy: { createdAt: 'desc' }, select: { provider: true } });
  // Paddle customers (or anyone on a Paddle install without a Stripe customer) use Paddle's portal.
  const active = latest?.provider || (await billingProvider());
  if (active === 'paddle') return res.json({ url: await paddlePortalUrl(req.user) });
  if (active === 'polar') return res.json({ url: await polarPortalUrl(req.user) });
  const stripe = await requireStripe();
  const customer = await customerIdFor(req.user);
  if (!customer) throw notFound('No billing account yet — start a subscription first');
  const session = await stripe.billingPortal.sessions.create({ customer, return_url: `${config.appUrl}/app/billing` });
  res.json({ url: session.url });
}));

export const CANCEL_REASONS = ['too_expensive', 'missing_feature', 'not_using', 'switching', 'business_paused', 'other'];

r.post('/cancel', ah(async (req, res) => {
  // Why people leave (optional): kept in the audit log for the admin (Audit log, action billing.cancel_requested).
  const why = parse(z.object({ reason: z.enum(CANCEL_REASONS).optional(), comment: z.string().trim().max(500).optional() }), req.body || {});
  const details = { plan: null, reason: why.reason || null, comment: why.comment || null };
  const sub = await ownedLiveSubscription(req.user);
  details.plan = sub.plan?.key || null;
  if (sub.provider === 'paddle' || sub.provider === 'polar') {
    const row = sub.provider === 'polar' ? await polarCancel(sub) : await paddleCancel(sub);
    await audit(req, 'billing.cancel_requested', { entityType: 'subscription', entityId: sub.id, details });
    return res.json({ ok: true, cancelAtPeriodEnd: !!row?.cancelAtPeriodEnd, message: 'Your subscription will end at the close of the current billing period.' });
  }
  const stripe = await requireStripe();
  const updated = await stripe.subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: true });
  await syncSubscription(updated);
  await audit(req, 'billing.cancel_requested', { entityType: 'subscription', entityId: sub.id, details });
  res.json({ ok: true, cancelAtPeriodEnd: !!updated.cancel_at_period_end, message: 'Your subscription will end at the close of the current billing period.' });
}));

r.post('/resume', ah(async (req, res) => {
  const sub = await ownedLiveSubscription(req.user);
  if (sub.provider === 'paddle' || sub.provider === 'polar') {
    const row = sub.provider === 'polar' ? await polarResume(sub) : await paddleResume(sub);
    await audit(req, 'billing.resumed', { entityType: 'subscription', entityId: sub.id });
    return res.json({ ok: true, cancelAtPeriodEnd: !!row?.cancelAtPeriodEnd });
  }
  const stripe = await requireStripe();
  const updated = await stripe.subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: false });
  await syncSubscription(updated);
  await audit(req, 'billing.resumed', { entityType: 'subscription', entityId: sub.id });
  res.json({ ok: true, cancelAtPeriodEnd: !!updated.cancel_at_period_end });
}));

r.post('/change-plan', ah(async (req, res) => {
  const { planKey, seats } = parse(z.object({ planKey: reqStr(40), seats: z.coerce.number().int().min(1).max(500).optional() }), req.body);
  const sub = await ownedLiveSubscription(req.user);
  const plan = await prisma.plan.findUnique({ where: { key: planKey } });
  if (!plan || !plan.active || plan.key === 'free') throw badRequest('Choose a paid plan. To move to Free, cancel your subscription.');
  if (plan.perSeat !== sub.plan.perSeat) throw badRequest('Switching between individual and team plans requires canceling and starting a new subscription.');
  if (plan.id === sub.planId && !seats) throw badRequest('You are already on this plan');
  if (sub.provider === 'paddle' || sub.provider === 'polar') {
    let quantity = sub.seats || 1;
    if (plan.perSeat && seats) {
      const members = await prisma.teamMember.count({ where: { teamId: sub.teamId } });
      if (seats < Math.max(plan.minSeats, members)) throw badRequest(`Seats must be at least ${Math.max(plan.minSeats, members)} (current members / plan minimum)`);
      quantity = seats;
    }
    const row = sub.provider === 'polar' ? await polarChangePlan(sub, plan, quantity) : await paddleChangePlan(sub, plan, quantity);
    await audit(req, 'billing.plan_changed', { entityType: 'subscription', entityId: sub.id, details: { from: sub.plan.key, to: plan.key, quantity, provider: sub.provider } });
    return res.json({ ok: true, status: row?.status });
  }
  if (!plan.stripePriceId) throw unavailable(`The ${plan.name} plan is not linked to a Stripe price yet.`);
  const stripe = await requireStripe();
  const remote = await stripe.subscriptions.retrieve(sub.stripeSubscriptionId);
  const item = remote.items.data[0];
  let quantity = item.quantity || 1;
  if (plan.perSeat && seats) {
    const members = await prisma.teamMember.count({ where: { teamId: sub.teamId } });
    if (seats < Math.max(plan.minSeats, members)) throw badRequest(`Seats must be at least ${Math.max(plan.minSeats, members)} (current members / plan minimum)`);
    quantity = seats;
  }
  const updated = await stripe.subscriptions.update(sub.stripeSubscriptionId, {
    items: [{ id: item.id, price: plan.stripePriceId, quantity }],
    proration_behavior: 'create_prorations',
    metadata: { ...remote.metadata, planKey: plan.key },
  });
  await syncSubscription(updated);
  await audit(req, 'billing.plan_changed', { entityType: 'subscription', entityId: sub.id, details: { from: sub.plan.key, to: plan.key, quantity } });
  res.json({ ok: true, status: updated.status });
}));

// ---------------------------------------------------------------------------
// Webhooks — the ONLY place subscription/payment state is created from Stripe events.
// ---------------------------------------------------------------------------
const ts = (s) => (s ? new Date(s * 1000) : null);
// Stripe never moves a subscription out of these states; a later "active" payload for one is a stale, out-of-order event.
const TERMINAL = new Set(['canceled', 'incomplete_expired']);

/**
 * Mirror a Stripe subscription object (verified: from a signed webhook or a Stripe API response) into our DB.
 * A subscription that ended is never revived by an older event that arrives late.
 */
export async function syncSubscription(remote) {
  const item = remote.items?.data?.[0];
  const priceId = item?.price?.id;
  const plan = priceId ? await prisma.plan.findFirst({ where: { stripePriceId: priceId } }) : null;
  let local = await prisma.subscription.findUnique({ where: { stripeSubscriptionId: remote.id } });
  if (!local && remote.metadata?.localSubscriptionId) local = await prisma.subscription.findUnique({ where: { id: remote.metadata.localSubscriptionId } });
  if (local?.stripeSubscriptionId === remote.id && TERMINAL.has(local.status) && !TERMINAL.has(remote.status)) {
    console.warn(`[billing] ignored "${remote.status}" for ended subscription ${remote.id} (out-of-order event)`);
    return local;
  }
  const data = {
    stripeSubscriptionId: remote.id,
    stripeCustomerId: typeof remote.customer === 'string' ? remote.customer : remote.customer?.id,
    status: remote.status,
    seats: item?.quantity || 1,
    currentPeriodStart: ts(remote.current_period_start ?? item?.current_period_start),
    currentPeriodEnd: ts(remote.current_period_end ?? item?.current_period_end),
    trialEndsAt: ts(remote.trial_end),
    cancelAtPeriodEnd: !!remote.cancel_at_period_end,
    canceledAt: ts(remote.canceled_at),
    ...(plan ? { planId: plan.id } : {}),
  };
  if (local) {
    const row = await prisma.subscription.update({ where: { id: local.id }, data });
    invalidatePlans();
    return row;
  }
  const userId = remote.metadata?.userId;
  if (!userId || !plan || !(await prisma.user.findUnique({ where: { id: userId } }))) {
    console.warn('[billing] subscription event for unknown user/plan', remote.id);
    return null;
  }
  const row = await prisma.subscription.create({ data: { ...data, userId, teamId: remote.metadata?.teamId || null, planId: plan.id } });
  invalidatePlans();
  return row;
}

/** SystemSetting key holding the newest applied event time (Stripe `created`, seconds) for one subscription. */
const eventMarkerKey = (subId) => `billing.subEvent.${subId}`;

/**
 * customer.subscription.* events. Stripe does not deliver events in order and retries failed deliveries later, so:
 * - events for one subscription are applied one at a time (DB lock, works across processes);
 * - the newest applied event time is stored per subscription, and older events are skipped;
 * - when a Stripe client is configured, the current subscription is fetched from Stripe and applied instead of the
 *   (possibly stale) payload. A "deleted" event is final, so its payload is applied as is.
 */
async function applySubscriptionEvent(event, stripe) {
  const obj = event.data.object;
  return withLock(`stripe-sub.${obj.id}`, 60_000, async () => {
    const key = eventMarkerKey(obj.id);
    const marker = await prisma.systemSetting.findUnique({ where: { key } });
    const last = Number(marker?.value) || 0;
    const created = Number(event.created) || 0;
    if (created && last && created < last) return { row: null, changed: false, skipped: 'stale' };
    let remote = obj;
    if (stripe && event.type !== 'customer.subscription.deleted') {
      try {
        remote = await stripe.subscriptions.retrieve(obj.id);
      } catch (err) {
        if (err?.statusCode !== 404 && err?.code !== 'resource_missing') throw err;
      }
    }
    const before = await prisma.subscription.findUnique({ where: { stripeSubscriptionId: obj.id }, select: { status: true } });
    const row = await syncSubscription(remote);
    if (created > last) {
      await prisma.systemSetting.upsert({ where: { key }, create: { key, value: String(created), secret: false }, update: { value: String(created) } });
    }
    return { row, changed: !!row && before?.status !== row.status };
  });
}

function invoiceSubscriptionId(inv) {
  return inv.subscription?.id ?? inv.subscription ?? inv.parent?.subscription_details?.subscription ?? null;
}

/**
 * Record an invoice as a payment. Notifies only when the payment's status changes, so invoice.paid and
 * invoice.payment_succeeded (both sent for one payment) produce one "Payment received" notification.
 */
async function recordInvoice(inv, status) {
  return withLock(`stripe-invoice.${inv.id}`, 60_000, async () => {
    const subId = invoiceSubscriptionId(inv);
    const local = subId ? await prisma.subscription.findUnique({ where: { stripeSubscriptionId: subId } }) : null;
    const userId = local?.userId
      ?? (await prisma.subscription.findFirst({ where: { stripeCustomerId: typeof inv.customer === 'string' ? inv.customer : inv.customer?.id } }))?.userId;
    if (!userId) { console.warn('[billing] invoice for unknown customer', inv.id); return null; }
    const line = inv.lines?.data?.[0];
    const data = {
      userId, subscriptionId: local?.id ?? null,
      amountCents: status === 'paid' ? inv.amount_paid ?? inv.total ?? 0 : inv.amount_due ?? inv.total ?? 0,
      currency: inv.currency || 'usd', status,
      description: line?.description || inv.description || null,
      invoiceUrl: inv.hosted_invoice_url || null, invoicePdf: inv.invoice_pdf || null,
      periodStart: ts(line?.period?.start ?? inv.period_start), periodEnd: ts(line?.period?.end ?? inv.period_end),
      paidAt: status === 'paid' ? ts(inv.status_transitions?.paid_at) || new Date() : null,
    };
    const previous = await prisma.payment.findUnique({ where: { stripeInvoiceId: inv.id }, select: { status: true } });
    if (previous?.status === 'paid' && status !== 'paid') return null; // a late "failed" never overwrites a paid invoice
    const payment = await prisma.payment.upsert({ where: { stripeInvoiceId: inv.id }, create: { ...data, stripeInvoiceId: inv.id }, update: data });
    if (previous?.status !== status) {
      if (status === 'paid') await notify(userId, { type: 'billing', title: 'Payment received', body: `Invoice paid: ${(data.amountCents / 100).toFixed(2)} ${data.currency.toUpperCase()}`, link: '/app/billing' });
      else await notify(userId, { type: 'billing', title: 'Payment failed', body: 'Update your payment method in the billing portal to keep your plan.', link: '/app/billing' });
    }
    return payment;
  });
}

export async function handleStripeEvent(event, stripe) {
  const obj = event.data.object;
  switch (event.type) {
    case 'checkout.session.completed': {
      const local = await prisma.subscription.findFirst({ where: { OR: [{ stripeCheckoutId: obj.id }, ...(obj.metadata?.localSubscriptionId ? [{ id: obj.metadata.localSubscriptionId }] : [])] } });
      const subId = typeof obj.subscription === 'string' ? obj.subscription : obj.subscription?.id;
      const customer = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
      if (local) {
        const clash = subId ? await prisma.subscription.findUnique({ where: { stripeSubscriptionId: subId } }) : null;
        if (clash && clash.id !== local.id) {
          // customer.subscription.created already arrived and created the row: merge into it.
          await prisma.subscription.update({ where: { id: clash.id }, data: { stripeCheckoutId: obj.id, stripeCustomerId: customer } });
          await prisma.subscription.delete({ where: { id: local.id } }).catch(() => {});
        } else {
          await prisma.subscription.update({ where: { id: local.id }, data: { stripeSubscriptionId: subId ?? null, stripeCustomerId: customer ?? null } });
        }
      }
      // Status comes from Stripe's own subscription object, never from the redirect.
      if (subId && stripe) await withLock(`stripe-sub.${subId}`, 60_000, async () => syncSubscription(await stripe.subscriptions.retrieve(subId)));
      const userId = local?.userId || obj.client_reference_id;
      if (userId) await notify(userId, { type: 'billing', title: 'Checkout completed', body: 'Your subscription is being activated.', link: '/app/billing' });
      break;
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const { row, changed } = await applySubscriptionEvent(event, stripe);
      if (row && changed && TERMINAL.has(row.status)) {
        await notify(row.userId, { type: 'billing', title: 'Subscription ended', body: 'Your account is now on the Free plan.', link: '/app/billing' });
      }
      break;
    }
    case 'invoice.paid':
    case 'invoice.payment_succeeded': // older webhook endpoints may still send it; recordInvoice never notifies twice
      await recordInvoice(obj, 'paid');
      break;
    case 'invoice.payment_failed':
      await recordInvoice(obj, 'failed');
      break;
    default:
      break; // ignored event types are acknowledged
  }
}

const PENDING = 'pending:';
/** A pending claim older than this belongs to a worker that died mid-event; the next delivery takes it over. */
const STALE_CLAIM_MS = 10 * 60_000;

/** Claim a Stripe event for processing: 'claimed' (process it now), 'done' (already processed) or 'busy'. */
async function claimStripeEvent(event, retry = true) {
  try {
    await prisma.stripeEvent.create({ data: { id: event.id, type: `${PENDING}${event.type}` } });
    return 'claimed';
  } catch (err) {
    if (err?.code !== 'P2002') throw err;
  }
  const row = await prisma.stripeEvent.findUnique({ where: { id: event.id } });
  if (!row) return retry ? claimStripeEvent(event, false) : 'busy'; // released by a failed attempt in between
  if (!row.type.startsWith(PENDING)) return 'done';
  if (Date.now() - row.processedAt.getTime() < STALE_CLAIM_MS) return 'busy';
  // Take over a stale claim with compare-and-set, so only one delivery wins it.
  const took = await prisma.stripeEvent.updateMany({ where: { id: event.id, processedAt: row.processedAt }, data: { processedAt: new Date() } });
  return took.count ? 'claimed' : 'busy';
}

export async function webhookHandler(req, res) {
  try {
    const secret = await getSetting('stripe.webhookSecret');
    if (!secret) return res.status(503).json({ error: 'Stripe webhook secret is not configured' });
    const signature = req.get('stripe-signature');
    if (!signature) return res.status(400).json({ error: 'Missing Stripe-Signature header' });
    const stripe = await getStripe();
    let event;
    try {
      event = verifier.webhooks.constructEvent(req.body, signature, secret);
    } catch (err) {
      return res.status(400).json({ error: `Webhook signature verification failed: ${err.message}` });
    }
    // Idempotency: claim the event id first (primary key) as 'pending:<type>'; the real type is written when done.
    const claim = await claimStripeEvent(event);
    if (claim === 'done') return res.json({ received: true, duplicate: true });
    // Another delivery of this event is still being processed. A 2xx here would tell Stripe the event was delivered
    // even if that other attempt then fails, so answer 409 and let Stripe retry later.
    if (claim === 'busy') return res.status(409).json({ error: 'This event is being processed', retry: true });
    try {
      await handleStripeEvent(event, stripe);
    } catch (err) {
      // Release the claim so Stripe's retry processes the event again.
      await prisma.stripeEvent.delete({ where: { id: event.id } }).catch(() => {});
      throw err;
    }
    await prisma.stripeEvent.update({ where: { id: event.id }, data: { type: event.type } });
    await audit(null, 'billing.webhook', { entityType: 'stripe_event', entityId: event.id, details: { type: event.type } });
    res.json({ received: true });
  } catch (err) {
    console.error('[billing] webhook processing failed', err);
    // 500 makes Stripe retry later.
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}

export default r;
