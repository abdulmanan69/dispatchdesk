import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Crosshair, PhoneCall, PhoneOutgoing, ListOrdered, CalendarClock, MapPinned, Map as MapIcon, Puzzle, Bot, Mail, Users,
  ArrowRight, Check, ChevronDown, Truck, MessageSquare, Route, CloudSun,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Button, cx } from '../../components/ui.jsx';
import LaneMap from '../../components/LaneMap.jsx';
import { BY_CODE, localTime } from '../../components/market/usStates.js';

import Illustration from '../../components/Illustration.jsx';
const MarketMap = lazy(() => import('../../components/market/MarketMap.jsx'));

/** Colored icon chip. hue: blue | green | amber | purple | pink | teal | orange | red */
export function Chip({ icon: Icon, hue = 'teal', size = 'md' }) {
  const s = size === 'lg' ? 'size-11 rounded-xl [&>svg]:size-5' : 'size-9 rounded-lg [&>svg]:size-[18px]';
  // The hue is kept in the data (the app colors these areas) but the public pages draw every chip in the neutral ramp.
  void hue;
  return <span className={cx('inline-flex shrink-0 items-center justify-center border border-line bg-surface-2 text-fg', s)}><Icon strokeWidth={1.6} aria-hidden /></span>;
}

export function SectionHead({ as: H = 'h2', eyebrow, title, sub, center }) {
  return (
    <div className={cx('max-w-2xl', center && 'mx-auto text-center')}>
      {eyebrow && <p className="mb-3 font-mono text-xs text-brand-700 dark:text-brand-300">{eyebrow}</p>}
      <H className="text-[30px] font-medium leading-tight tracking-[-0.02em] text-fg sm:text-[38px]">{title}</H>
      {sub && <p className="mt-3 text-[17px] leading-7 text-fg-2">{sub}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero product preview: call queue + dialer (example data)            */
/* ------------------------------------------------------------------ */

const QUEUE = [
  // Fictional carriers: made-up names, MC 000000 (never issued) and 555-01xx phone numbers.
  { name: 'Ferrowyn Transport LLC', meta: 'MC 000000 · Shreveport, LA · 4 trucks', tz: 'America/Chicago', step: 'Call · step 2 of 4', hue: 'blue', stage: 'Sequence' },
  { name: 'Coldhollow Reefer Co', meta: 'MC 000000 · Roanoke, VA · 2 trucks', tz: 'America/New_York', step: 'Follow-up due', hue: 'amber', stage: 'Prospecting' },
  { name: 'Saguarine Flatbed Inc', meta: 'MC 000000 · Mesa, AZ · 7 trucks', tz: 'America/Phoenix', step: 'Rate talk', hue: 'purple', stage: 'Opportunity' },
  { name: 'Larchwick Hauling', meta: 'MC 000000 · Missoula, MT · 1 truck', tz: 'America/Denver', step: 'First call', hue: 'green', stage: 'New lead' },
];
// The dialer's real outcome hotkeys (components/calling/outcomes.js), first eight.
const KEYPAD = [['1', 'No answer'], ['2', 'Busy'], ['3', 'Voicemail'], ['4', 'Interested'], ['5', 'Not interested'], ['6', 'Call back'], ['7', 'Follow up'], ['8', 'Converted']];

function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

function WindowChrome({ title, right, children, className }) {
  return (
    <div className={cx('overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]', className)}>
      <div className="flex items-center gap-2 border-b border-line bg-surface-2/70 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 min-w-0 flex-1 truncate text-xs text-muted">{title}</span>
        {right}
      </div>
      {children}
    </div>
  );
}

const Kbd = ({ children, className }) => <kbd className={cx('inline-flex min-w-[18px] items-center justify-center rounded border border-line bg-surface px-1 font-mono text-[10px] leading-4 text-fg-2 shadow-[0_1px_0_var(--line)]', className)}>{children}</kbd>;

/** Hero product preview: one live call in the power dialer (example data; the carriers are fictional). `bare` leaves the window frame off. */
export function HeroPreview({ bare = false }) {
  const now = useNow(1000);
  const [start] = useState(() => Date.now() - 42_000);
  const secs = Math.max(0, Math.floor((now.getTime() - start) / 1000));
  const timer = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const active = QUEUE[0];
  const next = QUEUE[1];
  const Frame = bare ? BareFrame : WindowChrome;
  return (
    <Frame
      title="Power dialer · Sequence: New authority, small fleets"
      right={<span className="hidden shrink-0 items-center gap-2 text-[11px] text-muted sm:flex">Call 3 of 24<span className="h-1 w-14 overflow-hidden rounded-full bg-line"><span className="block h-full w-[12.5%] rounded-full bg-brand-600" /></span></span>}
    >
      <div className="@container p-5">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-c-blue-soft text-[15px] font-semibold text-c-blue" aria-hidden>FT</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold tracking-[-0.01em] text-fg">{active.name}</p>
            <p className="mt-0.5 truncate font-mono text-[12px] text-muted">{active.meta}</p>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <p className="font-mono text-[15px] font-medium tabular text-fg">{localTime(active.tz, now)}</p>
            <p className="text-[11px] text-muted">their local time</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium sm:pl-[58px]">
          <span className="rounded-full bg-c-green-soft px-2 py-0.5 text-c-green">Lead score 86 · A</span>
          <span className="rounded-full bg-c-purple-soft px-2 py-0.5 text-c-purple">Step 2 of 4 · call</span>
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-fg-2">Dry van</span>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-surface-2/60 p-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-c-green text-surface"><PhoneCall className="size-[18px]" strokeWidth={2} aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="whitespace-nowrap font-mono text-[17px] font-medium tabular text-fg">(318) 555-0142</p>
            <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[12px] text-fg-2"><span className="size-1.5 rounded-full bg-c-green" />Google Voice · on call <span className="font-mono tabular">{timer}</span></p>
          </div>
          <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted sm:flex"><Kbd>C</Kbd>call<Kbd className="ml-1.5">S</Kbd>skip</span>
        </div>

        <p className="mt-5 text-[12px] font-medium text-fg-2">Log the outcome</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5 @[480px]:grid-cols-4">
          {KEYPAD.map(([k, label]) => {
            const on = k === '4';
            return (
              <span key={k} className={cx('flex min-w-0 items-center gap-1.5 rounded-lg border px-1.5 py-1.5', on ? 'border-c-green bg-c-green-soft' : 'border-line bg-surface')}>
                <Kbd className={on ? '!border-c-green !bg-c-green !text-surface' : ''}>{k}</Kbd>
                <span className={cx('truncate text-[11px] font-medium', on ? 'text-c-green' : 'text-fg-2')}>{label}</span>
              </span>
            );
          })}
        </div>
        <p className="mt-2.5 flex items-start gap-1.5 text-[12px] leading-5 text-fg-2"><Check className="mt-0.5 size-3.5 shrink-0 text-c-green" aria-hidden />Interested moves the carrier to Opportunities and ends its sequences.</p>
      </div>

      <div className="flex items-center gap-3 border-t border-line bg-surface-2/50 px-5 py-3">
        <span className={cx('h-8 w-1 shrink-0 rounded-full', `bg-c-${next.hue}`)} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-muted">Up next · {next.step.toLowerCase()}</p>
          <p className="truncate text-[13px] font-medium text-fg">{next.name} <span className="hidden font-mono font-normal text-fg-2 sm:inline">· {localTime(next.tz, now)}</span></p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-600 px-3 py-1.5 text-[12px] font-medium text-white">Save and next<span className="hidden font-mono text-[10px] text-white/75 sm:inline">Ctrl ↵</span></span>
      </div>
    </Frame>
  );
}

const BareFrame = ({ children }) => <div className="min-w-0">{children}</div>;

// The rest of the call queue behind the active call. Fictional carriers, like the ones above.
const QUEUE_MORE = [
  { name: 'Tamarisk Bulk Lines', meta: 'Amarillo, TX · 12 trucks', tz: 'America/Chicago', hue: 'blue', stage: 'Sequence' },
  { name: 'Quillfeather Logistics', meta: 'Dayton, OH · 3 trucks', tz: 'America/New_York', hue: 'green', stage: 'New lead' },
  { name: 'Brackenmoor Freight', meta: 'Boise, ID · 5 trucks', tz: 'America/Boise', hue: 'amber', stage: 'Prospecting' },
  { name: 'Osprey Ridge Carriers', meta: 'Fresno, CA · 9 trucks', tz: 'America/Los_Angeles', hue: 'purple', stage: 'Opportunity' },
];
const DESK_NAV = [
  ['Leads', [[Crosshair, 'Lead generator'], [Truck, 'Carrier list']]],
  ['Sales', [[ListOrdered, 'Pipeline'], [PhoneOutgoing, 'Power dialer', true], [Mail, 'Sequences'], [CalendarClock, 'Follow-ups']]],
  ['Dispatch', [[MapPinned, 'Fleet map'], [MapIcon, 'Market map']]],
];
const ZONES = [['PT', 'America/Los_Angeles'], ['MT', 'America/Denver'], ['CT', 'America/Chicago'], ['ET', 'America/New_York']];

/** The home hero's product view: the whole desk, sidebar and call queue around the live call. Example data. */
export function HeroDesk() {
  const now = useNow(30000);
  const rows = [...QUEUE.map((q) => ({ ...q, meta: q.meta.replace(/^MC 000000 · /, '') })), ...QUEUE_MORE];
  return (
    <WindowChrome title="dispatchdeskcrm.com/app/dialer" right={<span className="shrink-0 text-[11px] text-muted">Example data · fictional carriers</span>} className="!rounded-b-none border-b-0">
      <div className="grid lg:grid-cols-[176px_minmax(0,1fr)_minmax(0,1.25fr)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <aside className="hidden flex-col border-r border-line bg-surface-2/50 p-3 lg:flex" aria-hidden>
          {DESK_NAV.map(([group, items]) => (
            <div key={group} className="mb-4">
              <p className="px-2 text-[11px] text-muted">{group}</p>
              <ul className="mt-1 space-y-0.5">
                {items.map(([Icon, name, on]) => (
                  <li key={name} className={cx('flex h-8 items-center gap-2 rounded-lg px-2 text-[13px]', on ? 'bg-surface font-medium text-fg shadow-[inset_0_0_0_1px_var(--line)]' : 'text-fg-2')}>
                    <Icon className="size-4 text-muted" strokeWidth={1.6} />{name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-auto grid grid-cols-2 gap-1.5">
            {ZONES.map(([z, tz]) => (
              <span key={z} className="rounded-lg border border-line bg-surface px-2 py-1.5">
                <span className="block text-[10px] text-muted">{z}</span>
                <span className="block whitespace-nowrap font-mono text-[11px] tabular text-fg">{localTime(tz, now)}</span>
              </span>
            ))}
          </div>
        </aside>
        <div className="hidden min-w-0 border-r border-line md:block" aria-hidden>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-[13px] font-medium text-fg">Call queue</p>
            <p className="font-mono text-[11px] text-muted">24 carriers · sorted by local time</p>
          </div>
          <ul>
            {rows.map((r, i) => (
              <li key={r.name} className={cx('flex items-center gap-3 border-b border-line px-4 py-2.5', i === 0 && 'bg-surface-2/70')}>
                <span className={cx('h-7 w-0.5 shrink-0 rounded-full', i === 0 ? 'bg-brand-600' : 'bg-transparent')} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-fg">{r.name}</span>
                  <span className="block truncate text-[11px] text-muted">{r.meta}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-mono text-[12px] tabular text-fg-2">{localTime(r.tz, now)}</span>
                  <span className="flex items-center justify-end gap-1 text-[11px] text-muted"><span className={cx('size-1.5 rounded-full', `bg-c-${r.hue}`)} />{r.stage}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <HeroPreview bare />
      </div>
    </WindowChrome>
  );
}

// Facts a visitor can check on this site: the trial, the phone services, the data sources, and what the app never does.
const FACTS = [
  ['14 days', 'of Pro, free. No card'],
  ['8', 'phone services you can call through'],
  ['6', 'public data sources, each one linked'],
  ['0', 'calls or texts sent without your click'],
];

export function ProofStrip() {
  return (
    <section aria-label="DispatchDesk in numbers" className="border-b border-line bg-surface">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
        {FACTS.map(([n, text], i) => (
          <div key={text} className={cx('py-7 pr-6', i > 0 && 'lg:border-l lg:border-line lg:pl-8', i % 2 === 1 && 'max-lg:border-l max-lg:border-line max-lg:pl-6')}>
            <dt className="sr-only">{text}</dt>
            <dd>
              <span className="block text-[32px] font-medium leading-none tracking-[-0.02em] tabular text-fg">{n}</span>
              <span className="mt-2 block text-sm leading-5 text-fg-2">{text}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Workflow strip                                                      */
/* ------------------------------------------------------------------ */

const FLOW = [
  { icon: Crosshair, hue: 'blue', title: 'Find leads', scene: 'leads', text: 'Filter the FMCSA census by state, fleet size, cargo and authority age.' },
  { icon: ListOrdered, hue: 'purple', title: 'Add to a sequence', scene: 'sequence', text: 'Call, email and text steps scheduled day by day.' },
  { icon: PhoneOutgoing, hue: 'green', title: 'Call with Google Voice', scene: 'dialer', text: 'Or 8x8, RingCentral, Dialpad, Teams, Zoom or Twilio. You press call.' },
  { icon: MessageSquare, hue: 'amber', title: 'Disposition', scene: 'check', text: 'One key logs the outcome, notes and the next step.' },
  { icon: CalendarClock, hue: 'pink', title: 'Follow up', scene: 'followups', text: 'Reminders, snooze, repeat, and the email or text ready to send.' },
];

export function WorkflowStrip() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {FLOW.map((f, i) => (
        <li key={f.title} className="relative rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-start justify-between">
            <Illustration scene={f.scene} className="-ml-2 -mt-2 w-24" />
            <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="mt-2 text-[15px] font-semibold text-fg">{f.title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-fg-2">{f.text}</p>
          {i < FLOW.length - 1 && <ArrowRight className="absolute -right-2.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-bg p-0.5 text-muted lg:block" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Feature grid                                                        */
/* ------------------------------------------------------------------ */

export const FEATURES = [
  { icon: Crosshair, hue: 'blue', title: 'Lead generator', scene: 'leads', text: 'Saved FMCSA Census searches that add fresh, scored carriers to your CRM, by hand or on a schedule.', to: '/features/lead-generator' },
  { icon: PhoneOutgoing, hue: 'green', title: 'Power dialer', scene: 'dialer', text: 'Work the queue with click-to-call through your own phone provider, scripts and ten outcome keys.', to: '/features/power-dialer' },
  { icon: ListOrdered, hue: 'purple', title: 'Sequences', scene: 'sequence', text: 'Call, email and text steps on a schedule. Emails send from your mailbox; texts wait for you.', to: '/features/sequences' },
  { icon: CalendarClock, hue: 'pink', title: 'Follow-ups', scene: 'followups', text: 'Overdue, today and upcoming in one place, with priorities, repeats, reminders and snooze.', to: '/features/follow-ups' },
  { icon: MapPinned, hue: 'amber', title: 'Fleet map', scene: 'fleet', text: 'Every truck on a live street map. Plan the next trip with road miles, deadhead, fuel and weather.', to: '/features/fleet-map' },
  { icon: MapIcon, hue: 'teal', title: 'Market map', scene: 'market', text: 'States by time zone, active carriers per state, diesel by region and a trip fuel calculator.', to: '/features/market-map' },
  { icon: Puzzle, hue: 'orange', title: 'Chrome extension', scene: 'extension', text: 'Dialer and Google Voice side by side, a side panel for dispositions, and lookups from any page.', to: '/features/chrome-extension' },
  { icon: Mail, hue: 'blue', title: 'Your own mailbox', scene: 'email', text: 'Connect Google, Microsoft or any SMTP mailbox. Templates, scheduling, limits and opt-outs.', to: '/features/email' },
  { icon: Bot, hue: 'purple', title: 'AI dispatcher', scene: 'ai', text: 'Drafts broker emails, scripts and objection replies from your own documents. It never invents rates.', to: '/features/ai-dispatcher' },
  { icon: Users, hue: 'green', title: 'Teams', scene: 'teams', text: 'Sales and dispatcher roles, signed carriers handed to dispatch, and one team CRM the manager oversees.', to: '/features/teams' },
];

export function FeatureGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {FEATURES.map((f) => (
        <Link key={f.title} to={f.to} className="group rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong hover:bg-surface-2/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
          <Illustration scene={f.scene} className="-ml-2 -mt-2 w-28" />
          <h3 className="mt-2 text-[15px] font-semibold text-fg">{f.title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-fg-2">{f.text}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand-700 opacity-0 transition-ui group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-brand-300">Learn more<ArrowRight className="size-3.5" /></span>
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sequence preview                                                    */
/* ------------------------------------------------------------------ */

const SEQ = [
  { day: 'Day 1', type: 'Call', hue: 'blue', icon: PhoneCall, text: 'Intro call · script "New authority"' },
  { day: 'Day 1', type: 'Email', hue: 'purple', icon: Mail, text: 'Sent from your Gmail · "Rates and how we work"' },
  { day: 'Day 3', type: 'Text', hue: 'green', icon: MessageSquare, text: 'Opens in Google Voice with the message ready' },
  { day: 'Day 5', type: 'Call', hue: 'blue', icon: PhoneCall, text: 'Follow-up call · local time 10:00' },
  { day: 'Day 8', type: 'Task', hue: 'amber', icon: CalendarClock, text: 'Send carrier packet if interested' },
];

export function SequencePreview() {
  return (
    <WindowChrome title="Sequence · New authority, small fleets">
      <ol className="relative space-y-1 p-4">
        <span className="absolute bottom-6 left-[34px] top-6 w-px bg-line" aria-hidden />
        {SEQ.map((s, i) => (
          <li key={i} className="relative flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-surface-2/60">
            <Chip icon={s.icon} hue={s.hue} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-fg">{s.type} <span className="font-normal text-muted">· {s.day}</span></p>
              <p className="truncate text-xs text-fg-2">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </WindowChrome>
  );
}

/* ------------------------------------------------------------------ */
/* Market map showcase (real map component, demo data only)            */
/* ------------------------------------------------------------------ */

const DEMO_ROUTE = [{ lat: 32.7767, lon: -96.797, label: 'Dallas, TX' }, { lat: 35.1495, lon: -90.049, label: 'Memphis, TN' }, { lat: 33.749, lon: -84.388, label: 'Atlanta, GA' }];

export function MapShowcase() {
  const [sel, setSel] = useState('TX');
  const now = useNow();
  const st = BY_CODE[sel];
  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="rounded-2xl border border-line bg-surface p-3 sm:p-5">
        <Suspense fallback={<div className="aspect-[975/610] animate-pulse rounded-xl bg-surface-2" />}>
          <MarketMap mode="zones" selected={sel} onSelect={(c) => c && setSel(c)} route={DEMO_ROUTE} />
        </Suspense>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-fg-2">
          {[['Eastern', '#3b82f6'], ['Central', '#16a34a'], ['Mountain', '#f59e0b'], ['Pacific', '#8b5cf6'], ['Alaska and Hawaii', '#ef4444']].map(([l, c]) => (
            <span key={l} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: c }} />{l}</span>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-medium text-muted">Selected state · tap the map</p>
          <p className="mt-1 text-2xl font-semibold text-fg">{st?.name || sel}</p>
          <p className="mt-1 text-sm text-fg-2">{st?.tz ? `Local time ${localTime(st.tz, now)}` : ''}</p>
          <p className="mt-4 text-sm leading-6 text-fg-2">In the app this panel shows active carriers registered there (FMCSA), how many you already have, and diesel for the region (EIA).</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-fg"><Route className="size-4 text-c-amber" />Trip planner</p>
          <p className="mt-1 text-sm text-fg-2">Dallas, TX → Memphis, TN → Atlanta, GA</p>
          <p className="mt-3 text-xs leading-5 text-muted">Enter the truck's MPG and tank size to get gallons, fuel cost per mile and fill-ups for the route. Example route shown.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fleet map preview (static illustration of the live map)             */
/* ------------------------------------------------------------------ */

const TRUCKS = [
  { x: 120, y: 210, hue: '#16a34a', label: 'Available' },
  { x: 300, y: 120, hue: '#2563eb', label: 'Loaded' },
  { x: 430, y: 250, hue: '#16a34a', label: 'Available' },
  { x: 520, y: 150, hue: '#d97706', label: 'No status' },
  { x: 220, y: 300, hue: '#71717a', label: 'Off duty' },
];

export function FleetPreview() {
  return (
    <WindowChrome title="Fleet map · trucks and planned trips">
      <div className="relative">
        <svg viewBox="0 0 640 360" className="block w-full bg-[#eef2f6] dark:bg-[#151a22]" role="img" aria-label="Illustration of the fleet map with trucks and a planned route">
          <defs>
            <pattern id="pub-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" className="stroke-[#d9e0e8] dark:stroke-[#222a35]" strokeWidth="1" /></pattern>
          </defs>
          <rect width="640" height="360" fill="url(#pub-grid)" />
          <path d="M0 260 C120 230 180 280 300 240 S520 200 640 230" className="stroke-[#c8d2de] dark:stroke-[#2a3442]" strokeWidth="10" fill="none" />
          <path d="M60 0 C90 120 200 160 230 360" className="stroke-[#c8d2de] dark:stroke-[#2a3442]" strokeWidth="7" fill="none" />
          <path d="M120 210 C200 160 260 140 300 120" stroke="#71717a" strokeWidth="3" strokeDasharray="6 6" fill="none" />
          <path d="M300 120 C380 100 450 130 520 90" stroke="#2563eb" strokeWidth="4" fill="none" strokeLinecap="round" />
          {TRUCKS.map((t, i) => (
            <g key={i}>
              <circle cx={t.x} cy={t.y} r="15" fill={t.hue} opacity="0.18" />
              <circle cx={t.x} cy={t.y} r="9" fill={t.hue} stroke="#fff" strokeWidth="2.5" />
            </g>
          ))}
          <circle cx="520" cy="90" r="7" fill="#fff" stroke="#2563eb" strokeWidth="3" />
        </svg>
        <div className="absolute left-3 top-3 rounded-xl border border-line bg-surface/95 p-3 text-xs shadow-[var(--shadow-float)] backdrop-blur sm:w-56">
          <p className="flex items-center gap-1.5 font-semibold text-fg"><Truck className="size-3.5 text-c-green" />Next trip</p>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-fg-2">
            <span className="text-muted">Empty miles</span><span className="text-right font-mono">Live estimate</span>
            <span className="text-muted">Road route</span><span className="text-right font-mono">OSRM</span>
            <span className="text-muted">Weather</span><span className="flex items-center justify-end gap-1"><CloudSun className="size-3.5" />NWS</span>
          </div>
        </div>
        <div className="absolute bottom-3 right-3 flex flex-wrap gap-1.5">
          {[['Available', 'green'], ['Loaded', 'blue'], ['Off duty', 'gray'], ['No status', 'amber']].map(([l, h]) => (
            <span key={l} className={cx('rounded-full px-2 py-0.5 text-[11px] font-medium', `bg-c-${h}-soft text-c-${h}`)}>{l}</span>
          ))}
        </div>
      </div>
    </WindowChrome>
  );
}

/* ------------------------------------------------------------------ */
/* Extension preview                                                    */
/* ------------------------------------------------------------------ */

export function ExtensionPreview() {
  return (
    <WindowChrome title="Chrome · DispatchDesk workspace">
      <div className="grid grid-cols-[1fr_1fr_0.85fr] text-[11px]">
        <div className="border-r border-line p-3">
          <p className="font-semibold text-fg">Power dialer</p>
          <div className="mt-2 space-y-1.5">
            {['Ferrowyn Transport', 'Coldhollow Reefer', 'Saguarine Flatbed'].map((n, i) => (
              <div key={n} className={cx('truncate rounded-md px-2 py-1.5', i === 0 ? 'bg-c-blue-soft text-c-blue' : 'bg-surface-2 text-fg-2')}>{n}</div>
            ))}
          </div>
        </div>
        <div className="border-r border-line bg-surface-2/50 p-3">
          <p className="font-semibold text-fg">Google Voice</p>
          <div className="mt-2 rounded-md border border-line bg-surface p-2">
            <p className="font-mono text-fg">(318) 555-0142</p>
            <span className="mt-2 inline-block rounded-full bg-c-green px-2.5 py-1 text-[10px] font-semibold text-white">Call</span>
          </div>
          <p className="mt-2 text-muted">Number loaded in your open Voice tab. You press call.</p>
        </div>
        <div className="p-3">
          <p className="font-semibold text-fg">Side panel</p>
          <div className="mt-2 grid gap-1">
            {[['1', 'No answer', 'gray'], ['3', 'Interested', 'green'], ['4', 'Call back', 'amber']].map(([k, l, h]) => (
              <span key={k} className={cx('flex items-center gap-1 rounded px-1.5 py-1 font-medium', `bg-c-${h}-soft text-c-${h}`)}><kbd className="font-mono">{k}</kbd>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </WindowChrome>
  );
}

/* ------------------------------------------------------------------ */
/* Data sources                                                        */
/* ------------------------------------------------------------------ */

export const SOURCES = [
  { name: 'FMCSA Company Census', what: 'Carrier leads and counts', hue: 'blue' },
  { name: 'U.S. EIA', what: 'Weekly diesel and gasoline', hue: 'amber' },
  { name: 'National Weather Service', what: 'Weather alerts', hue: 'red' },
  { name: 'Open-Meteo', what: 'Current weather', hue: 'teal' },
  { name: 'OpenStreetMap · OpenFreeMap', what: 'Street map tiles', hue: 'green' },
  { name: 'OSRM', what: 'Road routes and miles', hue: 'purple' },
];

export function SourcesStrip() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SOURCES.map((s) => (
        <li key={s.name} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
          <span className={cx('size-2.5 shrink-0 rounded-full', `bg-c-${s.hue}`)} aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg">{s.name}</p>
            <p className="truncate text-xs text-muted">{s.what}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Pricing teaser (real plans)                                         */
/* ------------------------------------------------------------------ */

const lim = (v) => (v == null ? '—' : v < 0 ? 'Unlimited' : Number(v).toLocaleString('en-US'));
const money = (c) => (c === 0 ? '$0' : `$${(c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0 })}`);

export function PricingTeaser({ user }) {
  const q = useQuery({ queryKey: ['plans'], queryFn: () => api.get('/api/billing/plans') });
  if (q.isLoading) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-surface-2" />)}</div>;
  if (q.isError || !q.data?.plans?.length) return <p className="text-sm text-muted">Plans could not be loaded. <Link to="/pricing" className="underline">Open pricing</Link></p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {q.data.plans.map((p) => {
        const hot = p.key === 'pro';
        return (
          <div key={p.key} className={cx('flex flex-col rounded-2xl border bg-surface p-6', hot ? 'border-brand-600 ring-1 ring-brand-600' : 'border-line')}>
            <span className="text-sm font-medium text-fg">{p.name}</span>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-fg tabular">{money(p.priceCents)}<span className="text-sm font-normal text-muted"> /{p.interval}{p.perSeat ? ' per member' : ''}</span></p>
            <p className="mt-2 min-h-12 text-sm leading-6 text-fg-2">{p.description}</p>
            <ul className="mt-4 space-y-2 text-sm text-fg-2">
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />{lim(p.limits.maxCarriers)} carrier records</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />{lim(p.limits.monthlyLeadGenLimit)} generated leads a month</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />{lim(p.limits.dailyEmailLimit)} emails a day</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />{lim(p.limits.monthlyAiMessages)} AI messages a month</li>
              {p.leadGenAutoRun && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />Scheduled lead generation</li>}
              {p.teamFeatures && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-c-green" />Sales and dispatch roles, handoffs, manager overview</li>}
            </ul>
            <div className="mt-auto pt-6">
              <Button className="w-full" variant={hot ? 'primary' : 'secondary'} to={p.key === 'free' ? (user ? '/app' : '/register') : '/pricing'}>
                {p.key === 'free' ? (user ? 'Open app' : 'Start free trial') : `See ${p.name}`}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FAQ = [
  ['How does the free trial work?', 'Every new account gets the full Pro features free for 14 days, with no card. After the trial, choose a plan to keep adding carriers, calling and sending. Your data is kept, and you can still view it.'],
  ['Does DispatchDesk dial calls automatically?', 'No. Every call starts with your click, through the phone service you choose: Google Voice, 8x8, RingCentral, Dialpad, Microsoft Teams, Zoom Phone, your phone app, or a Twilio bridge. Texts in sequences are never sent automatically either.'],
  ['Where do the carrier leads come from?', 'From the public FMCSA Company Census on data.transportation.gov. Each run checks the live dataset, skips carriers already in your CRM, and scores leads on contact details, authority age and fleet size.'],
  ['Which email accounts can I connect?', 'Google and Microsoft accounts with one click once your administrator enables them, or any mailbox with SMTP such as Gmail with an app password, Outlook, Yahoo, Zoho, iCloud, Hostinger, GoDaddy and Fastmail. Emails go out from your own address.'],
  ['Where do fuel prices, weather and maps come from?', 'Diesel and gasoline from the U.S. Energy Information Administration, weather alerts from the National Weather Service, current weather from Open-Meteo, map tiles from OpenFreeMap with OpenStreetMap data, and road routes from OSRM. Every number links to its source.'],
  ['Can my team use it together?', 'Yes, on the Teams plan. Salespeople find and sign carriers, the manager hands each signed carrier to a dispatcher, and the work everyone adds stays in the team CRM, even when someone leaves. The manager decides who uses the sales tools and who uses the dispatch tools.'],
];

export function FaqList() {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {FAQ.map(([q, a]) => (
        <details key={q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[15px] font-semibold text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            {q}<ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="mt-3 text-sm leading-7 text-fg-2">{a}</p>
        </details>
      ))}
    </div>
  );
}

export const WALKTHROUGH_URL = 'https://cal.com/dispatchdeskcrm/walkthrough';

export function CtaBand({ user }) {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="pub-cta relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-12">
        <LaneMap tone="dark" fit="cover" animate={false} className="pub-cta-map absolute inset-0 -z-10 h-full w-full" />
        <h2 className="relative text-[28px] font-medium tracking-[-0.02em] text-white sm:text-[36px]">Build your carrier list this afternoon</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-[17px] leading-7 text-white/85">Create a free account, run your first lead generator, and start calling with the phone service you already use.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" to={user ? '/app' : '/register'} className="!bg-white !text-[#0f0f10] hover:!bg-white/90">{user ? 'Open your desk' : 'Start free trial'}</Button>
          <Button size="lg" variant="secondary" to="/pricing" className="!border-white/20 !bg-white/5 !text-white hover:!bg-white/10">See pricing</Button>
        </div>
        <p className="relative mt-5 text-sm text-white/80">
          or <a href={WALKTHROUGH_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-white underline underline-offset-2 hover:text-white/90">book a 30-min walkthrough</a>
        </p>
      </div>
    </section>
  );
}

