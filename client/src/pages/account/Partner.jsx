import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BadgeDollarSign, Copy, FileSignature, Handshake, MousePointerClick, Printer, Search, UserPlus, Users, Wallet } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { Modal } from '../../components/Modal.jsx';
import { DocumentText, printDocument, signedLine } from '../../components/PartnerDocs.jsx';
import { date, money, num } from '../../lib/format.js';
import { useToast } from '../../components/Toast.jsx';
import { useSite } from '../../lib/site.js';
import { Badge, Button, Card, Checkbox, DataTable, EmptyState, Field, Input, PageHeader, QueryState, StatCard, Tabs, cx } from '../../components/ui.jsx';
import { commissionText } from '../../components/admin/Partners.jsx';

const monthName = (k) => new Date(`${k}-01T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const percent = (part, whole) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '0%');

/** Where a referred account stands, in the partner's words. */
export const REFERRAL_STATUS = {
  paying: { label: 'Paying', color: 'green' },
  trial: { label: 'On trial', color: 'blue' },
  trial_ended: { label: 'Trial ended', color: 'amber' },
  stopped: { label: 'Stopped paying', color: 'gray' },
  free: { label: 'Signed up', color: 'gray' },
};
const FILTERS = ['all', 'paying', 'trial', 'trial_ended', 'stopped', 'free'];

/** Pages a partner may want to send people to. The code works on every page of the site. */
const landingLinks = (link) => {
  const u = new URL(link);
  const to = (path) => `${u.origin}${path}${u.search}`;
  return [
    { key: 'home', label: 'Home page', link },
    { key: 'pricing', label: 'Pricing', link: to('/pricing') },
    { key: 'register', label: 'Sign-up page', link: to('/register') },
  ];
};

/** Clicks, sign-ups and paying customers as three bars, each as wide as its share of the step before. */
function Funnel({ clicks, signups, paying }) {
  const top = Math.max(clicks, signups, paying, 1);
  const rows = [
    { label: 'Opened your link', value: clicks, note: null, bar: 'bg-c-blue' },
    { label: 'Signed up', value: signups, note: clicks > 0 ? `${percent(signups, clicks)} of the people who opened it` : null, bar: 'bg-c-purple' },
    { label: 'Paid', value: paying, note: signups > 0 ? `${percent(paying, signups)} of the people who signed up` : null, bar: 'bg-c-green' },
  ];
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{r.label}</span>
            <span className="tabular"><span className="font-semibold">{num(r.value)}</span>{r.note && <span className="ml-2 text-xs text-muted">{r.note}</span>}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className={cx('h-full rounded-full', r.bar)} style={{ width: `${Math.max(r.value > 0 ? 2 : 0, (r.value / top) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function People({ referrals, counts }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return referrals.filter((r) => (filter === 'all' || r.status === filter) && (!needle || `${r.name} ${r.email}`.toLowerCase().includes(needle)));
  }, [referrals, filter, q]);
  const tabs = FILTERS.filter((f) => f === 'all' || counts[f] > 0).map((f) => ({ value: f, label: f === 'all' ? 'All' : REFERRAL_STATUS[f].label, count: counts[f] }));
  return (
    <Card title="People you referred" bodyClass="p-0"
      actions={referrals.length > 8 && (
        <div className="relative w-52">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input aria-label="Search the people you referred" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="pl-8" />
        </div>
      )}>
      {referrals.length > 0 && <Tabs tabs={tabs} value={filter} onChange={setFilter} className="px-3" />}
      <DataTable rows={rows} rowKey="key"
        empty={referrals.length
          ? <EmptyState icon={Users} title="Nobody matches">Pick another tab or clear the search.</EmptyState>
          : <EmptyState icon={Users} title="Nobody yet">Share your link. Each person who signs up through it shows here with the day they joined and where they stand.</EmptyState>}
        columns={[
          { key: 'name', header: 'Person', render: (r) => <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted">{r.email}</p></div> },
          { key: 'joined', header: 'Signed up', render: (r) => date(r.joinedAt) },
          { key: 'status', header: 'Status', render: (r) => (
            <div>
              <Badge color={REFERRAL_STATUS[r.status].color}>{REFERRAL_STATUS[r.status].label}</Badge>
              {r.status === 'trial' && r.trialEndsAt && <p className="mt-1 text-xs text-muted">Trial ends {date(r.trialEndsAt)}</p>}
              {r.firstPaidAt && <p className="mt-1 text-xs text-muted">First paid {date(r.firstPaidAt)}</p>}
            </div>
          ) },
          { key: 'paid', header: 'They paid', className: 'tabular text-right', render: (r) => (r.paidCents ? money(r.paidCents) : <span className="text-muted">-</span>) },
          { key: 'commission', header: 'Your commission', className: 'tabular text-right', render: (r) => (
            <div>
              <span className={r.commissionCents ? 'font-medium' : 'text-muted'}>{r.commissionCents ? money(r.commissionCents) : '-'}</span>
              {r.commissionUntil && <p className="mt-1 text-xs text-muted">{new Date(r.commissionUntil) > new Date() ? `Earns until ${date(r.commissionUntil)}` : `Earned until ${date(r.commissionUntil)}`}</p>}
            </div>
          ) },
        ]} />
      {referrals.length > 0 && <p className="border-t border-line px-4 py-2.5 text-xs text-muted">You see a short name and a hidden email. Full contact details stay private to each account.</p>}
    </Card>
  );
}

/** Read one document and, while it waits, sign it: type the name, tick the box, Sign. */
function DocumentDialog({ id, onClose }) {
  const q = useQuery({ queryKey: ['partner', 'document', id], queryFn: () => api.get(`/api/partner/documents/${id}`) });
  const [name, setName] = useState('');
  const [agree, setAgree] = useState(false);
  const sign = useApiMutation((body) => api.post(`/api/partner/documents/${id}/sign`, body), { success: 'Document signed', invalidate: [['partner']] });
  const d = q.data?.document;
  const waiting = d?.status === 'sent';
  return (
    <Modal open onClose={onClose} title={d?.title || 'Document'} size="lg"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Close</Button>
        {d && <Button variant="secondary" icon={Printer} onClick={() => printDocument(d)}>Print or save as PDF</Button>}
        {waiting && <Button icon={FileSignature} loading={sign.isPending} disabled={name.trim().length < 2 || !agree} onClick={() => sign.mutate({ name: name.trim(), agree })}>Sign</Button>}
      </>}>
      <QueryState query={q}>
        {() => (
          <div className="space-y-4">
            <DocumentText doc={d} />
            {waiting ? (
              <>
                <Field label="Your full name" hint="Typing your name here is your signature."><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" /></Field>
                <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} label="I have read this document and I agree to it." />
                <p className="text-xs text-muted">We keep your typed name, your account, the date and time, and the internet address and browser you signed from, with the text you signed.</p>
              </>
            ) : <p className="rounded-lg border border-line bg-c-green-soft px-3 py-2 text-sm font-medium text-c-green">{signedLine(d)}</p>}
          </div>
        )}
      </QueryState>
    </Modal>
  );
}

function PartnerDocuments({ documents }) {
  const [open, setOpen] = useState(null);
  if (!documents.length) return null;
  return (
    <Card title="Documents" bodyClass="p-0">
      <ul className="divide-y divide-line text-sm">
        {documents.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{d.title}</p>
              <p className="text-xs text-muted">{d.status === 'signed' ? signedLine(d) : `Sent ${date(d.sentAt)}`}</p>
            </div>
            {d.status === 'signed' ? <Badge color="green">Signed</Badge> : <Badge color="amber">Waiting for your signature</Badge>}
            <Button size="sm" variant={d.status === 'signed' ? 'secondary' : 'primary'} icon={d.status === 'signed' ? undefined : FileSignature} aria-label={`${d.status === 'signed' ? 'View' : 'Read and sign'} ${d.title}`} onClick={() => setOpen(d.id)}>{d.status === 'signed' ? 'View' : 'Read and sign'}</Button>
          </li>
        ))}
      </ul>
      {open && <DocumentDialog id={open} onClose={() => setOpen(null)} />}
    </Card>
  );
}

/** /app/partner: a partner's own link, progress, the people the link brought, months and payouts. */
export default function Partner() {
  const toast = useToast();
  const { supportEmail } = useSite();
  const q = useQuery({ queryKey: ['partner', 'me'], queryFn: () => api.get('/api/partner/me') });
  const [page, setPage] = useState('home');
  const copy = async (link) => {
    try { await navigator.clipboard.writeText(link); toast.success('Link copied'); } catch { toast.error('Copy failed. Select the link and copy it.'); }
  };
  if (q.data && !q.data.partner) {
    return (
      <div>
        <PageHeader title="Partner program" />
        <EmptyState icon={Handshake} title="This account is not a partner account">Partners earn a share of what the people they refer pay. To become one, {supportEmail ? <>email us at <a href={`mailto:${supportEmail}`} className="underline">{supportEmail}</a>.</> : 'ask the DispatchDesk team.'}</EmptyState>
      </div>
    );
  }
  return (
    <div>
      <PageHeader title="Partner program" subtitle="Your link, the people it brought and what you have earned" />
      <QueryState query={q}>
        {({ partner: p, stats: s, referrals = [], payouts, documents = [] }) => {
          const links = landingLinks(p.link);
          const link = (links.find((l) => l.key === page) || links[0]).link;
          const counts = s.counts || { all: referrals.length };
          const last30 = s.last30 || { signups: 0, paying: 0 };
          return (
            <div className="space-y-5">
              <PartnerDocuments documents={documents} />
              <Card title="Your link" bodyClass="p-4">
                <div className="mb-3 flex flex-wrap items-center gap-1.5 text-sm" role="group" aria-label="Page the link opens">
                  <span className="mr-1 text-fg-2">Send people to</span>
                  {links.map((l) => (
                    <button key={l.key} type="button" aria-pressed={page === l.key} onClick={() => setPage(l.key)}
                      className={cx('rounded-full border px-3 py-1 text-[13px] transition-ui', page === l.key ? 'border-brand-500 bg-c-teal-soft font-medium text-fg' : 'border-line text-fg-2 hover:text-fg')}>{l.label}</button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 font-mono text-sm">{link}</code>
                  <Button icon={Copy} onClick={() => copy(link)}>Copy link</Button>
                </div>
                <p className="mt-3 text-sm text-fg-2">
                  Anyone who opens this link and signs up within {p.linkDays || 90} days is credited to you{p.trialDays ? `, and gets a ${p.trialDays}-day free trial` : ''}. You earn {commissionText(p)}.
                  {!p.active && <span className="font-medium text-c-amber"> The link is turned off right now.</span>}
                </p>
              </Card>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Link clicks" value={num(p.clicks)} icon={MousePointerClick} color="blue" />
                <StatCard label="Sign-ups" value={num(s.signups)} sub={`${num(last30.signups)} in the last 30 days`} icon={UserPlus} color="purple" />
                <StatCard label="Commission earned" value={money(s.commissionCents)} sub={`on ${money(s.revenueCents)} paid`} icon={BadgeDollarSign} color="green" />
                <StatCard label="Waiting to be paid" value={money(s.owedCents)} sub={`${money(s.paidOutCents)} paid out`} icon={Wallet} color="amber" />
              </div>
              <div className="grid gap-5 lg:grid-cols-5">
                <Card title="Your progress" className="lg:col-span-3" bodyClass="p-4">
                  <Funnel clicks={p.clicks} signups={s.signups} paying={s.paying} />
                  <p className="mt-4 text-sm text-fg-2">
                    {s.signups === 0
                      ? 'No sign-ups yet. Copy your link above and share it with the people you teach or work with.'
                      : `${num(counts.trial || 0)} on a free trial now, ${num(counts.paying || 0)} paying now. ${num(last30.paying)} paid for the first time in the last 30 days.`}
                  </p>
                </Card>
                <Card title="How you get paid" className="lg:col-span-2" bodyClass="p-4">
                  <ol className="list-decimal space-y-2 pl-5 text-sm text-fg-2">
                    <li>A person opens your link and signs up.</li>
                    <li>When they pay for a plan, you earn {commissionText(p)}.</li>
                    <li>We send your commission and record it under <span className="font-medium text-fg">Payouts</span>.</li>
                  </ol>
                  {supportEmail && <p className="mt-3 text-sm text-fg-2">Questions about a payout? Email <a href={`mailto:${supportEmail}`} className="underline">{supportEmail}</a>.</p>}
                </Card>
              </div>
              <People referrals={referrals} counts={counts} />
              <Card title="By month" bodyClass="p-0">
                <DataTable rows={s.months} rowKey="month"
                  empty={<EmptyState icon={Handshake} title="Nothing yet">Share your link. Sign-ups and commission show here by month.</EmptyState>}
                  columns={[
                    { key: 'month', header: 'Month', render: (m) => monthName(m.month) },
                    { key: 'signups', header: 'Sign-ups', className: 'tabular text-right', render: (m) => num(m.signups) },
                    { key: 'revenue', header: 'Customers paid', className: 'tabular text-right', render: (m) => money(m.revenueCents) },
                    { key: 'commission', header: 'Your commission', className: 'tabular text-right', render: (m) => money(m.commissionCents) },
                  ]} />
              </Card>
              <Card title="Payouts" bodyClass="p-0">
                {payouts.length > 0 ? (
                  <ul className="divide-y divide-line text-sm">
                    {payouts.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 px-4 py-2.5"><span>{date(x.paidAt)}{x.note ? ` · ${x.note}` : ''}</span><span className="tabular font-medium">{money(x.amountCents)}</span></li>)}
                  </ul>
                ) : <p className="px-4 py-3 text-sm text-fg-2">No payouts yet. Each payment we send you is listed here with its date.</p>}
              </Card>
            </div>
          );
        }}
      </QueryState>
    </div>
  );
}
