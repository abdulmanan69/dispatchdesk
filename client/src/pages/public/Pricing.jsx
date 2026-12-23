import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Check, Minus } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button, Loading, ErrorState } from '../../components/ui.jsx';
import PlanCard from '../../components/billing/PlanCard.jsx';
import { SectionHead, FaqList, CtaBand, WALKTHROUGH_URL } from './sections.jsx';
import Illustration from '../../components/Illustration.jsx';


const lim = (v) => (v < 0 ? 'Unlimited' : v.toLocaleString('en-US'));
const ROWS = [
  ['Carrier records', (p) => lim(p.limits.maxCarriers)],
  ['FMCSA leads saved per day', (p) => lim(p.limits.maxDiscoveryPerDay)],
  ['Generated leads per month', (p) => lim(p.limits.monthlyLeadGenLimit)],
  ['Lead generator profiles', (p) => lim(p.limits.maxLeadGenerators)],
  ['Scheduled lead generation', (p) => p.leadGenAutoRun],
  ['Emails per day', (p) => lim(p.limits.dailyEmailLimit)],
  ['AI dispatcher messages per month', (p) => lim(p.limits.monthlyAiMessages)],
  ['Sequences', (p) => lim(p.limits.maxSequences)],
  ['Automations', (p) => lim(p.limits.maxAutomations)],
  ['CRM, pipeline & prospecting', () => true],
  ['Advanced reporting', (p) => p.advancedReports],
  ['Training entitlement', (p) => p.trainingIncluded],
  ['Sales and dispatcher roles, handoffs, manager overview', (p) => p.teamFeatures],
];

export default function Pricing() {
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['plans'], queryFn: () => api.get('/api/billing/plans') });

  return (
    <>
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden className="pub-hero-bg absolute inset-0 -z-10" />
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <Illustration scene="pricing" className="mx-auto -mt-6 mb-2 w-44" />
        <p className="mb-3 text-[13px] font-semibold text-c-teal">Pricing</p>
        <h1 className="text-[34px] font-semibold tracking-[-0.025em] text-fg sm:text-[46px]">Simple plans for dispatchers</h1>
        <p className="mt-4 text-[17px] leading-7 text-fg-2">Try every Pro feature free for {q.data?.trial?.days || 14} days, no card needed. Then choose the plan that fits: higher limits, scheduled lead generation, the advanced AI dispatcher or a team.</p>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      {q.isLoading ? <Loading /> : q.isError ? <ErrorState error={q.error} onRetry={q.refetch} /> : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {q.data.plans.map((p) => (
              <PlanCard key={p.key} plan={p} highlight={p.key === 'pro'}
                action={<Button className="w-full" variant={p.key === 'pro' ? 'primary' : 'secondary'} to={user ? '/app/billing' : `/register?next=${encodeURIComponent('/app/billing')}`}>
                  {p.key === 'free' ? (user ? 'Open app' : 'Start free trial') : p.trialDays ? `Start ${p.trialDays}-day trial` : `Choose ${p.name}`}
                </Button>} />
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            Running a team? <a href={WALKTHROUGH_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 underline-offset-2 hover:underline dark:text-brand-300">Book a 30-min walkthrough</a>
          </p>

          <div className="mt-14 overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Plan comparison</caption>
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="px-4 py-3 font-medium">Compare plans</th>
                  {q.data.plans.map((p) => <th key={p.key} className="px-4 py-3 text-center font-medium">{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {ROWS.filter(([name, fn]) => name !== 'Training entitlement' || q.data.plans.some((p) => fn(p))).map(([name, fn]) => (
                  <tr key={name} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-2.5 text-muted">{name}</td>
                    {q.data.plans.map((p) => {
                      const v = fn(p);
                      return (
                        <td key={p.key} className="px-4 py-2.5 text-center tabular">
                          {v === true ? <Check className="mx-auto size-4 text-brand-600" aria-label="Included" /> : v === false ? <Minus className="mx-auto size-4 text-muted/50" aria-label="Not included" /> : v}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid gap-6 text-sm text-muted sm:grid-cols-2 lg:grid-cols-4">
            <p><span className="font-medium text-fg">Payments.</span> {q.data.provider === 'paddle'
              ? 'Orders are processed by Paddle.com, our online reseller and Merchant of Record. Pay by card or PayPal; we never see or store your card number.'
              : q.data.provider === 'manual'
                ? 'Pay by bank wire, USDT or Taptap Send with the reference shown in Billing. Your plan starts when we confirm the payment and does not renew by itself.'
              : q.data.provider === 'polar'
                ? 'Orders are processed by Polar (polar.sh), our online reseller and Merchant of Record. We never see or store your card number.'
                : 'Card payments are processed securely by Stripe. We never see or store your card number.'}</p>
            <p><span className="font-medium text-fg">Taxes.</span> Prices are in USD. {['paddle', 'polar'].includes(q.data.provider) ? 'Any sales tax or VAT for your location is shown at checkout.' : 'They exclude applicable taxes.'}</p>
            <p><span className="font-medium text-fg">Cancel anytime.</span> Paid plans stay active until the end of the billing period. After that the account is read-only: your data stays and you can still view and export it.</p>
            <p><span className="font-medium text-fg">Refunds.</span> Full refund within 14 days of your first payment. <Link to="/refunds" className="text-brand-700 underline-offset-2 hover:underline dark:text-brand-300">Refund policy</Link></p>
          </div>
          {!q.data.paymentsEnabled && <p className="mt-6 text-center text-xs text-muted">Online checkout is not enabled on this installation yet.</p>}
        </>
      )}
    </div>
    <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
      <SectionHead eyebrow="Questions" hue="pink" title="Common questions" center />
      <div className="mt-10"><FaqList /></div>
    </section>
    <CtaBand user={user} />
    </>
  );
}
