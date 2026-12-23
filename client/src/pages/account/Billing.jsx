import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, FileText, Info, Ticket } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Modal, useConfirm } from '../../components/Modal.jsx';
import { money, date, label } from '../../lib/format.js';
import { Card, PageHeader, Badge, Button, Loading, ErrorState, EmptyState, DataTable, Input, Textarea, cx } from '../../components/ui.jsx';
import PlanCard from '../../components/billing/PlanCard.jsx';
import PlanCelebration from '../../components/billing/PlanCelebration.jsx';
import ManualPayModal from '../../components/billing/ManualPayModal.jsx';
import { openPaddleCheckout } from '../../lib/paddle.js';
import { useToast } from '../../components/Toast.jsx';

const STATUS_COLOR = { active: 'green', trialing: 'blue', past_due: 'amber', incomplete: 'amber', unpaid: 'red', canceled: 'gray' };

const count = (v) => v.toLocaleString('en-US');
/** Bytes as KB / MB / GB (storage meter). */
function storageText(n) {
  const v = Math.max(0, Number(n) || 0);
  if (v >= 1024 ** 3) return `${(v / 1024 ** 3).toFixed(v >= 10 * 1024 ** 3 ? 0 : 1).replace(/\.0$/, '')} GB`;
  if (v >= 1024 ** 2) return `${(v / 1024 ** 2).toFixed(v >= 10 * 1024 ** 2 ? 0 : 1).replace(/\.0$/, '')} MB`;
  return `${Math.ceil(v / 1024)} KB`;
}

function Meter({ label: name, used, limit, format = count }) {
  const unlimited = limit < 0;
  const ratio = unlimited || !limit ? 0 : Math.min(1, used / limit);
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="min-w-0">{name}</span>
        <span className="tabular shrink-0 text-muted">{format(used)} / {unlimited ? '∞' : format(limit)}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label={name} aria-valuenow={used} aria-valuemin={0} aria-valuemax={unlimited ? undefined : limit}>
        <div className={cx('h-full rounded-full', ratio >= 0.9 ? 'bg-red-500' : ratio >= 0.7 ? 'bg-signal-500' : 'bg-brand-500')} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

const REASONS = [
  ['too_expensive', 'It costs too much'],
  ['missing_feature', 'A feature I need is missing'],
  ['not_using', 'I am not using it enough'],
  ['switching', 'I am moving to another tool'],
  ['business_paused', 'My dispatch business is paused or closed'],
  ['other', 'Something else'],
];

/** Cancel at the end of the period, with an optional reason (it helps us improve; never required). */
function CancelModal({ readOnlyAfter, loading, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  return (
    <Modal open onClose={onClose} title="Cancel subscription?" size="sm"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Keep my plan</Button>
        <Button variant="danger" loading={loading} onClick={() => onConfirm({ ...(reason ? { reason } : {}), ...(comment.trim() ? { comment: comment.trim() } : {}) })}>Cancel subscription</Button>
      </>}>
      <div className="space-y-4">
        <p className="text-sm text-fg-2">
          Your plan stays active until the end of the current billing period. After that{readOnlyAfter ? ' your account becomes read-only until you choose a plan again' : ' your account moves to Free'}. Your data is kept.
        </p>
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium">Why are you leaving? (optional)</legend>
          <div className="space-y-1.5">
            {REASONS.map(([v, l]) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <input type="radio" name="cancel-reason" value={v} checked={reason === v} onChange={() => setReason(v)} className="size-4 accent-brand-600" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} placeholder="Anything we could do better? (optional)" aria-label="Comment" />
      </div>
    </Modal>
  );
}

export default function Billing() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const checkout = params.get('checkout');
  const [polls, setPolls] = useState(0);
  const [seats, setSeats] = useState('');
  const [code, setCode] = useState('');
  const [celebrate, setCelebrate] = useState(null);

  const me = useQuery({
    queryKey: ['billing', 'me'],
    queryFn: () => api.get('/api/billing/me'),
    // After returning from Stripe, refresh a few times while the webhook arrives. A USDT payment still open is
    // confirmed on the chain by the server within minutes: refresh every 30 seconds until it is.
    refetchInterval: (q) => (checkout === 'success' && polls < 10 ? 3000
      : q.state.data?.manual?.claims?.some((c) => c.cryptoAmount && ['awaiting', 'submitted'].includes(c.status)) ? 30_000 : false),
  });
  const plans = useQuery({ queryKey: ['plans'], queryFn: () => api.get('/api/billing/plans') });
  const partner = useQuery({ queryKey: ['partner', 'me'], queryFn: () => api.get('/api/partner/me'), staleTime: 300_000 });
  useEffect(() => { if (checkout === 'success' && me.dataUpdatedAt) setPolls((n) => n + 1); }, [me.dataUpdatedAt, checkout]);
  // Back from Stripe and the subscription is confirmed: celebrate once (per browser session).
  const meSub = me.data?.subscription;
  const justActivated = checkout === 'success' && !!meSub && ['active', 'trialing'].includes(meSub.status);
  useEffect(() => {
    if (!justActivated) return;
    const k = `dd:celebrated:${meSub.id || me.data.plan.key}`;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { /* storage unavailable */ }
    const plan = plans.data?.plans?.find((p) => p.key === me.data.plan.key) || me.data.plan;
    setCelebrate({ plan, note: 'Your payment went through. Thank you for upgrading.' });
  }, [justActivated]); // eslint-disable-line react-hooks/exhaustive-deps

  const toast = useToast();
  const go = (r) => { if (r?.url) window.location.assign(r.url); };
  // Stripe and Polar return a page to go to; Paddle returns what its checkout overlay needs.
  const [manualPay, setManualPay] = useState(null); // { claim, methods, note }
  const onCheckout = (r) => {
    if (r?.provider === 'manual') {
      // The payment exists as soon as the pay window opens: refresh so "Waiting for your payment" shows right after "Later".
      me.refetch();
      return setManualPay({ claim: r.claim, methods: r.methods, note: r.note });
    }
    if (r?.provider !== 'paddle') return go(r);
    openPaddleCheckout(r.checkout).catch((e) => toast.error(e.message));
  };
  const startCheckout = useApiMutation((planKey) => api.post('/api/billing/checkout', { planKey, seats: seats ? Number(seats) : undefined }), { onSuccess: onCheckout });
  const portal = useApiMutation(() => api.post('/api/billing/portal'), { onSuccess: go });
  const [canceling, setCanceling] = useState(false);
  const cancel = useApiMutation((body) => api.post('/api/billing/cancel', body || {}), {
    success: 'Cancellation scheduled for the end of the billing period', invalidate: [['billing']], onSuccess: () => setCanceling(false),
  });
  const resume = useApiMutation(() => api.post('/api/billing/resume'), { success: 'Subscription will continue', invalidate: [['billing']] });
  const change = useApiMutation((planKey) => api.post('/api/billing/change-plan', { planKey }), { success: 'Plan change requested', invalidate: [['billing']] });
  const redeem = useApiMutation((c) => api.post('/api/billing/redeem', { code: c }), {
    invalidate: [['billing']],
    onSuccess: (r) => { setCode(''); setCelebrate({ plan: r.plan, note: `${r.phrase}. No payment needed.` }); },
  });

  if (me.isLoading || plans.isLoading) return <Loading />;
  if (me.isError) return <ErrorState error={me.error} onRetry={me.refetch} />;
  const d = me.data;
  const sub = d.subscription;
  const payable = d.paymentsEnabled ?? d.stripeMode !== 'unconfigured';
  const paddle = d.provider === 'paddle';
  const activated = checkout === 'success' && sub && ['active', 'trialing'].includes(sub.status);
  const trial = d.trial;
  const manualProvider = d.provider === 'manual';
  const providerName = paddle ? 'Paddle' : d.provider === 'polar' ? 'Polar' : manualProvider ? 'DispatchDesk' : 'Stripe';
  const claims = d.manual?.claims || [];
  const openClaim = claims.find((c) => c.status === 'awaiting' || c.status === 'submitted');
  const lastRejected = claims[0]?.status === 'rejected' ? claims[0] : null;
  const trialOn = !!plans.data?.trial;
  // Monthly Pro subscribers: the yearly plan costs less per month (shown as a small offer under the current plan).
  const annual = (plans.data?.plans || []).find((p) => p.key === 'annual' && p.purchasable);
  const monthlyPro = d.plan.key === 'pro' && d.plan.interval === 'month';
  const offerAnnual = !!(annual && monthlyPro && sub?.isOwner && !sub.granted && !sub.cancelAtPeriodEnd && !sub.managedByTeam && payable);
  const planList = (plans.data?.plans || []).filter((p) => !(trial?.enabled && p.key === 'free'));

  // After the trial with no plan the account is read-only: the card says so instead of "Free".
  const trialEnded = !sub && !!trial?.locked;
  // Only a subscription the payment provider runs can be canceled or resumed here (the server refuses the others:
  // plans from a code or a gift, and plans paid manually).
  const cancelable = !!sub?.isOwner && (sub.cancelable ?? (!sub.manual && !sub.granted));

  const actionFor = (p) => {
    // During the free trial the trial plan (Pro) is not a paid plan yet: it can be paid for at any time.
    if (p.key === d.plan.key && !trial?.active) return <Button variant="secondary" className="w-full" disabled>Current plan</Button>;
    if (sub?.granted) return null; // plan given by an admin: no checkout changes from here
    if (p.key === 'free') return sub && sub.isOwner && !sub.cancelAtPeriodEnd ? <Button variant="secondary" className="w-full" onClick={onCancel}>Downgrade to Free</Button> : null;
    if (!p.purchasable || !payable) return <Button variant="secondary" className="w-full" disabled title="This plan is not available for online checkout yet">Not available yet</Button>;
    if (sub?.isOwner && !sub.manual) {
      return <Button variant="secondary" className="w-full" loading={change.isPending && change.variables === p.key} onClick={async () => {
        if (await confirm({ title: `Switch to ${p.name}?`, message: `${providerName} charges or credits the difference for the rest of this billing period. Your plan updates once ${providerName} confirms the change.`, confirmLabel: 'Switch plan' })) change.mutate(p.key);
      }}>Switch to {p.name}</Button>;
    }
    if (sub?.managedByTeam) return null;
    if (p.perSeat && user.team?.role !== 'owner') return <Button variant="secondary" className="w-full" to="/app/team">Create a team first</Button>;
    return <Button className="w-full" loading={startCheckout.isPending && startCheckout.variables === p.key} onClick={() => startCheckout.mutate(p.key)}>
      {manualProvider ? `Pay for ${p.name}` : p.trialDays ? `Start ${p.trialDays}-day trial` : `Upgrade to ${p.name}`}
    </Button>;
  };

  function onCancel() { setCanceling(true); }

  return (
    <div className="space-y-5">
      <PageHeader title="Billing" subtitle={manualProvider ? 'Your plan, usage and payments' : 'Your plan, usage, invoices and payment settings'} />

      {checkout === 'success' && (
        <div className={cx('flex items-start gap-2 rounded-lg border px-4 py-3 text-sm', activated ? 'border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200' : 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200')}>
          <Info className="mt-0.5 size-4 shrink-0" />
          <div className="flex-1">{activated ? 'Your subscription is active. Thank you.' : polls >= 10 ? `${providerName} has not confirmed the subscription yet. It activates automatically as soon as ${providerName} sends confirmation — check back in a few minutes.` : `Checkout finished. Waiting for ${providerName} to confirm your subscription…`}</div>
          <button type="button" className="text-xs underline" onClick={() => setParams({})}>Dismiss</button>
        </div>
      )}
      {checkout === 'canceled' && (
        <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-sm">
          Checkout was canceled. No charge was made.
          <button type="button" className="text-xs underline" onClick={() => setParams({})}>Dismiss</button>
        </div>
      )}
      {openClaim && (
        <div className={cx('flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-sm', openClaim.status === 'submitted' ? 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200' : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200')}>
          <Info className="size-4 shrink-0" />
          <span className="min-w-0 flex-1">
            {openClaim.status === 'submitted'
              ? <>Payment under review: {money(openClaim.amountCents)} for {openClaim.planName} ({openClaim.reference}). {openClaim.method === 'usdt' && openClaim.cryptoAmount ? 'A USDT transfer of the exact amount is confirmed by itself within minutes; otherwise we check it within one business day.' : 'We confirm it usually within one business day.'}</>
              : <>Waiting for your payment of {money(openClaim.amountCents)} for {openClaim.planName}. Use reference <span className="font-mono font-medium">{openClaim.reference}</span>, then tell us you paid.</>}
          </span>
          <Button size="sm" variant="secondary" onClick={() => setManualPay({ claim: openClaim, methods: d.manual?.methods || [], note: d.manual?.note })}>{openClaim.status === 'submitted' ? 'View' : 'Pay or report payment'}</Button>
        </div>
      )}
      {!openClaim && lastRejected && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          We could not confirm payment {lastRejected.reference} for {lastRejected.planName}: {lastRejected.rejectReason}
        </div>
      )}
      {!payable && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {manualProvider ? 'Payment details are not set up yet. An administrator needs to add them before plans can be purchased.' : `Online payments are not set up yet. An administrator needs to connect ${providerName} before plans can be purchased.`}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Current plan" className="lg:col-span-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-medium">{trialEnded ? 'Trial ended' : d.plan.name}</span>
            {sub && <Badge color={STATUS_COLOR[sub.status]}>{label(sub.status)}</Badge>}
            {trialEnded && <Badge color="amber">Read-only</Badge>}
          </div>
          {!trialEnded && <p className="mt-1 text-sm text-muted">{d.plan.description}</p>}
          {sub ? (
            <dl className="mt-4 space-y-1.5 text-sm">
              {sub.trialEndsAt && sub.status === 'trialing' && <div className="flex justify-between"><dt className="text-muted">Trial ends</dt><dd>{date(sub.trialEndsAt)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">{sub.cancelAtPeriodEnd || sub.granted ? 'Ends on' : 'Renews on'}</dt><dd>{sub.currentPeriodEnd ? date(sub.currentPeriodEnd) : 'No end date'}</dd></div>
              {sub.seats > 1 && <div className="flex justify-between"><dt className="text-muted">Seats</dt><dd className="tabular">{sub.seats}</dd></div>}
              {sub.granted && <p className="text-xs text-muted">Given to you by an administrator{sub.currentPeriodEnd ? '' : ' with no end date'}. No payment is taken.</p>}
              {sub.manual && <p className="text-xs text-muted">Paid manually. It does not renew by itself: pay for the next period before it ends to keep working without a break.</p>}
              {sub.managedByTeam && <p className="text-xs text-muted">Provided by your team. The team owner manages this subscription.</p>}
            </dl>
          ) : trial?.locked ? (
            <p className="mt-4 text-sm text-c-amber">Your free trial ended on {date(trial.endsAt)}. Your data is kept and you can still view it; choose a plan below to keep adding, calling and sending.</p>
          ) : trial?.active ? (
            <p className="mt-4 text-sm text-muted">Free trial with {trial.planName || 'Pro'} features: {trial.daysLeft} day{trial.daysLeft === 1 ? '' : 's'} left (until {date(trial.endsAt)}). Choose a plan to keep going after that.</p>
          ) : <p className="mt-4 text-sm text-muted">Free forever. Upgrade any time for higher limits.</p>}
          {d.pendingSubscription && !sub && (
            <p className="mt-3 rounded-md bg-surface-2 px-3 py-2 text-xs text-muted">A {label(d.pendingSubscription.planKey)} checkout started {date(d.pendingSubscription.createdAt)} is {label(d.pendingSubscription.status).toLowerCase()} — it activates only when {providerName} confirms payment.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {sub?.isOwner && sub.hasPortal && <Button variant="secondary" size="sm" icon={ExternalLink} loading={portal.isPending} onClick={() => portal.mutate()}>Payment methods & invoices</Button>}
            {cancelable && !sub.cancelAtPeriodEnd && <Button variant="ghost" size="sm" className="text-red-600" loading={cancel.isPending} onClick={onCancel}>Cancel subscription</Button>}
            {cancelable && sub.cancelAtPeriodEnd && <Button size="sm" loading={resume.isPending} onClick={() => resume.mutate()}>Keep my subscription</Button>}
            {sub?.isOwner && sub.manual && manualProvider && !openClaim && <Button size="sm" loading={startCheckout.isPending} onClick={() => startCheckout.mutate(d.plan.key)}>Pay for the next period</Button>}
          </div>
          {offerAnnual && (
            <div className="mt-4 rounded-lg border border-brand-600/25 bg-brand-600/5 p-3 text-sm">
              <p className="font-medium">Save with Annual</p>
              <p className="mt-0.5 text-xs text-fg-2">{money(annual.priceCents)} a year instead of {money(d.plan.priceCents * 12)}. {annual.trainingIncluded && !d.plan.trainingIncluded ? 'Same features, plus the dispatch training entitlement.' : 'Same features.'}</p>
              <Button size="sm" variant="secondary" className="mt-2" loading={change.isPending && change.variables === 'annual'} onClick={async () => {
                if (await confirm({ title: 'Switch to Annual?', message: 'You pay the yearly price, minus a credit for the unused part of this month. You keep every feature.', confirmLabel: 'Switch to Annual' })) change.mutate('annual');
              }}>Switch to Annual</Button>
            </div>
          )}
        </Card>

        <Card title="Usage" className="lg:col-span-2" actions={<span className="text-xs text-muted">Daily and monthly limits reset at midnight in your time zone{user?.timezone ? ` (${user.timezone.split('/').pop().replace(/_/g, ' ')})` : ''}</span>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Meter label="Carrier records" used={d.usage.carriers} limit={d.plan.limits.maxCarriers} />
            <Meter label="Emails sent today" used={d.usage.emailsToday} limit={d.plan.limits.dailyEmailLimit} />
            <Meter label="AI messages this month" used={d.usage.aiMonth} limit={d.plan.limits.monthlyAiMessages} />
            <Meter label="FMCSA leads saved today" used={d.usage.discoveryToday} limit={d.plan.limits.maxDiscoveryPerDay} />
            <Meter label="Generated leads this month" used={d.usage.leadGenMonth} limit={d.plan.limits.monthlyLeadGenLimit} />
            <Meter label="Lead generator profiles" used={d.usage.leadGenerators} limit={d.plan.limits.maxLeadGenerators} />
            <Meter label="Sequences" used={d.usage.sequences} limit={d.plan.limits.maxSequences} />
            <Meter label="Automations" used={d.usage.automations} limit={d.plan.limits.maxAutomations} />
            {d.storage && (
              <Meter label={d.storage.scope === 'team' ? 'File storage (shared by your team)' : 'File storage'} used={d.storage.usedBytes} limit={d.storage.limitBytes} format={storageText} />
            )}
          </div>
          {d.storage && d.storage.limitBytes > 0 && d.storage.usedBytes / d.storage.limitBytes >= 0.9 && (
            <p className="mt-3 text-xs text-muted">Storage is almost full. Documents, avatars and AI knowledge files all count. Delete files you no longer need, or upgrade for more space.</p>
          )}
        </Card>
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-base font-medium">Plans</h2>
          {user.team?.role === 'owner' && !sub && (
            <label className="flex items-center gap-2 text-sm text-muted">Team seats
              <Input type="number" min={2} value={seats} onChange={(e) => setSeats(e.target.value)} placeholder="auto" className="w-24" />
            </label>
          )}
        </div>
        {plans.isError ? <ErrorState error={plans.error} onRetry={plans.refetch} /> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {planList.map((p) => <PlanCard key={p.key} plan={p} current={p.key === d.plan.key && !trial?.active} highlight={p.key === 'pro' && !sub} action={actionFor(p)} />)}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">
          {paddle
            ? <>Payments are processed by Paddle.com, our reseller and merchant of record, which adds sales tax or VAT where it applies{d.paddle?.environment === 'sandbox' ? ' (sandbox: use Paddle test cards)' : ''}. See our <a href="/refunds" className="underline">refund policy</a>.</>
            : manualProvider
              ? <>Plans are paid manually by {(d.manual?.methods || []).map((m) => m.label).join(', ') || 'bank wire, USDT or Taptap Send'} and start when we confirm the payment. They do not renew by themselves. See our <a href="/refunds" className="underline">refund policy</a>.</>
              : d.provider === 'polar'
              ? <>Payments are processed by Polar (polar.sh), our reseller and merchant of record, which adds sales tax or VAT where it applies{d.paymentMode === 'sandbox' ? ' (sandbox: use Stripe test cards)' : ''}. See our <a href="/refunds" className="underline">refund policy</a>.</>
              : <>Prices exclude applicable taxes. Payments are processed by Stripe{d.stripeMode === 'test' ? ' (test mode — use Stripe test cards)' : ''}.</>}
        </p>
      </section>

      {partner.data?.partner && (
        <Card title="Partner program" bodyClass="p-4">
          <p className="flex flex-wrap items-center justify-between gap-3 text-sm text-fg-2">
            <span>You are a DispatchDesk partner. See your link, sign-ups and commission.</span>
            <Button variant="secondary" size="sm" to="/app/partner">Open partner page</Button>
          </p>
        </Card>
      )}

      {(!sub || sub.granted) && !sub?.managedByTeam && (
        <Card title="Have a code?" bodyClass="p-4">
          <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) redeem.mutate(code.trim()); }}>
            <Ticket className="size-4 text-muted" aria-hidden />
            <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter your code" aria-label="Plan code" className="w-56" maxLength={40} autoComplete="off" />
            <Button type="submit" variant="secondary" loading={redeem.isPending} disabled={!code.trim()}>Redeem</Button>
            <span className="text-xs text-muted">Codes for free months apply here. Discount codes go on the checkout page when you upgrade.</span>
          </form>
        </Card>
      )}

      <Card title="Payment history" bodyClass="p-0">
        <DataTable
          rows={d.payments}
          empty={<EmptyState icon={FileText} title="No payments yet">{manualProvider ? 'Payments appear here once we confirm them.' : `Invoices appear here once ${providerName} confirms a payment.`}</EmptyState>}
          columns={[
            { key: 'date', header: 'Date', render: (p) => date(p.paidAt || p.createdAt) },
            { key: 'description', header: 'Description', render: (p) => p.description || 'Subscription' },
            { key: 'period', header: 'Period', render: (p) => (p.periodStart ? `${date(p.periodStart)} – ${date(p.periodEnd)}` : '—') },
            { key: 'amount', header: 'Amount', className: 'text-right tabular', render: (p) => money(p.amountCents, { currency: p.currency.toUpperCase() }) },
            { key: 'status', header: 'Status', render: (p) => <Badge color={p.status === 'paid' ? 'green' : 'red'}>{label(p.status)}</Badge> },
            { key: 'invoice', header: '', render: (p) => (p.invoiceUrl ? <a href={p.invoiceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-700 hover:underline dark:text-brand-300">Invoice</a> : null) },
          ]}
        />
      </Card>
      {manualPay && <ManualPayModal claim={manualPay.claim} methods={manualPay.methods || d.manual?.methods || []} note={manualPay.note ?? d.manual?.note} trialEndsAt={trial?.active ? trial.endsAt : null} onClose={() => setManualPay(null)} />}
      {canceling && <CancelModal readOnlyAfter={trialOn} loading={cancel.isPending} onClose={() => setCanceling(false)} onConfirm={(body) => cancel.mutate(body)} />}
      {celebrate && <PlanCelebration plan={celebrate.plan} note={celebrate.note} onClose={() => setCelebrate(null)} />}
    </div>
  );
}
