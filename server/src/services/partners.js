import { prisma } from '../db.js';
import { config } from '../config.js';
import { sha256 } from '../lib/crypto.js';
import { trialSettings, trialState } from './billing/trial.js';

/**
 * Partners (affiliates). A partner has a link, <site>/?ref=<code>. Opening it sets the dd_ref cookie; an account
 * created in that browser within REF_DAYS is credited to the partner (User.partnerId, set once and never changed)
 * and gets the partner's trial length. The partner earns commissionPercent of what those accounts pay, for
 * commissionMonths from each account's first payment (null: every payment). Payouts are recorded by an admin.
 */
export const REF_COOKIE = 'dd_ref';
export const REF_DAYS = 90;
export const PARTNER_CODE_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;
export const normRef = (v) => String(v || '').trim().toLowerCase();

const DAY = 86_400_000;
const monthKey = (d) => new Date(d).toISOString().slice(0, 7);
const addMonths = (d, n) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };

export const partnerLink = (code) => `${config.appUrl}/?ref=${encodeURIComponent(code)}`;

/** The active partner for a link code, or null. */
export async function partnerByCode(code) {
  const c = normRef(code);
  if (!PARTNER_CODE_RE.test(c)) return null;
  const p = await prisma.partner.findUnique({ where: { code: c } });
  return p?.active ? p : null;
}

export function setRefCookie(res, code) {
  res.cookie(REF_COOKIE, code, { httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/', maxAge: REF_DAYS * DAY });
}

/** Credit a new account to the partner whose link this browser opened. Never throws: sign-up must not fail on it. */
export async function attributeSignup(req, res, userId) {
  try {
    const partner = await partnerByCode(req.cookies?.[REF_COOKIE]);
    if (!partner || partner.userId === userId) return null;
    await prisma.user.update({ where: { id: userId }, data: { partnerId: partner.id, referredAt: new Date(), trialDays: partner.trialDays || null } });
    res.clearCookie(REF_COOKIE, { path: '/' });
    return partner;
  } catch { return null; }
}

/**
 * A partner's numbers. { signups, paying, revenueCents, commissionCents, paidOutCents, owedCents, months: [{ month,
 * signups, revenueCents, commissionCents }] } (last 12 months that have anything). Commission is on paid payments only.
 */
export async function partnerStats(partner) {
  const users = await prisma.user.findMany({ where: { partnerId: partner.id }, select: { id: true, referredAt: true, createdAt: true }, take: 100_000 });
  const ids = users.map((u) => u.id);
  const payments = ids.length
    ? await prisma.payment.findMany({ where: { userId: { in: ids }, status: 'paid', amountCents: { gt: 0 } }, select: { userId: true, amountCents: true, paidAt: true, createdAt: true }, orderBy: { createdAt: 'asc' }, take: 200_000 })
    : [];
  const first = new Map(); // userId -> date of the first payment
  const months = new Map();
  const month = (k) => months.get(k) || months.set(k, { month: k, signups: 0, revenueCents: 0, commissionCents: 0 }).get(k);
  for (const u of users) month(monthKey(u.referredAt || u.createdAt)).signups += 1;
  let revenueCents = 0;
  let commissionCents = 0;
  for (const p of payments) {
    const at = p.paidAt || p.createdAt;
    if (!first.has(p.userId)) first.set(p.userId, at);
    if (partner.commissionMonths && at >= addMonths(first.get(p.userId), partner.commissionMonths)) continue;
    const c = Math.round((p.amountCents * partner.commissionPercent) / 100);
    revenueCents += p.amountCents;
    commissionCents += c;
    const m = month(monthKey(at));
    m.revenueCents += p.amountCents;
    m.commissionCents += c;
  }
  const paid = await prisma.partnerPayout.aggregate({ where: { partnerId: partner.id }, _sum: { amountCents: true } });
  const paidOutCents = paid._sum.amountCents || 0;
  return {
    signups: users.length, paying: first.size, revenueCents, commissionCents, paidOutCents, owedCents: Math.max(0, commissionCents - paidOutCents),
    months: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12),
  };
}

/** "Maria Gonzalez" -> "Maria G." A partner sees who signed up, never the full name. */
export function shortName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'New account';
  const first = parts[0].slice(0, 24);
  return parts.length > 1 ? `${first} ${parts[parts.length - 1][0].toUpperCase()}.` : first;
}

/** "maria@gmail.com" -> "m***@gmail.com": enough to recognise a student, not enough to write to them. */
export function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  return local && domain ? `${local[0]}***@${domain}` : '';
}

/** The partner linked to this account, or the partner waiting for it, linked now. */
export async function partnerOfUser(user) {
  const own = await prisma.partner.findUnique({ where: { userId: user.id } });
  if (own) return own;
  // An admin can add a partner before the person has an account. The first verified account with the partner's
  // contact email becomes the partner's own account. An unverified address never links: it proves nothing.
  if (!user.email) return null;
  const waiting = await prisma.partner.findFirst({ where: { userId: null, contactEmail: user.email.toLowerCase() }, orderBy: { createdAt: 'asc' } });
  if (!waiting) return null;
  // Read from the database: the signed-in user object can be a few seconds old.
  const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { email: true, emailVerifiedAt: true } });
  if (!fresh?.emailVerifiedAt || fresh.email.toLowerCase() !== waiting.contactEmail) return null;
  try {
    const done = await prisma.partner.updateMany({ where: { id: waiting.id, userId: null }, data: { userId: user.id } });
    return done.count ? { ...waiting, userId: user.id } : null;
  } catch { return null; } // linked by another request in the meantime
}

/** For the session: { partner: true } when this account is a partner's own account (the menu then shows Partner). */
export async function partnerFlags(user) {
  try { return { partner: !!(await partnerOfUser(user)) }; } catch { return { partner: false }; }
}

/**
 * The accounts a partner brought, newest first, as the partner may see them: a short name, a masked email, when they
 * signed up, where they stand and what the partner earned from them. Never a full name, a full email, a phone or an
 * account id. status: paying (paid and on a live plan) | stopped (paid before, no live plan) | trial | trial_ended | free.
 * Also the progress numbers: { counts: { all, paying, stopped, trial, trial_ended, free }, last30: { signups, paying } }.
 */
export async function partnerReferrals(partner, now = new Date()) {
  const users = await prisma.user.findMany({
    where: { partnerId: partner.id }, orderBy: { createdAt: 'desc' }, take: 2000,
    select: { id: true, name: true, email: true, referredAt: true, createdAt: true, trialDays: true },
  });
  const ids = users.map((u) => u.id);
  const [payments, live, { days }] = await Promise.all([
    ids.length ? prisma.payment.findMany({ where: { userId: { in: ids }, status: 'paid', amountCents: { gt: 0 } }, select: { userId: true, amountCents: true, paidAt: true, createdAt: true }, orderBy: { createdAt: 'asc' }, take: 200_000 }) : [],
    ids.length ? prisma.subscription.findMany({ where: { userId: { in: ids }, status: { in: ['active', 'trialing'] } }, select: { userId: true } }) : [],
    trialSettings(),
  ]);
  const liveIds = new Set(live.map((x) => x.userId));
  const money = new Map(); // userId -> { firstPaidAt, paidCents, commissionCents }
  for (const p of payments) {
    const at = p.paidAt || p.createdAt;
    const m = money.get(p.userId) || money.set(p.userId, { firstPaidAt: at, paidCents: 0, commissionCents: 0 }).get(p.userId);
    if (partner.commissionMonths && at >= addMonths(m.firstPaidAt, partner.commissionMonths)) continue;
    m.paidCents += p.amountCents;
    m.commissionCents += Math.round((p.amountCents * partner.commissionPercent) / 100);
  }
  const counts = { all: users.length, paying: 0, stopped: 0, trial: 0, trial_ended: 0, free: 0 };
  const last30 = { signups: 0, paying: 0 };
  const since = now.getTime() - 30 * DAY;
  const referrals = users.map((u) => {
    const m = money.get(u.id);
    const trial = trialState(u, days, now);
    const status = m ? (liveIds.has(u.id) ? 'paying' : 'stopped') : trial.active ? 'trial' : trial.locked ? 'trial_ended' : 'free';
    counts[status] += 1;
    const joinedAt = u.referredAt || u.createdAt;
    if (new Date(joinedAt).getTime() >= since) last30.signups += 1;
    if (m && new Date(m.firstPaidAt).getTime() >= since) last30.paying += 1;
    return {
      key: sha256(`${partner.id}:${u.id}`).slice(0, 12),
      name: shortName(u.name), email: maskEmail(u.email), joinedAt, status,
      trialEndsAt: status === 'trial' ? trial.endsAt : null,
      firstPaidAt: m?.firstPaidAt || null,
      paidCents: m?.paidCents || 0, commissionCents: m?.commissionCents || 0,
      // Payments after this day earn no commission (null: every payment does, or nothing was paid yet).
      commissionUntil: m && partner.commissionMonths ? addMonths(m.firstPaidAt, partner.commissionMonths) : null,
    };
  });
  return { referrals, counts, last30 };
}

/** The offer a partner link carries, for the sign-up page. */
export const partnerOffer = (p) => ({ name: p.name, trialDays: p.trialDays || null });

export const partnerView = (p, stats) => ({
  id: p.id, code: p.code, name: p.name, contactEmail: p.contactEmail, userId: p.userId, commissionPercent: p.commissionPercent,
  commissionMonths: p.commissionMonths, trialDays: p.trialDays, notes: p.notes, active: p.active, clicks: p.clicks, createdAt: p.createdAt,
  link: partnerLink(p.code), ...(stats ? { stats } : {}),
});
