import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2, ArrowUp, ArrowDown, Phone, Mail, ClipboardCheck, Save, MessageSquare, Play, UserPlus, X, Sparkles, Check } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { dateTime, label } from '../../lib/format.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Badge, Button, Card, Checkbox, EmptyState, ErrorState, Field, IconButton, Input, Loading, PageHeader, Pagination, Select, Tabs, Textarea, cx } from '../../components/ui.jsx';
import { Modal, useConfirm } from '../../components/Modal.jsx';
import { useToast } from '../../components/Toast.jsx';
import CarrierPicker from '../../components/followups/CarrierPicker.jsx';
import { SEQUENCE_STARTERS, starterSteps, starterSummary } from './sequenceStarters.js';

const DEFAULT_STEPS = [
  { dayOffset: 0, type: 'call', instructions: 'Intro call — confirm equipment, lanes and whether they need a dispatcher.' },
  { dayOffset: 0, type: 'email', subject: 'Dispatch services for {{company}}', body: 'Hi {{first_name}},\n\nI just tried you by phone. I help owner-operators keep trucks loaded with good-paying freight.\n\nWould a 10-minute call this week work?\n' },
  { dayOffset: 1, type: 'text', body: 'Hi {{first_name}}, {{sender_name}} here. I dispatch for small fleets like {{company}}. Open to a quick call this week?' },
  { dayOffset: 3, type: 'call', instructions: 'Second call — reference the email, handle objections.' },
  { dayOffset: 6, type: 'task', instructions: 'Final follow-up — text or call, then archive if no reply.' },
];
const BLANK_STEPS = [{ dayOffset: 0, type: 'call', instructions: '', subject: '', body: '', templateId: '', aiMode: 'off', aiBrief: '' }];
const ICON = { call: Phone, email: Mail, text: MessageSquare, task: ClipboardCheck };
const STEP_TONE = { call: 'bg-c-green-soft text-c-green', email: 'bg-c-blue-soft text-c-blue', text: 'bg-c-purple-soft text-c-purple', task: 'bg-c-amber-soft text-c-amber' };
// Settings that re-time the upcoming steps of carriers already in the sequence (PUT /api/sequences/:id).
const TIMING = ['respectBusinessHours', 'windowStartHour', 'windowEndHour', 'skipWeekends'];

// Who writes an email step (SequenceStep.aiMode). The template, subject and body stay as the fallback for AI steps.
const WRITTEN_BY = [
  { value: 'off', label: 'Template' },
  { value: 'auto', label: 'AI writes and sends' },
  { value: 'review', label: 'AI writes, I approve' },
];
const BRIEF_MAX = 1000;
const isAi = (s) => s.type === 'email' && (s.aiMode === 'auto' || s.aiMode === 'review');

/** Step fields as the editor holds them; `id` is kept so carriers mid-sequence stay on the same step after an edit. */
const editable = ({ id, dayOffset, type, templateId, subject, body, instructions, aiMode, aiBrief }) => ({
  ...(id ? { id } : {}), dayOffset: Number(dayOffset), type, templateId: templateId || '', subject: subject || '', body: body || '', instructions: instructions || '',
  aiMode: aiMode === 'auto' || aiMode === 'review' ? aiMode : 'off', aiBrief: aiBrief || '',
});

/** "Sequence saved" plus what happened to carriers already in it (PUT returns remapped { moved, completed, retimed }). */
function savedMessage(d) {
  const r = d?.remapped;
  const parts = [
    r?.moved && `${r.moved} moved with their step`,
    r?.completed && `${r.completed} finished (their remaining steps were removed)`,
    r?.retimed && `${r.retimed} re-timed`,
  ].filter(Boolean);
  return parts.length ? `Sequence saved. Carriers in it: ${parts.join(', ')}.` : 'Sequence saved';
}

export default function SequenceEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const confirm = useConfirm();
  const { can } = useAuth();
  const canEdit = can('automation.use');
  const [tab, setTab] = useState('steps');
  const q = useQuery({ queryKey: ['sequences', id], queryFn: () => api.get(`/api/sequences/${id}`), enabled: !isNew });
  const templates = useQuery({ queryKey: ['email', 'templates'], queryFn: () => api.get('/api/email/templates'), retry: false });
  const [form, setForm] = useState(null);
  // New sequence: the starter on screen ('blank', a starter key, or null for the default steps) and what it filled in.
  const [starter, setStarter] = useState(null);
  const [filled, setFilled] = useState(null);

  useEffect(() => {
    if (isNew) setForm({ name: '', description: '', active: true, respectBusinessHours: true, windowStartHour: 9, windowEndHour: 17, skipWeekends: true, maxEmailsPerDay: 50, steps: DEFAULT_STEPS });
    else if (q.data) {
      const s = q.data.sequence;
      setForm({ ...s, description: s.description || '', steps: s.steps.map(editable) });
    }
  }, [isNew, q.data]);

  const save = useApiMutation((body) => (isNew ? api.post('/api/sequences', body) : api.put(`/api/sequences/${id}`, body)), {
    success: savedMessage,
    invalidate: [['sequences'], ['queue']],
    onSuccess: (d) => { if (isNew) navigate(`/app/sequences/${d.sequence.id}`, { replace: true }); },
  });
  const del = useApiMutation(() => api.del(`/api/sequences/${id}`), { success: 'Sequence deleted', invalidate: [['sequences']], onSuccess: () => navigate('/app/sequences') });

  if (!isNew && q.isLoading) return <Loading />;
  if (!isNew && q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;
  if (!form) return <Loading />;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setStep = (i, patch) => setForm((f) => ({ ...f, steps: f.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const moveStep = (i, d) => setForm((f) => {
    const steps = [...f.steps];
    const j = i + d;
    if (j < 0 || j >= steps.length) return f;
    [steps[i], steps[j]] = [steps[j], steps[i]];
    // Keep days non-decreasing after reorder.
    const days = steps.map((s) => s.dayOffset).sort((a, b) => a - b);
    return { ...f, steps: steps.map((s, k) => ({ ...s, dayOffset: days[k] })) };
  });
  const addStep = () => setForm((f) => ({ ...f, steps: [...f.steps, { dayOffset: (f.steps.at(-1)?.dayOffset ?? -1) + 1, type: 'call', instructions: '', subject: '', body: '', templateId: '', aiMode: 'off', aiBrief: '' }] }));

  const submit = async (e) => {
    e.preventDefault();
    const steps = form.steps.map((s) => ({
      ...s, dayOffset: Number(s.dayOffset), templateId: s.type === 'email' ? s.templateId || null : null,
      aiMode: s.type === 'email' ? s.aiMode || 'off' : 'off', aiBrief: s.type === 'email' ? s.aiBrief || '' : '',
    }));
    // Carriers already in the sequence keep their place; say so before changing the steps or send hours under them.
    const mid = isNew ? 0 : q.data?.midSequence || 0;
    const stepsChanged = !isNew && JSON.stringify(form.steps.map(editable)) !== JSON.stringify(q.data.sequence.steps.map(editable));
    const timingChanged = !isNew && TIMING.some((k) => String(form[k]) !== String(q.data.sequence[k]));
    if (mid > 0 && (stepsChanged || timingChanged) && !(await confirm({
      title: stepsChanged ? 'Change the steps of a running sequence?' : 'Change the timing of a running sequence?',
      message: `${mid.toLocaleString('en-US')} ${mid === 1 ? 'carrier is' : 'carriers are'} mid-sequence. ${stepsChanged
        ? 'Each stays on the step it is on; a removed step moves it to the next one, and new days and hours apply to its upcoming steps.'
        : 'The new hours and weekend setting apply to their upcoming steps.'}`,
      confirmLabel: 'Save changes',
    }))) return;
    save.mutate({
      name: form.name, description: form.description, active: form.active, respectBusinessHours: form.respectBusinessHours,
      windowStartHour: Number(form.windowStartHour), windowEndHour: Number(form.windowEndHour), skipWeekends: form.skipWeekends, maxEmailsPerDay: Number(form.maxEmailsPerDay), steps,
    });
  };

  const tmplItems = templates.data?.items || [];

  // A starter replaces the name, description and steps. Steps the user changed since the last fill are asked about first.
  const fillFrom = async (key) => {
    if (key === starter) return;
    const st = SEQUENCE_STARTERS.find((x) => x.key === key);
    const before = filled || { name: '', description: '', steps: JSON.stringify(DEFAULT_STEPS) };
    if (JSON.stringify(form.steps) !== before.steps && !(await confirm({
      title: 'Replace the steps?', message: 'The steps you changed are replaced by this starter. Settings such as send hours stay.', confirmLabel: 'Replace steps',
    }))) return;
    const steps = st ? starterSteps(st) : BLANK_STEPS.map((s) => ({ ...s }));
    const next = { name: st?.name || '', description: st?.description || '', steps };
    setForm((f) => ({
      ...f, steps,
      // A name or description the user typed stays.
      name: f.name.trim() && f.name !== before.name ? f.name : next.name,
      description: f.description.trim() && f.description !== before.description ? f.description : next.description,
    }));
    setFilled({ ...next, steps: JSON.stringify(steps) });
    setStarter(key);
  };

  return (
    <div>
      <PageHeader breadcrumb={<Link to="/app/sequences" className="hover:underline">Sequences</Link>} title={isNew ? 'New sequence' : form.name || 'Sequence'}
        actions={!isNew && <>
          {canEdit && <Button variant="secondary" icon={Trash2} onClick={async () => { if (await confirm({ title: 'Delete sequence?', message: 'All enrollments in this sequence are removed. Logged calls and sent emails stay.', danger: true })) del.mutate(); }}>Delete</Button>}
          <Button icon={Play} to={q.data.enrollments.active ? `/app/dialer?sequenceId=${id}` : undefined} disabled={!q.data.enrollments.active} title={q.data.enrollments.active ? undefined : 'Enroll carriers first'}>Start</Button>
        </>} />
      {!isNew && (
        <Tabs className="mb-4" value={tab} onChange={setTab} tabs={[
          { value: 'steps', label: 'Steps & settings' },
          { value: 'enrollments', label: 'Enrollments', count: Object.values(q.data.enrollments).reduce((a, b) => a + b, 0) },
        ]} />
      )}
      {tab === 'enrollments' && !isNew ? <Enrollments id={id} stats={q.data} /> : (
        <form onSubmit={submit} className="space-y-5">
          {isNew && canEdit && <StarterPicker value={starter} onPick={fillFrom} />}
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Card title="Settings" className="xl:sticky xl:top-4">
            <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" required><Input value={form.name} onChange={(e) => set('name', e.target.value)} required maxLength={120} /></Field>
              <Field label="Max emails per day"><Input type="number" min="1" max="2000" value={form.maxEmailsPerDay} onChange={(e) => set('maxEmailsPerDay', e.target.value)} /></Field>
              <Field label="Description" className="sm:col-span-2"><Textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
              <div className="flex flex-col divide-y divide-line rounded-lg border border-line sm:col-span-2 [&>label]:px-3 [&>label]:py-2.5">
                <Checkbox label="Active (new enrollments allowed, steps run)" checked={form.active} onChange={(e) => set('active', e.target.checked)} />
                <Checkbox label="Respect business hours in the carrier's time zone" checked={form.respectBusinessHours} onChange={(e) => set('respectBusinessHours', e.target.checked)} />
                <Checkbox label="Skip weekends" checked={form.skipWeekends} onChange={(e) => set('skipWeekends', e.target.checked)} />
              </div>
              {form.respectBusinessHours && (
                <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                  <Field label="Window start (local hour)"><Input type="number" min="0" max="23" value={form.windowStartHour} onChange={(e) => set('windowStartHour', e.target.value)} /></Field>
                  <Field label="Window end (local hour)"><Input type="number" min="1" max="24" value={form.windowEndHour} onChange={(e) => set('windowEndHour', e.target.value)} /></Field>
                </div>
              )}
            </fieldset>
          </Card>

          <Card title="Steps" actions={canEdit && <Button size="sm" variant="secondary" icon={Plus} onClick={addStep}>Add step</Button>}>
            <ol className="space-y-3">
              {form.steps.map((s, i) => {
                const Icon = ICON[s.type];
                return (
                  <li key={i} className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                    <fieldset disabled={!canEdit} className="space-y-3">
                      <div className="flex flex-wrap items-end gap-2">
                        <span className={cx('mb-1 inline-flex h-8 items-center gap-1.5 rounded-full pl-2 pr-2.5 text-xs font-medium tabular', STEP_TONE[s.type])}><Icon className="size-3.5" aria-hidden />{i + 1}</span>
                        <Field label="Day"><Input type="number" min="1" max="366" value={Number(s.dayOffset) + 1} onChange={(e) => setStep(i, { dayOffset: Math.max(0, Number(e.target.value) - 1) })} className="w-20" /></Field>
                        <Field label="Type">
                          <Select value={s.type} onChange={(e) => setStep(i, { type: e.target.value })} className="w-32">
                            <option value="call">Call</option><option value="email">Email</option><option value="text">Text</option><option value="task">Task</option>
                          </Select>
                        </Field>
                        <div className="ml-auto flex">
                          <IconButton icon={ArrowUp} label="Move step up" onClick={() => moveStep(i, -1)} disabled={i === 0} />
                          <IconButton icon={ArrowDown} label="Move step down" onClick={() => moveStep(i, 1)} disabled={i === form.steps.length - 1} />
                          <IconButton icon={Trash2} label="Remove step" onClick={() => setForm((f) => ({ ...f, steps: f.steps.filter((_, j) => j !== i) }))} disabled={form.steps.length === 1} />
                        </div>
                      </div>
                      {s.type === 'email' ? (
                        <EmailStepFields step={s} onChange={(patch) => setStep(i, patch)} templates={tmplItems} templatesError={templates.isError}
                          sequenceId={isNew ? null : id} />
                      ) : s.type === 'text' ? (
                        <Field label="Text message" hint="You send it yourself from Google Voice or your phone. {{first_name}}, {{company}} and {{sender_name}} are filled in.">
                          <Textarea rows={3} value={s.body} maxLength={1000} onChange={(e) => setStep(i, { body: e.target.value })} />
                        </Field>
                      ) : (
                        <Field label={s.type === 'call' ? 'Call notes / script reminder' : 'Task instructions'}><Input value={s.instructions} onChange={(e) => setStep(i, { instructions: e.target.value })} /></Field>
                      )}
                    </fieldset>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs text-muted">Call, text and task steps appear in Prospecting and the power dialer on their day. Calls and texts are always started by you. Email steps send only when a mailbox is connected, the carrier has an email, and isn't marked do-not-email or unsubscribed.{form.steps.some(isAi) ? ' AI-written steps use your AI allowance. When AI is unavailable the fallback template is sent, or the email waits for you in Email, Needs approval.' : ''}</p>
          </Card>
          </div>
          {canEdit && (
            <div className="sticky bottom-20 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-strong bg-surface px-4 py-3 shadow-float">
              <p className="text-[13px] text-fg-2">{form.steps.length} {form.steps.length === 1 ? 'step' : 'steps'} over {Math.max(...form.steps.map((x) => Number(x.dayOffset) || 0)) + 1} {Math.max(...form.steps.map((x) => Number(x.dayOffset) || 0)) === 0 ? 'day' : 'days'}. Nothing is sent until you enroll carriers.</p>
              <Button type="submit" icon={Save} loading={save.isPending}>{isNew ? 'Create sequence' : 'Save changes'}</Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

/** Starter cards for a new sequence: one click fills in the name, description and steps. */
function StarterPicker({ value, onPick }) {
  const card = (on) => cx('relative flex flex-col rounded-xl border p-4 text-left transition-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
    on ? 'border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/35 dark:bg-brand-900/20' : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2');
  const tick = (on) => (
    <span className={cx('absolute right-3 top-3 grid size-4 place-content-center rounded-full border', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line-strong')}>
      {on && <Check className="size-3" strokeWidth={3} aria-hidden />}
    </span>
  );
  return (
    <Card title="Start from a starter">
      <p className="-mt-1 mb-3 text-[13px] text-fg-2">Pick one to fill in the steps, the days and the wording. Change anything after. Nothing is sent until you enroll carriers.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SEQUENCE_STARTERS.map((st) => {
          const on = value === st.key;
          return (
            <button key={st.key} type="button" aria-pressed={on} onClick={() => onPick(st.key)} className={card(on)}>
              {tick(on)}
              <span className="block pr-6 text-sm font-semibold">{st.title}</span>
              <span className="mt-1 block text-xs text-fg-2">{st.why}</span>
              <span className="mt-3 flex flex-wrap gap-1" aria-hidden>
                {st.steps.map((x, i) => { const I = ICON[x.type]; return <span key={i} className={cx('grid size-6 place-content-center rounded-md', STEP_TONE[x.type])}><I className="size-3" /></span>; })}
              </span>
              <span className="mt-2 block text-[11.5px] text-muted">{starterSummary(st)}</span>
              <span className="block text-[11.5px] text-muted">{st.pairsWith}</span>
            </button>
          );
        })}
        <button type="button" aria-pressed={value === 'blank'} onClick={() => onPick('blank')} className={cx(card(value === 'blank'), value !== 'blank' && 'border-dashed')}>
          {tick(value === 'blank')}
          <span className="grid size-8 place-content-center rounded-lg bg-surface-2 text-muted"><Plus className="size-4" aria-hidden /></span>
          <span className="mt-2 block pr-6 text-sm font-semibold">Start blank</span>
          <span className="mt-1 block text-xs text-fg-2">One empty call step. Add your own steps and wording.</span>
        </button>
      </div>
    </Card>
  );
}

function Enrollments({ id, stats }) {
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ['sequences', id, 'enrollments', status, page], queryFn: () => api.get(`/api/sequences/${id}/enrollments`, { status, page, pageSize: 25 }) });
  // stepIndex = the step on screen, so a stale click gets 409 instead of completing the next step.
  const act = useApiMutation(({ eid, action, stepIndex }) => api.post(`/api/sequences/enrollments/${eid}/${action}`, stepIndex != null ? { stepIndex } : undefined), { success: 'Updated', invalidate: [['sequences'], ['queue']] });
  const [enrolling, setEnrolling] = useState(false);
  const color = { active: 'green', paused: 'amber', completed: 'brand', stopped: 'gray' };
  return (
    <Card bodyClass="p-0" title={<div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      {Object.keys(stats.emails).length > 0 && <span>Emails: {Object.entries(stats.emails).map(([k, v]) => `${v} ${k === 'review' ? 'waiting for approval' : k}`).join(' · ')}</span>}
    </div>} actions={<div className="flex flex-wrap items-center gap-2">
      {stats.sequence?.active && <Button size="sm" variant="secondary" icon={UserPlus} onClick={() => setEnrolling(true)}>Enroll carriers</Button>}
      <Select aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-36">
        {['active', 'paused', 'completed', 'stopped'].map((s) => <option key={s} value={s}>{label(s)} ({stats.enrollments[s] || 0})</option>)}
      </Select>
    </div>}>
      {q.isLoading ? <Loading /> : q.isError ? <ErrorState error={q.error} /> : !q.data.items.length ? <EmptyState title={`No ${status} enrollments`}>Enroll carriers here, from the carrier list (bulk action) or from a carrier's page.</EmptyState> : (
        <ul className="divide-y divide-line">
          {q.data.items.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <Link to={`/app/carriers/${e.carrier.id}`} className="min-w-40 flex-1 font-medium hover:underline">{e.carrier.companyName}</Link>
              <Badge color={color[e.status]}>{label(e.status)}</Badge>
              <span className="text-muted">{e.step ? `Step ${e.step.order}: ${label(e.step.type)} · ${dateTime(e.nextStepAt)}` : e.stopReason ? label(e.stopReason) : 'Finished'}</span>
              {e.status === 'active' && <>
                {e.step?.type !== 'email' && <Button size="sm" variant="secondary" onClick={() => act.mutate({ eid: e.id, action: 'complete-step', stepIndex: e.currentStep })}>Step done</Button>}
                <Button size="sm" variant="ghost" onClick={() => act.mutate({ eid: e.id, action: 'pause' })}>Pause</Button>
              </>}
              {e.status === 'paused' && <Button size="sm" variant="secondary" onClick={() => act.mutate({ eid: e.id, action: 'resume' })}>Resume</Button>}
              {['active', 'paused'].includes(e.status) && <Button size="sm" variant="ghost" onClick={() => act.mutate({ eid: e.id, action: 'stop' })}>Stop</Button>}
            </li>
          ))}
        </ul>
      )}
      {q.data && <div className="px-3"><Pagination page={q.data.page} pages={q.data.pages} total={q.data.total} onPage={setPage} /></div>}
      <EnrollCarriersModal open={enrolling} sequenceId={id} onClose={() => setEnrolling(false)} />
    </Card>
  );
}

/** An email step: who writes it (template or AI), the AI brief and preview, and the template (the fallback for AI steps). */
function EmailStepFields({ step: s, onChange, templates, templatesError, sequenceId }) {
  const [previewing, setPreviewing] = useState(false);
  const ai = isAi(s);
  const savedStep = !!(sequenceId && s.id);
  return (
    <div className="space-y-2">
      <Field label="Written by" hint={ai ? 'The AI writes each email from your brief and the carrier record: company, contact, MC/DOT, location, equipment and fleet size. It never makes up rates, loads or numbers.' : undefined}>
        <Select value={s.aiMode || 'off'} onChange={(e) => onChange({ aiMode: e.target.value })} className="sm:w-64">
          {WRITTEN_BY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Field>
      {ai && (
        <div className="space-y-2 rounded-md border border-line bg-surface-2/50 p-3">
          <Field label="What should this email say" required hint={`Goal, offer and tone. ${(s.aiBrief || '').length.toLocaleString('en-US')} / ${BRIEF_MAX.toLocaleString('en-US')}`}>
            <Textarea rows={3} maxLength={BRIEF_MAX} value={s.aiBrief || ''} onChange={(e) => onChange({ aiBrief: e.target.value })}
              placeholder="Introduce my dispatch service for small dry van fleets: I find loads, negotiate with brokers and handle paperwork. Friendly and short, ask for a 10 minute call." />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" icon={Sparkles} disabled={!savedStep || !(s.aiBrief || '').trim()} onClick={() => setPreviewing(true)}>Preview for a carrier</Button>
            <span className="text-xs text-muted">
              {!savedStep ? 'Save the sequence to preview this step.' : s.aiMode === 'review' ? 'Each email waits in Email, Needs approval, until you approve it.' : 'Each email is sent once written, within the send window and your mailbox limits.'}
            </span>
          </div>
        </div>
      )}
      <Field label={ai ? 'Fallback template' : 'Template'} hint={templatesError ? 'Templates unavailable — write the email below.' : ai ? 'Sent instead when AI is unavailable. Optional: without one, the email waits for your approval with your brief.' : 'Choose a saved template, or write the email below.'}>
        <Select value={s.templateId} onChange={(e) => onChange({ templateId: e.target.value })}>
          <option value="">{ai ? 'No template (write one below, or leave empty)' : 'Write custom email'}</option>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
      </Field>
      {!s.templateId && <>
        <Field label={ai ? 'Fallback subject' : 'Subject'}><Input value={s.subject} onChange={(e) => onChange({ subject: e.target.value })} /></Field>
        <Field label={ai ? 'Fallback body' : 'Body'} hint="Merge fields such as {{company}} and {{first_name}} are filled when the email is sent."><Textarea rows={ai ? 3 : 5} value={s.body} onChange={(e) => onChange({ body: e.target.value })} /></Field>
      </>}
      {previewing && <AiPreviewModal sequenceId={sequenceId} step={s} onClose={() => setPreviewing(false)} />}
    </div>
  );
}

/** Write the step for one carrier without sending anything (one AI request). */
function AiPreviewModal({ sequenceId, step, onClose }) {
  const [carrier, setCarrier] = useState(null);
  const preview = useApiMutation((c) => api.post(`/api/sequences/${sequenceId}/steps/${step.id}/ai-preview`, { carrierId: c.id, aiBrief: step.aiBrief }));
  const out = preview.data;
  return (
    <Modal open onClose={onClose} title="Preview AI email" size="lg"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Close</Button>
        <Button icon={Sparkles} disabled={!carrier} loading={preview.isPending} onClick={() => preview.mutate(carrier)}>{out ? 'Write again' : 'Write preview'}</Button>
      </>}>
      <div className="space-y-3">
        <Field label="Carrier" hint="Nothing is sent. Each preview counts as one AI request.">
          {(fid) => <CarrierPicker id={fid} value={carrier} onChange={(c) => { setCarrier(c); preview.reset(); }} autoFocus />}
        </Field>
        {out && (
          <div className="space-y-2">
            {out.flagged?.length > 0 && (
              <p className="rounded-md border border-c-amber/30 bg-c-amber-soft px-3 py-2 text-[13px] text-c-amber">
                The AI wrote {out.flagged.join(', ')}, which is not in your brief or the carrier record. A real email like this waits for your approval.
              </p>
            )}
            <p className="text-sm"><span className="text-muted">Subject: </span><span className="font-medium">{out.subject}</span></p>
            <pre className="max-h-[45vh] overflow-auto whitespace-pre-wrap break-words rounded-md border border-line bg-surface-2/50 p-3 font-sans text-sm">{out.body}</pre>
          </div>
        )}
      </div>
    </Modal>
  );
}

const ENROLL_PICK_MAX = 50;

/** Pick carriers one by one and enroll them; bulk enrollment stays in the carrier list. */
function EnrollCarriersModal({ open, sequenceId, onClose }) {
  const toast = useToast();
  const [picked, setPicked] = useState([]);
  const close = () => { setPicked([]); onClose(); };
  const enroll = useApiMutation(() => api.post(`/api/sequences/${sequenceId}/enroll`, { carrierIds: picked.map((c) => c.id) }), {
    invalidate: [['sequences'], ['queue'], ['carrier'], ['carriers'], ['pipeline']],
    onSuccess: (d) => {
      const skipped = (d.skipped || 0) + (d.inaccessible || 0);
      toast.success(`Enrolled ${d.enrolled}${skipped ? `, ${skipped} skipped (already enrolled or read-only)` : ''}`,
        d.enrolled ? { action: { label: 'Start dialer', href: `/app/dialer?sequenceId=${sequenceId}` } } : undefined);
      close();
    },
  });
  const add = (c) => { if (c) setPicked((p) => (p.some((x) => x.id === c.id) ? p : [...p, c].slice(0, ENROLL_PICK_MAX))); };
  return (
    <Modal open={open} onClose={close} title="Enroll carriers" size="sm"
      footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button disabled={!picked.length} loading={enroll.isPending} onClick={() => enroll.mutate()}>Enroll {picked.length || ''}</Button></>}>
      <div className="space-y-3">
        <Field label="Find a carrier" hint={`Add up to ${ENROLL_PICK_MAX}. To enroll many at once, select them in the carrier list and choose Enroll in sequence.`}>
          {(fid) => <CarrierPicker key={picked.length} id={fid} value={null} onChange={add} autoFocus />}
        </Field>
        {picked.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Carriers to enroll">
            {picked.map((c) => (
              <li key={c.id} className="inline-flex max-w-full items-center gap-1 rounded-full bg-surface-2 py-0.5 pl-2.5 pr-1 text-xs">
                <span className="truncate">{c.companyName}</span>
                <button type="button" aria-label={`Remove ${c.companyName}`} onClick={() => setPicked((p) => p.filter((x) => x.id !== c.id))} className="rounded-full p-0.5 text-muted hover:bg-surface hover:text-fg"><X className="size-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
