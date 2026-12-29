import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, FileSignature, Handshake, Pencil, Plus, Wallet } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { date, money, num } from '../../lib/format.js';
import { Modal } from '../Modal.jsx';
import { useToast } from '../Toast.jsx';
import { Badge, Button, Card, DataTable, EmptyState, Field, IconButton, Input, QueryState, Select, Switch, Textarea } from '../ui.jsx';
import { Documents, Templates, sentMessage, useTemplates } from './PartnerDocuments.jsx';

const BLANK = { name: '', code: '', contactEmail: '', accountEmail: '', commissionPercent: '20', commissionMonths: '12', trialDays: '30', notes: '' };
const toCode = (v) => v.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '').slice(0, 40);

export const commissionText = (p) => `${p.commissionPercent}% of payments${p.commissionMonths ? `, first ${p.commissionMonths} month${p.commissionMonths === 1 ? '' : 's'} of each customer` : ', for as long as the customer pays'}`;

function PartnerForm({ partner, onClose }) {
  const editing = !!partner;
  const [f, setF] = useState(editing ? {
    name: partner.name, code: partner.code, contactEmail: partner.contactEmail || '', accountEmail: partner.accountEmail || '', commissionPercent: String(partner.commissionPercent),
    commissionMonths: partner.commissionMonths ? String(partner.commissionMonths) : '', trialDays: partner.trialDays ? String(partner.trialDays) : '', notes: partner.notes || '',
  } : BLANK);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toast = useToast();
  // A new partner gets the default agreement template, filled in and sent to sign, unless the admin picks another or none.
  const templates = useTemplates().data?.templates || [];
  const [picked, setPicked] = useState(null); // null: not touched, use the default
  const templateId = picked ?? (templates.find((t) => t.isDefault)?.id || '');
  const save = useApiMutation((body) => (editing ? api.patch(`/api/admin/partners/${partner.id}`, body) : api.post('/api/admin/partners', body)), {
    success: (d) => (editing ? 'Partner saved' : `Partner ${d.partner.name} created`), invalidate: [['admin', 'partners']],
    onSuccess: (d) => { if (d.document) toast[d.emailSent ? 'success' : 'info'](sentMessage(d, d.partner.name)); onClose(); },
  });
  const submit = () => save.mutate({
    name: f.name.trim(), ...(editing ? {} : { code: f.code, templateId: templateId || null }), contactEmail: f.contactEmail.trim() || null, accountEmail: f.accountEmail.trim() || null,
    commissionPercent: Number(f.commissionPercent), commissionMonths: f.commissionMonths ? Number(f.commissionMonths) : null, trialDays: f.trialDays ? Number(f.trialDays) : null, notes: f.notes.trim() || null,
  });
  return (
    <Modal open onClose={onClose} title={editing ? `Edit ${partner.name}` : 'New partner'} size="md"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={save.isPending} disabled={!f.name.trim() || (!editing && f.code.length < 2) || f.commissionPercent === ''} onClick={submit}>{editing ? 'Save' : 'Create partner'}</Button></>}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Partner name" hint="Shown to people who sign up through the link"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, ...(editing || f.code !== toCode(f.name) ? {} : { code: toCode(e.target.value) }) })} maxLength={120} placeholder="Freight Academy" /></Field>
          <Field label="Link code" hint={editing ? 'Cannot change: shared links must keep working' : 'Lowercase letters, numbers and hyphens'}><Input value={f.code} disabled={editing} onChange={(e) => setF({ ...f, code: toCode(e.target.value) })} maxLength={40} placeholder="freight-academy" /></Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Commission (%)"><Input type="number" min="0" max="90" value={f.commissionPercent} onChange={set('commissionPercent')} /></Field>
          <Field label="For months" hint="Blank: every payment"><Input type="number" min="1" max="120" value={f.commissionMonths} onChange={set('commissionMonths')} /></Field>
          <Field label="Trial days" hint="Blank: the normal trial"><Input type="number" min="1" max="365" value={f.trialDays} onChange={set('trialDays')} /></Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Contact email" hint="An account that signs up with it and confirms it becomes the partner's own account."><Input type="email" value={f.contactEmail} onChange={set('contactEmail')} maxLength={200} /></Field>
          <Field label="Partner's own account" hint="Its email here. That account then sees its numbers."><Input type="email" value={f.accountEmail} onChange={set('accountEmail')} maxLength={200} /></Field>
        </div>
        {!editing && (
          <Field label="Agreement to sign" hint={templates.length ? 'Filled in with the name, link and terms above. It waits on the partner page for a signature.' : 'No templates yet. Make one with Agreement templates on the Partners card.'}>
            <Select aria-label="Agreement to sign" value={templateId} disabled={!templates.length} onChange={(e) => setPicked(e.target.value)}>
              <option value="">No agreement</option>
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
        )}
        <Field label="Internal notes"><Textarea rows={2} value={f.notes} onChange={set('notes')} maxLength={2000} placeholder="Agreement terms, payout method" /></Field>
      </div>
    </Modal>
  );
}

function Payout({ partner, onClose }) {
  const [amount, setAmount] = useState((partner.stats.owedCents / 100).toFixed(2));
  const [note, setNote] = useState('');
  const pay = useApiMutation((body) => api.post(`/api/admin/partners/${partner.id}/payouts`, body), { success: 'Payout recorded', invalidate: [['admin', 'partners']], onSuccess: onClose });
  const cents = Math.round(Number(amount) * 100);
  return (
    <Modal open onClose={onClose} title={`Record a payout to ${partner.name}`} size="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={pay.isPending} disabled={!(cents > 0)} onClick={() => pay.mutate({ amountCents: cents, note: note.trim() || null })}>Record payout</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-fg-2">This records money you already sent. It does not send a payment. Owed now: <span className="font-medium text-fg">{money(partner.stats.owedCents)}</span>.</p>
        <Field label="Amount sent ($)"><Input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="Note"><Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Wise transfer, December" /></Field>
      </div>
    </Modal>
  );
}

function Referrals({ partner, onClose }) {
  const q = useQuery({ queryKey: ['admin', 'partners', partner.id, 'referrals'], queryFn: () => api.get(`/api/admin/partners/${partner.id}/referrals`) });
  return (
    <Modal open onClose={onClose} title={`${partner.name}: sign-ups and payouts`} size="lg" footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <QueryState query={q}>
        {(d) => (
          <div className="space-y-5">
            <DataTable rows={d.referrals} empty={<EmptyState icon={Handshake} title="No sign-ups yet">Accounts created through the partner link appear here.</EmptyState>}
              columns={[
                { key: 'name', header: 'Account', render: (u) => <div><p className="font-medium">{u.name}</p><p className="text-xs text-muted">{u.email}</p></div> },
                { key: 'joined', header: 'Joined', render: (u) => date(u.joinedAt) },
                { key: 'paid', header: 'Paid so far', className: 'tabular text-right', render: (u) => (u.paidCents ? money(u.paidCents) : '—') },
              ]} />
            {d.payouts.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium">Payouts</h3>
                <ul className="divide-y divide-line rounded-lg border border-line text-sm">
                  {d.payouts.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 px-3 py-2"><span>{date(x.paidAt)}{x.note ? ` · ${x.note}` : ''}</span><span className="tabular font-medium">{money(x.amountCents)}</span></li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </QueryState>
    </Modal>
  );
}

/** Admin → Partners: referral links, what each partner brought, commission owed and payouts. */
export default function Partners() {
  const toast = useToast();
  const [dialog, setDialog] = useState(null); // { kind: 'new' | 'edit' | 'pay' | 'list' | 'docs' | 'templates', partner }
  const q = useQuery({ queryKey: ['admin', 'partners'], queryFn: () => api.get('/api/admin/partners') });
  const toggle = useApiMutation(({ id, active }) => api.patch(`/api/admin/partners/${id}`, { active }), { success: (d) => (d.partner.active ? 'Partner link turned on' : 'Partner link turned off'), invalidate: [['admin', 'partners']] });
  const copy = async (p) => {
    try { await navigator.clipboard.writeText(p.link); toast.success('Link copied'); } catch { toast.error('Copy failed. Select the link and copy it.'); }
  };
  return (
    <Card title="Partners" bodyClass="p-0" actions={<div className="flex items-center gap-2"><Button size="sm" variant="secondary" icon={FileSignature} onClick={() => setDialog({ kind: 'templates' })}>Agreement templates</Button><Button size="sm" icon={Plus} onClick={() => setDialog({ kind: 'new' })}>New partner</Button></div>}>
      <QueryState query={q}>
        {(d) => (
          <DataTable rows={d.partners}
            empty={<EmptyState icon={Handshake} title="No partners yet">Create a partner to get a referral link. Sign-ups through the link are credited to the partner, with the trial length and commission you set.</EmptyState>}
            columns={[
              { key: 'name', header: 'Partner', render: (p) => (
                <div className="min-w-0">
                  <p className="flex items-center gap-2">
                    <button type="button" className="font-medium hover:underline" onClick={() => setDialog({ kind: 'list', partner: p })}>{p.name}</button>
                    {p.agreement && <Badge color={p.agreement === 'signed' ? 'green' : 'amber'}>{p.agreement === 'signed' ? 'Agreement signed' : 'Agreement waiting'}</Badge>}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted"><span className="max-w-[13rem] truncate font-mono" title={p.link}>{p.link.replace(/^https?:\/\//, '')}</span><IconButton icon={Copy} label={`Copy the link of ${p.name}`} onClick={() => copy(p)} className="size-6" /></p>
                </div>
              ) },
              { key: 'terms', header: 'Terms', render: (p) => <div className="min-w-[10rem] text-sm"><p>{commissionText(p)}</p><p className="text-xs text-muted">{p.trialDays ? `${p.trialDays}-day trial` : 'Normal trial'}</p></div> },
              { key: 'funnel', header: 'Clicks → sign-ups → paying', className: 'tabular', render: (p) => `${num(p.clicks)} → ${num(p.stats.signups)} → ${num(p.stats.paying)}` },
              { key: 'earned', header: 'Commission', className: 'tabular', render: (p) => <div><p>{money(p.stats.commissionCents)}</p><p className="text-xs text-muted">on {money(p.stats.revenueCents)}</p></div> },
              { key: 'owed', header: 'Owed', className: 'tabular', render: (p) => (p.stats.owedCents ? <Badge color="amber">{money(p.stats.owedCents)}</Badge> : <span className="text-muted">Nothing</span>) },
              { key: 'actions', header: <span className="sr-only">Actions</span>, render: (p) => (
                <div className="flex items-center justify-end gap-1">
                  <IconButton icon={FileSignature} label={`Documents of ${p.name}`} onClick={() => setDialog({ kind: 'docs', partner: p })} />
                  <IconButton icon={Wallet} label={`Record a payout to ${p.name}`} onClick={() => setDialog({ kind: 'pay', partner: p })} />
                  <IconButton icon={Pencil} label={`Edit ${p.name}`} onClick={() => setDialog({ kind: 'edit', partner: p })} />
                  <Switch checked={p.active} onChange={(v) => toggle.mutate({ id: p.id, active: v })} label={<span className="sr-only">{p.active ? 'Turn off' : 'Turn on'} the link of {p.name}</span>} />
                </div>
              ) },
            ]} />
        )}
      </QueryState>
      {dialog?.kind === 'new' && <PartnerForm onClose={() => setDialog(null)} />}
      {dialog?.kind === 'edit' && <PartnerForm partner={dialog.partner} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'pay' && <Payout partner={dialog.partner} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'list' && <Referrals partner={dialog.partner} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'docs' && <Documents partner={dialog.partner} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'templates' && <Templates onClose={() => setDialog(null)} />}
    </Card>
  );
}
