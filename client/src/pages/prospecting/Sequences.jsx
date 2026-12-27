import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Plus, ListOrdered, Phone, Mail, ClipboardCheck, MessageSquare, Play } from 'lucide-react';
import { api } from '../../lib/api.js';
import { errorToast } from '../../lib/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Loading, LocalClock, PageHeader, Select, Tabs, cx } from '../../components/ui.jsx';
import { PhoneLink, ResourceLinks, StageBadge, equipmentLabel, useSequences } from '../../components/carriers/shared.jsx';
import CallButton from '../../components/calling/CallButton.jsx';
import LogCallModal from '../../components/carriers/LogCallModal.jsx';
import { tzOf, windowFor } from '../../components/calling/callWindow.js';
import { STEP_LABEL, focusWorkItem, useWorkQueue } from '../../components/work/workQueue.js';

const ICON = { call: Phone, email: Mail, text: MessageSquare, task: ClipboardCheck };

/** Skip, Log and Dial for one due step, right in the row. */
function Outreach({ item, queue, onLog }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const c = item.carrier;
  const step = item.step;
  const act = async (action) => {
    if (busy) return;
    setBusy(action);
    try {
      await api.post(`/api/sequences/enrollments/${item.enrollmentId}/${action}`, { stepIndex: step.index });
      toast.success(`${c.companyName}: step ${step.number} ${action === 'skip-step' ? 'skipped' : 'done'}`);
      queue.refresh();
    } catch (err) {
      errorToast(toast, err);
      if (err?.status === 409) queue.refresh();
    } finally { setBusy(null); }
  };
  const Icon = ICON[step.type] || ClipboardCheck;
  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs text-fg-2"><Icon className="size-3.5 text-muted" aria-hidden />Day {step.day} · {STEP_LABEL[step.type] || step.type}</span>
      <Button size="sm" variant="secondary" loading={busy === 'skip-step'} disabled={!!busy} onClick={() => act('skip-step')}>Skip</Button>
      {step.type === 'call' ? (
        <>
          <Button size="sm" variant="secondary" disabled={!!busy} onClick={() => onLog(c)}>Log</Button>
          {c.doNotCall ? <span className="text-xs text-c-red">Do not call</span>
            : c.phone ? <CallButton variant="button" size="sm" label="Dial" phone={c.phone} carrierId={c.id} onLogged={queue.refresh} />
              : <span className="text-xs text-muted">No phone</span>}
        </>
      ) : step.type === 'email' ? (
        <Button size="sm" to={`/app/dialer?sequenceId=${item.sequence.id}`}>Open</Button>
      ) : (
        <Button size="sm" loading={busy === 'complete-step'} disabled={!!busy} onClick={() => act('complete-step')}>Done</Button>
      )}
    </div>
  );
}

/** Everyone due today in the running sequence, in dial order, with the work buttons in each row. */
function Running({ queue }) {
  const [logFor, setLogFor] = useState(null);
  if (queue.isLoading) return <Loading />;
  if (queue.isError) return <ErrorState error={queue.error} onRetry={queue.refetch} />;
  if (!queue.sequenceId) {
    return (
      <Card><EmptyState icon={ListOrdered} title="No sequence is running" action={<Button variant="secondary" to="/app/carriers">Open the carrier list</Button>}>
        Enroll carriers in a sequence from the carrier list. Their due steps show here, in the order to work them.
      </EmptyState></Card>
    );
  }
  const th = 'whitespace-nowrap px-3 py-2.5 text-left text-xs font-medium text-muted';
  return (
    <Card bodyClass="p-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
        <Select aria-label="Sequence" value={queue.sequenceId} onChange={(e) => queue.setSequence(e.target.value)} className="w-60">
          {queue.running.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.enrollments.active})</option>)}
        </Select>
        <span className="text-[13px] text-fg-2">{queue.dueToday} due today{queue.upcoming ? ` · ${queue.upcoming} scheduled later` : ''}</span>
        <Button className="ml-auto" icon={Play} disabled={!queue.items.length} to={queue.items.length ? `/app/dialer?sequenceId=${queue.sequenceId}` : undefined}>Start due today ({queue.items.length})</Button>
      </div>
      {!queue.items.length ? (
        <EmptyState icon={ListOrdered} title="Nothing due today in this sequence">The next steps are scheduled for later. Emails send on their own from your connected mailbox.</EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className={cx(th, 'w-10 text-right')}>#</th><th className={th}>Carrier</th><th className={th}>Contact</th><th className={th}>Truck type</th>
                <th className={th}>Time zone</th><th className={th}>Outreach</th><th className={th}>Stage</th><th className={th}>Resources</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {queue.items.map((item, i) => {
                const c = item.carrier;
                const win = windowFor(c);
                const active = queue.focus?.enrollmentId === item.enrollmentId;
                return (
                  <tr key={item.enrollmentId} onClick={() => focusWorkItem(item.enrollmentId)} className={cx('cursor-pointer transition-ui', active ? 'bg-surface-2/70' : 'hover:bg-surface-2/40')}>
                    <td className="px-3 py-3 text-right font-mono text-xs text-muted tabular">{i + 1}</td>
                    <td className="min-w-60 px-3 py-3">
                      <Link to={`/app/carriers/${c.id}`} onClick={(e) => e.stopPropagation()} className="font-medium hover:underline">{c.companyName}</Link>
                      <div className="mt-0.5 whitespace-nowrap text-xs text-muted tabular">{[[c.city, c.state].filter(Boolean).join(', '), c.mcNumber && `MC ${c.mcNumber}`, c.dotNumber && `DOT ${c.dotNumber}`].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      {c.doNotCall ? <span className="whitespace-nowrap text-xs text-c-red">Do not call</span> : <PhoneLink phone={c.phone} carrierId={c.id} className="whitespace-nowrap" />}
                      {c.email && <a href={`mailto:${c.email}`} className="mt-0.5 block max-w-52 truncate text-xs text-muted hover:text-fg">{c.email}</a>}
                    </td>
                    <td className="px-3 py-3 text-[13px]">{equipmentLabel(c.equipment)}</td>
                    <td className="px-3 py-3">
                      <LocalClock timezone={tzOf(c)} />
                      <div className={cx('text-xs', win.callable ? 'text-muted' : 'text-c-amber')}>{win.text}</div>
                    </td>
                    <td className="px-3 py-3"><Outreach item={item} queue={queue} onLog={setLogFor} /></td>
                    <td className="px-3 py-3"><StageBadge stage={c.stage} /></td>
                    <td className="px-3 py-3"><ResourceLinks carrier={c} compact className="max-w-64" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {logFor && <LogCallModal open onClose={() => setLogFor(null)} carrier={logFor} onLogged={queue.refresh} />}
    </Card>
  );
}

function AllSequences({ q, can }) {
  if (q.isLoading) return <Loading />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;
  if (!q.data.items.length) {
    return (
      <Card><EmptyState icon={ListOrdered} title="No sequences yet" action={can('automation.use') && <Button icon={Plus} to="/app/sequences/new">Create your first sequence</Button>}>
        A classic cadence: Day 1 call, Day 2 email, Day 4 call, Day 7 final follow-up.
      </EmptyState></Card>
    );
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {q.data.items.map((s) => (
        <div key={s.id} className="flex flex-col rounded-xl border border-line bg-surface p-4 transition-ui hover:border-line-strong">
          <div className="flex items-start justify-between gap-2">
            <Link to={`/app/sequences/${s.id}`} className="font-medium hover:underline">{s.name}</Link>
            <Badge color={s.active ? 'green' : 'gray'}>{s.active ? 'Active' : 'Paused'}</Badge>
          </div>
          {s.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{s.description}</p>}
          <ol className="mt-3 flex flex-wrap gap-1.5">
            {s.steps.map((st, i) => {
              const Icon = ICON[st.type] || ClipboardCheck;
              return <li key={i} className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-0.5 text-xs" title={st.type}><Icon className="size-3" />Day {st.dayOffset + 1}</li>;
            })}
          </ol>
          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <p className="text-xs text-muted tabular">
              {s.enrollments.active || 0} active · {s.enrollments.paused || 0} paused · {s.enrollments.completed || 0} completed
            </p>
            <Button size="sm" icon={Play} to={s.enrollments.active ? `/app/dialer?sequenceId=${s.id}` : undefined} disabled={!s.enrollments.active} title={s.enrollments.active ? undefined : 'Enroll carriers first'}>Start</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Sequences() {
  const { can } = useAuth();
  const q = useSequences();
  const queue = useWorkQueue();
  const [params, setParams] = useSearchParams();
  // With work due, the page opens on it; otherwise on the list of sequences.
  const tab = params.get('tab') || (queue.isLoading || queue.sequenceId ? 'running' : 'all');
  return (
    <div>
      <PageHeader title="Sequences" subtitle="Multi-day cadences of calls, emails, texts and tasks. Work today's steps here or press Start for the power dialer; emails also send on their own from your connected mailbox."
        actions={can('automation.use') && <Button icon={Plus} to="/app/sequences/new">New sequence</Button>} />
      <Tabs className="mb-4" value={tab} onChange={(t) => setParams({ tab: t }, { replace: true })}
        tabs={[{ value: 'running', label: 'Running', count: queue.sequenceId ? queue.items.length : undefined }, { value: 'all', label: 'All sequences', count: q.data?.items?.length }]} />
      {tab === 'running' ? <Running queue={queue} /> : <AllSequences q={q} can={can} />}
    </div>
  );
}
