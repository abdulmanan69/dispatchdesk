import { useQuery } from '@tanstack/react-query';
import { Copy, Handshake, MousePointerClick, UserPlus, Wallet, BadgeDollarSign } from 'lucide-react';
import { api } from '../../lib/api.js';
import { date, money, num } from '../../lib/format.js';
import { useToast } from '../../components/Toast.jsx';
import { useSite } from '../../lib/site.js';
import { Button, Card, DataTable, EmptyState, PageHeader, QueryState, StatCard } from '../../components/ui.jsx';
import { commissionText } from '../../components/admin/Partners.jsx';

const monthName = (k) => new Date(`${k}-01T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** /app/partner: a partner's own link and numbers. Totals only: the people who signed up are not listed. */
export default function Partner() {
  const toast = useToast();
  const { supportEmail } = useSite();
  const q = useQuery({ queryKey: ['partner', 'me'], queryFn: () => api.get('/api/partner/me') });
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
      <PageHeader title="Partner program" subtitle="Your link, the sign-ups it brought and what you have earned" />
      <QueryState query={q}>
        {({ partner: p, stats: s, payouts }) => (
          <div className="space-y-5">
            <Card title="Your link" bodyClass="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 font-mono text-sm">{p.link}</code>
                <Button icon={Copy} onClick={() => copy(p.link)}>Copy link</Button>
              </div>
              <p className="mt-3 text-sm text-fg-2">
                Anyone who opens this link and signs up within 90 days is credited to you{p.trialDays ? `, and gets a ${p.trialDays}-day free trial` : ''}. You earn {commissionText(p)}.
                {!p.active && <span className="font-medium text-c-amber"> The link is turned off right now.</span>}
              </p>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Link clicks" value={num(p.clicks)} icon={MousePointerClick} color="blue" />
              <StatCard label="Sign-ups" value={num(s.signups)} sub={`${num(s.paying)} paying`} icon={UserPlus} color="purple" />
              <StatCard label="Commission earned" value={money(s.commissionCents)} sub={`on ${money(s.revenueCents)} paid`} icon={BadgeDollarSign} color="green" />
              <StatCard label="Waiting to be paid" value={money(s.owedCents)} sub={`${money(s.paidOutCents)} paid out`} icon={Wallet} color="amber" />
            </div>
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
            {payouts.length > 0 && (
              <Card title="Payouts" bodyClass="p-0">
                <ul className="divide-y divide-line text-sm">
                  {payouts.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 px-4 py-2.5"><span>{date(x.paidAt)}{x.note ? ` · ${x.note}` : ''}</span><span className="tabular font-medium">{money(x.amountCents)}</span></li>)}
                </ul>
              </Card>
            )}
          </div>
        )}
      </QueryState>
    </div>
  );
}
