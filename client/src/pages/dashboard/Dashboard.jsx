import { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ListOrdered, CalendarClock, BadgeCheck, Phone, UserPlus, Handshake, ArrowRight, Crosshair, PhoneOutgoing, CalendarCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../lib/api.js';
import { num, plural, pct, relative, dateTime, date, label } from '../../lib/format.js';
import { Card, PageHeader, Select, StatCard, Loading, ErrorState, EmptyState, Button, ErrorBoundary, RefreshError, HUE_SOFT, cx } from '../../components/ui.jsx';
import GettingStarted from '../../components/tour/GettingStarted.jsx';
import { PALETTE, Legend, SERIES } from '../../components/dashboard/palette.jsx';
import { isChunkError, reloadForNewVersion } from '../../context/reload.js';

// recharts (~100 KB gzip) loads after the numbers have painted, behind a fixed-height placeholder.
const ActivityChart = lazy(() => import('../../components/dashboard/ActivityChart.jsx'));
const CHART_HEIGHT = 300;
const ChartPlaceholder = () => <div style={{ height: CHART_HEIGHT }} className="w-full animate-pulse rounded-lg bg-surface-2/60" aria-hidden />;

const POSITIVE = new Set(['interested', 'converted', 'call_back', 'follow_up']);

// Each call outcome keeps one color across the app: good news green/teal, neutral blue/purple, bad red/gray.
const OUTCOME_COLOR = {
  interested: '#22c55e', converted: '#14b8a6', follow_up: '#3b82f6', call_back: '#8b5cf6', voicemail: '#f59e0b',
  no_answer: '#94a3b8', busy: '#f97316', not_interested: '#ef4444', wrong_number: '#ec4899', do_not_call: '#b91c1c',
};

/** "Good morning, Maria": the dashboard opens with the person, then the date. */
export function greeting(name, now = new Date()) {
  const h = now.getHours();
  const part = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const first = String(name || '').trim().split(/\s+/)[0];
  return first ? `${part}, ${first}` : part;
}

// The three moves that make the product pay off, in order. Shown to an account with no carriers yet.
const FIRST_STEPS = [
  { icon: Crosshair, hue: 'blue', title: 'Find your first carriers', text: 'Pick states, fleet size and equipment. Fresh carriers come from FMCSA data.', to: '/app/lead-generator', cta: 'Open lead generator' },
  { icon: PhoneOutgoing, hue: 'green', title: 'Call them in one sitting', text: 'The power dialer lines them up by local time. One key logs each call.', to: '/app/dialer', cta: 'See the dialer' },
  { icon: CalendarCheck, hue: 'purple', title: 'Follow up until they sign', text: 'Sequences and reminders bring every carrier back on the right day.', to: '/app/sequences', cta: 'Set up a sequence' },
];

function Welcome() {
  return (
    <section aria-labelledby="welcome-title" className="welcome-hero overflow-hidden rounded-2xl border border-line p-6 sm:p-8">
      <p className="text-[13px] font-semibold text-c-teal">Welcome to your desk</p>
      <h2 id="welcome-title" className="mt-2 max-w-2xl text-[26px] font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[30px]">Your first signed carrier starts with three steps</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-7 text-fg-2">Everything is set up and waiting. Start with step one; the numbers below fill in as you work.</p>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {FIRST_STEPS.map((s, i) => (
          <li key={s.title}>
            <Link to={s.to} className="group flex h-full flex-col rounded-xl border border-line bg-surface/80 p-5 backdrop-blur transition-ui hover:-translate-y-0.5 hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              <span className="flex items-center gap-3">
                <span className={cx('flex size-10 items-center justify-center rounded-xl', HUE_SOFT[s.hue])}><s.icon className="size-5" aria-hidden /></span>
                <span className="font-mono text-xs text-muted">Step {i + 1}</span>
              </span>
              <span className="mt-4 block text-[16px] font-semibold text-fg">{s.title}</span>
              <span className="mt-1.5 block flex-1 text-sm leading-6 text-fg-2">{s.text}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-300">{s.cta}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm text-fg-2">Already have a list? <Link to="/app/import" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">Import a CSV</Link> or <Link to="/app/discover" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">search for a carrier</Link>.</p>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [range, setRange] = useState('30');
  const [scope, setScope] = useState('mine');
  // Keep the previous range on screen while the next one loads.
  const q = useQuery({ queryKey: ['dashboard', range, scope], queryFn: ({ signal }) => api.get('/api/dashboard', { range, scope }, { signal }), placeholderData: keepPreviousData });
  const today = date(new Date(), { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div>
      <PageHeader
        title={greeting(user?.name)}
        subtitle={`${today} · ${scope === 'team' ? 'Team' : 'Your'} numbers for the last ${range} days`}
        actions={<>
          {q.data?.canViewTeam && (
            <Select aria-label="Scope" value={scope} onChange={(e) => setScope(e.target.value)} className="w-32">
              <option value="mine">Just me</option>
              <option value="team">Team</option>
            </Select>
          )}
          <Select aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)} className="w-36">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </Select>
        </>}
      />
      {q.isLoading ? <Loading /> : !q.data ? <ErrorState error={q.error} onRetry={q.refetch} /> : (
        <>
          <RefreshError query={q} />
          <Body d={q.data} />
        </>
      )}
    </div>
  );
}

function Body({ d }) {
  const x = d.totals;
  const empty = x.carriers === 0;
  const maxStage = Math.max(1, ...d.pipeline.filter((s) => s.key !== 'archived').map((s) => s.count));
  const outcomes = [...d.callOutcomes].sort((a, b) => b.count - a.count);
  const maxOutcome = Math.max(1, ...outcomes.map((o) => o.count));
  const days = `last ${d.range} days`;

  return (
    <div className="space-y-6">
      {empty && <Welcome />}
      <GettingStarted />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Calls made" value={num(x.callsCompleted)} sub={days} to="/app/prospecting" icon={Phone} color="blue" />
        <StatCard label="New leads" value={num(x.newLeads)} sub={`${plural(x.carriers, 'carrier')} in total`} to="/app/carriers" icon={UserPlus} color="purple" />
        <StatCard label="Active opportunities" value={num(x.activeOpportunities)} sub={`${num(x.trials)} on trial`} to="/app/opportunities" icon={Handshake} color="amber" />
        <StatCard label="Signed customers" value={num(x.customers)} sub={`${num(x.customersInRange)} signed in the ${days}`} to="/app/customers" icon={BadgeCheck} color="green" />
      </div>

      {!empty && <>
      <dl className="grid grid-cols-2 divide-line rounded-xl border border-line bg-surface sm:grid-cols-4 sm:divide-x">
        {[
          ['Due in sequence today', num(x.dueToday), `${num(x.inSequence)} ${x.inSequence === 1 ? "carrier" : "carriers"} enrolled`, '/app/prospecting'],
          ['Pending follow-ups', num(x.pendingFollowUps), x.overdueFollowUps ? `${num(x.overdueFollowUps)} overdue` : 'None overdue', '/app/follow-ups', x.overdueFollowUps > 0],
          ['Emails sent', num(x.emailsSent), 'Accepted by your mail provider', '/app/email?tab=sent'],
          ['Lead to customer', x.conversionRate == null ? '—' : pct(x.conversionRate), `${x.overallConversionRate == null ? '—' : pct(x.overallConversionRate)} of all carriers are customers`],
        ].map(([k, v, sub, to, warn], i) => {
          const inner = (
            <>
              <dt className="flex items-center gap-2 text-xs text-fg-2"><span className="size-2 rounded-full" style={{ background: SERIES[(i + 4) % SERIES.length] }} aria-hidden />{k}</dt>
              <dd className="mt-1 flex items-baseline gap-2"><span className="text-lg font-medium tabular">{v}</span></dd>
              <dd className={cx('mt-0.5 truncate text-xs', warn ? 'text-red-600 dark:text-red-400' : 'text-muted')}>{sub}</dd>
            </>
          );
          return to
            ? <Link key={k} to={to} className="block px-5 py-4 transition-ui hover:bg-surface-2/60">{inner}</Link>
            : <div key={k} className="px-5 py-4">{inner}</div>;
        })}
      </dl>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Calls and new leads" actions={<Legend items={[{ label: 'Calls', color: PALETTE.brand }, { label: 'New leads', color: PALETTE.purple }]} />}>
          <ErrorBoundary onError={(e) => { if (isChunkError(e)) reloadForNewVersion(); }}
            fallback={<div style={{ height: CHART_HEIGHT }} className="flex items-center justify-center text-sm text-muted">The chart could not load. Reload the page to try again.</div>}>
            <Suspense fallback={<ChartPlaceholder />}>
              <ActivityChart series={d.series} calls={x.callsCompleted} leads={x.newLeads} height={CHART_HEIGHT} />
            </Suspense>
          </ErrorBoundary>
        </Card>

        <Card title="Pipeline" actions={<Link to="/app/pipeline" className="text-xs text-fg-2 hover:text-fg">Open board</Link>}>
          <ul className="space-y-3">
            {d.pipeline.filter((s) => s.key !== 'archived').map((s) => (
              <li key={s.key}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: s.color }} />{s.name}</span>
                  <span className="font-mono text-xs tabular text-fg-2">{num(s.count)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-2">
                  <div className="h-1.5 rounded-full" style={{ width: `${(s.count / maxStage) * 100}%`, background: s.color }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Today's sequence" actions={<Link to="/app/prospecting" className="text-xs text-fg-2 hover:text-fg">Call queue</Link>} bodyClass="p-0">
          {!d.todaysSequence.length ? <EmptyState icon={ListOrdered} title="Nothing due today">Enroll carriers in a sequence to get a daily call list.</EmptyState> : (
            <ul className="divide-y divide-line">
              {d.todaysSequence.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <Link to={`/app/carriers/${e.carrier.id}`} className="block truncate text-sm font-medium hover:underline">{e.carrier.companyName}</Link>
                    <p className="truncate text-xs text-muted">{label(e.stepType)} · {e.sequence} · day {e.day}</p>
                  </div>
                  <span className={cx('shrink-0 font-mono text-xs', e.overdue ? 'text-red-600 dark:text-red-400' : 'text-muted')}>{e.overdue ? 'Overdue' : dateTime(e.dueAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Upcoming follow-ups" actions={<Link to="/app/follow-ups" className="text-xs text-fg-2 hover:text-fg">All</Link>} bodyClass="p-0">
          {!d.upcomingFollowUps.length ? <EmptyState icon={CalendarClock} title="No follow-ups scheduled" /> : (
            <ul className="divide-y divide-line">
              {d.upcomingFollowUps.map((f) => (
                <li key={f.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <Link to={`/app/carriers/${f.carrier.id}`} className="truncate text-sm font-medium hover:underline">{f.carrier.companyName}</Link>
                    <span className={cx('shrink-0 font-mono text-xs', f.overdue ? 'text-red-600 dark:text-red-400' : 'text-muted')}>{relative(f.dueAt)}</span>
                  </div>
                  <p className="truncate text-xs text-muted">{label(f.type)}{f.note ? ` · ${f.note}` : ''}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Call outcomes" actions={<span className="text-xs text-muted">{days}</span>}>
          {!outcomes.length ? <EmptyState icon={Phone} title="No calls logged yet">Log calls from Prospecting to see how conversations go.</EmptyState> : (
            <ul className="space-y-3">
              {outcomes.map((o) => (
                <li key={o.outcome}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span>{label(o.outcome)}</span>
                    <span className="font-mono text-xs tabular text-fg-2">{num(o.count)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-2">
                    <div className="h-1.5 rounded-full" style={{ width: `${(o.count / maxOutcome) * 100}%`, background: OUTCOME_COLOR[o.outcome] || (POSITIVE.has(o.outcome) ? PALETTE.green : PALETTE.slate) }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Recent activity" bodyClass="p-0">
          {!d.recentActivities.length ? <EmptyState title="No activity yet">Calls, emails, notes and stage changes appear here.</EmptyState> : (
            <ul className="divide-y divide-line">
              {d.recentActivities.map((a) => (
                <li key={a.id} className="grid grid-cols-[96px_1fr] gap-4 px-5 py-3 text-sm sm:grid-cols-[112px_1fr_auto]">
                  <span className="font-mono text-xs leading-5 text-muted">{relative(a.createdAt)}</span>
                  <div className="min-w-0">
                    <p className="truncate">{a.summary}</p>
                    <p className="text-xs text-muted">
                      {label(a.type)}{!a.mine && <> · {a.user.name}</>}
                      {a.carrier && <> · <Link to={`/app/carriers/${a.carrier.id}`} className="hover:text-fg hover:underline">{a.carrier.companyName}</Link></>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent customers" actions={<Link to="/app/customers" className="text-xs text-fg-2 hover:text-fg">All</Link>} bodyClass="p-0">
          {!d.recentCustomers.length ? <EmptyState icon={BadgeCheck} title="No customers yet">Move a carrier to Customers when they sign.</EmptyState> : (
            <ul className="divide-y divide-line">
              {d.recentCustomers.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <Link to={`/app/customers/${c.id}`} className="block truncate text-sm font-medium hover:underline">{c.carrier.companyName}</Link>
                    <p className="font-mono text-xs text-muted">{c.carrier.mcNumber ? `MC ${c.carrier.mcNumber}` : 'No MC'}{c.carrier.state ? ` · ${c.carrier.state}` : ''}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted">{date(c.signedAt, { month: 'short', day: 'numeric' })}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      </>}
    </div>
  );
}
