import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Ban, FileSignature, Pencil, Plus, Printer, Star, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { date, dateTime } from '../../lib/format.js';
import { Modal, useConfirm } from '../Modal.jsx';
import { useToast } from '../Toast.jsx';
import { Badge, Button, EmptyState, Field, IconButton, Input, QueryState, Select, Switch, Textarea } from '../ui.jsx';
import { DocumentText, printDocument, signedLine } from '../PartnerDocs.jsx';

export const templatesKey = ['admin', 'partner-templates'];
export const useTemplates = () => useQuery({ queryKey: templatesKey, queryFn: () => api.get('/api/admin/partner-templates') });

export const DOC_STATUS = { sent: { label: 'Waiting for signature', color: 'amber' }, signed: { label: 'Signed', color: 'green' }, void: { label: 'Cancelled', color: 'gray' } };

/** What the email step did, said as it happened. */
export const sentMessage = (d, name) => (d.emailSent
  ? `Document sent. ${name} got an email at ${d.emailTo}.`
  : `Document is on the partner page of ${name}. No email was sent${d.emailError ? ` (${d.emailError})` : ''}: tell them yourself.`);

function TemplateForm({ template, starter, fields, onClose }) {
  const editing = !!template?.id;
  const [f, setF] = useState({ name: template?.name ?? starter.name, body: template?.body ?? starter.body, isDefault: template?.isDefault ?? false });
  const save = useApiMutation((body) => (editing ? api.patch(`/api/admin/partner-templates/${template.id}`, body) : api.post('/api/admin/partner-templates', body)), {
    success: editing ? 'Template saved' : 'Template created', invalidate: [templatesKey], onSuccess: onClose,
  });
  return (
    <Modal open onClose={onClose} title={editing ? `Edit ${template.name}` : 'New template'} size="lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={save.isPending} disabled={!f.name.trim() || !f.body.trim()} onClick={() => save.mutate({ name: f.name.trim(), body: f.body, isDefault: f.isDefault })}>{editing ? 'Save' : 'Create template'}</Button></>}>
      <div className="space-y-4">
        {!editing && <p className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-fg-2">This is a starting text, not legal advice. Read it, change it to your real terms and have it checked before you send it.</p>}
        <Field label="Template name" hint="Also the title of each document made from it"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={120} /></Field>
        <Field label="Text"><Textarea rows={16} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} maxLength={60000} className="font-mono text-[13px]" /></Field>
        <div>
          <p className="text-[13px] font-medium">Fields filled in for each partner</p>
          <ul className="mt-1.5 grid gap-x-4 gap-y-1 text-xs text-fg-2 sm:grid-cols-2">
            {fields.map((x) => <li key={x.key}><code className="rounded bg-surface-2 px-1 py-0.5 font-mono">{`{{${x.key}}}`}</code> {x.label}</li>)}
          </ul>
        </div>
        <Switch checked={f.isDefault} onChange={(v) => setF({ ...f, isDefault: v })} label="Pick this template first in the New partner form" />
      </div>
    </Modal>
  );
}

/** Admin → Partners → Agreement templates. */
export function Templates({ onClose }) {
  const q = useTemplates();
  const confirm = useConfirm();
  const [edit, setEdit] = useState(null); // {} for a new one, or the template
  const del = useApiMutation((id) => api.del(`/api/admin/partner-templates/${id}`), { success: 'Template deleted', invalidate: [templatesKey] });
  const makeDefault = useApiMutation((id) => api.patch(`/api/admin/partner-templates/${id}`, { isDefault: true }), { success: 'Default template changed', invalidate: [templatesKey] });
  return (
    <Modal open onClose={onClose} title="Agreement templates" size="lg" footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button icon={Plus} onClick={() => setEdit({})}>New template</Button></>}>
      <QueryState query={q}>
        {(d) => (
          <>
            {d.templates.length === 0
              ? <EmptyState icon={FileSignature} title="No templates yet" art={false}>Make one agreement text. It is filled in with each partner's name, link and terms, and the partner signs it on the partner page.</EmptyState>
              : (
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {d.templates.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.name} {t.isDefault && <Badge color="teal" className="ml-1">Default</Badge>}</p>
                        <p className="text-xs text-muted">Changed {date(t.updatedAt)}</p>
                      </div>
                      {!t.isDefault && <IconButton icon={Star} label={`Make ${t.name} the default`} onClick={() => makeDefault.mutate(t.id)} />}
                      <IconButton icon={Pencil} label={`Edit ${t.name}`} onClick={() => setEdit(t)} />
                      <IconButton icon={Trash2} label={`Delete ${t.name}`} onClick={async () => { if (await confirm({ title: `Delete ${t.name}?`, message: 'Documents already sent keep their text.', confirmLabel: 'Delete', danger: true })) del.mutate(t.id); }} />
                    </li>
                  ))}
                </ul>
              )}
            {edit && <TemplateForm template={edit} starter={d.starter} fields={d.fields} onClose={() => setEdit(null)} />}
          </>
        )}
      </QueryState>
    </Modal>
  );
}

function SendForm({ partner, templates, onClose }) {
  const toast = useToast();
  const [templateId, setTemplateId] = useState('');
  const [f, setF] = useState({ title: '', body: '' });
  const fill = useApiMutation((id) => api.post(`/api/admin/partners/${partner.id}/documents/preview`, { templateId: id }), { onSuccess: (d) => setF(d) });
  // Opens with the default template already filled in for this partner.
  const first = templates.find((t) => t.isDefault)?.id;
  useEffect(() => { if (first) { setTemplateId(first); fill.mutate(first); } }, [first]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = useApiMutation((body) => api.post(`/api/admin/partners/${partner.id}/documents`, body), {
    invalidate: [['admin', 'partners']], onSuccess: (d) => { toast[d.emailSent ? 'success' : 'info'](sentMessage(d, partner.name)); onClose(); },
  });
  return (
    <Modal open onClose={onClose} title={`Send a document to ${partner.name}`} size="lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={send.isPending} disabled={!f.title.trim() || !f.body.trim()} onClick={() => send.mutate({ title: f.title.trim(), body: f.body, templateId: templateId || null })}>Send to sign</Button></>}>
      <div className="space-y-4">
        <Field label="Template" hint="Filled in with this partner's name, link and terms. You can change the text below before you send it.">
          <Select aria-label="Template" value={templateId} onChange={(e) => { setTemplateId(e.target.value); if (e.target.value) fill.mutate(e.target.value); }}>
            <option value="">No template: write the text yourself</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
        <Field label="Title"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={160} /></Field>
        <Field label="Text" hint="The partner signs exactly this text. It cannot be changed after it is sent."><Textarea rows={14} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} maxLength={60000} /></Field>
      </div>
    </Modal>
  );
}

/** Admin → Partners → Documents of one partner: send, read, print, cancel. */
export function Documents({ partner, onClose }) {
  const key = ['admin', 'partners', partner.id, 'documents'];
  const q = useQuery({ queryKey: key, queryFn: () => api.get(`/api/admin/partners/${partner.id}/documents`) });
  const t = useTemplates();
  const confirm = useConfirm();
  const [open, setOpen] = useState(null);
  const [sending, setSending] = useState(false);
  const cancel = useApiMutation((id) => api.post(`/api/admin/partners/${partner.id}/documents/${id}/void`), { success: 'Document cancelled', invalidate: [['admin', 'partners']] });
  return (
    <Modal open onClose={onClose} title={`${partner.name}: documents`} size="lg" footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button icon={Plus} onClick={() => setSending(true)}>Send a document</Button></>}>
      <QueryState query={q}>
        {(d) => (d.documents.length === 0
          ? <EmptyState icon={FileSignature} title="No documents yet" art={false}>Send an agreement. The partner reads it on the partner page and signs it by typing their name.</EmptyState>
          : (
            <ul className="divide-y divide-line rounded-lg border border-line">
              {d.documents.map((x) => (
                <li key={x.id} className="px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>
                      <span className="block truncate text-sm font-medium hover:underline">{x.title}</span>
                      <span className="block text-xs text-muted">Sent {date(x.sentAt)}{x.status === 'signed' ? ` · ${signedLine(x)}` : ''}</span>
                    </button>
                    <Badge color={DOC_STATUS[x.status].color}>{DOC_STATUS[x.status].label}</Badge>
                    <IconButton icon={Printer} label={`Print ${x.title}`} onClick={() => printDocument(x)} />
                    {x.status === 'sent' && <IconButton icon={Ban} label={`Cancel ${x.title}`} onClick={async () => { if (await confirm({ title: `Cancel ${x.title}?`, message: 'The partner can no longer open or sign it. You can send a new one.', confirmLabel: 'Cancel document', danger: true })) cancel.mutate(x.id); }} />}
                  </div>
                  {open === x.id && (
                    <div className="mt-3 space-y-3">
                      <DocumentText doc={x} />
                      {x.status === 'signed' && (
                        <dl className="grid gap-x-4 gap-y-1 text-xs text-fg-2 sm:grid-cols-[auto_1fr]">
                          <dt className="font-medium text-fg">Typed name</dt><dd>{x.signerName}</dd>
                          <dt className="font-medium text-fg">Account</dt><dd>{x.signerEmail}</dd>
                          <dt className="font-medium text-fg">Signed</dt><dd>{dateTime(x.signedAt)}</dd>
                          <dt className="font-medium text-fg">Internet address</dt><dd>{x.signerIp || 'Not recorded'}</dd>
                          <dt className="font-medium text-fg">Browser</dt><dd className="break-all">{x.signerAgent || 'Not recorded'}</dd>
                          <dt className="font-medium text-fg">Text</dt><dd>{x.intact ? 'Unchanged since it was signed' : 'Does not match the signed text'}</dd>
                        </dl>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ))}
      </QueryState>
      {sending && <SendForm partner={partner} templates={t.data?.templates || []} onClose={() => setSending(false)} />}
    </Modal>
  );
}
