import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, ExternalLink, Phone, PhoneOff, ScrollText, SkipForward } from 'lucide-react';
import { api } from '../../lib/api.js';
import { errorToast } from '../../lib/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../Toast.jsx';
import { Modal } from '../Modal.jsx';
import { Button, Loading, LocalClock, Markdown, Select, Textarea, cx } from '../ui.jsx';
import { equipmentLabel } from '../carriers/shared.jsx';
import { useDialer, ATTEMPT_LABEL } from '../calling/useDialer.js';
import { secondsSince } from '../calling/CallTimer.jsx';
import { tzOf, windowFor } from '../calling/callWindow.js';
import { CALL_OUTCOMES, ensureDoNotCall, outcomeLabel } from '../calling/outcomes.js';
import { mergeText, scriptValues } from '../templates/merge.js';
import { STEP_LABEL, focusWorkItem, useWorkQueue, workable } from './workQueue.js';

const QUICK = ['no_answer', 'voicemail', 'interested', 'call_back'];
const FINAL = new Set(['completed', 'no_answer', 'busy', 'failed', 'canceled']);
const OPEN_KEY = 'dd:call-panel';

/** The talk track: the user's call script with this carrier's details filled in. Loads only when opened. */
function TalkTrack({ carrier, onClose }) {
  const { user } = useAuth();
  const scripts = useQuery({ queryKey: ['call-scripts'], queryFn: () => api.get('/api/call-scripts'), retry: false });
  const list = scripts.data?.items || [];
  const [id, setId] = useState('');
  const script = list.find((x) => x.id === id) || list.find((x) => x.category === 'cold_call') || list.find((x) => x.category !== 'broker') || list[0];
  return (
    <Modal open onClose={onClose} title={`Talk track: ${carrier.companyName}`} size="lg">
      {scripts.isLoading ? <Loading /> : !script ? (
        <p className="text-sm text-muted">You have no call scripts yet. <Link to="/app/call-scripts" className="font-medium text-fg underline-offset-2 hover:underline" onClick={onClose}>Write one in Call scripts</Link>.</p>
      ) : (
        <div className="space-y-3">
          {list.length > 1 && (
            <Select aria-label="Call script" value={script.id} onChange={(e) => setId(e.target.value)} className="w-64">
              {list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          )}
          <Markdown text={mergeText(script.body, scriptValues({ carrier, contacts: [], user }), { missing: 'bracket' })} className="max-h-[60vh] overflow-y-auto" />
        </div>
      )}
    </Modal>
  );
}

/** Body of the open panel for one due step. Keyed by enrollment, so every carrier starts with a clean form. */
function Work({ item, queue }) {
  const toast = useToast();
  const d = useDialer();
  const c = item.carrier;
  const step = item.step;
  const [outcome, setOutcome] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(null);
  const win = windowFor(c);
  const isCall = step.type === 'call';
  const att = d.attempt;
  const live = !!att && !FINAL.has(att.status) && att.status !== 'dialed';

  /** Move to the carrier after this one, then reload the list (the finished step drops out of it). */
  const advance = () => {
    const rest = queue.items.filter((i) => i.enrollmentId !== item.enrollmentId);
    const at = queue.items.findIndex((i) => i.enrollmentId === item.enrollmentId);
    const nextItem = rest.slice(at).find((i) => i.step?.type === 'call' && workable(i)) || rest.find((i) => i.step?.type === 'call' && workable(i)) || rest[0];
    focusWorkItem(nextItem?.enrollmentId || null);
    queue.refresh();
  };

  const log = async () => {
    if (!outcome || busy) return;
    setBusy('log');
    try {
      const own = att && !att.callId ? att : null;
      const res = await api.post('/api/calls', {
        carrierId: c.id, outcome, notes: note,
        attemptId: own?.id,
        durationSec: own && own.durationSec == null ? Math.round(secondsSince(own.createdAt)) : undefined,
        followUpAt: null, autoFollowUp: true,
      });
      if (outcome === 'do_not_call') {
        try { await ensureDoNotCall(c.id, res); } catch (err) { toast.error(`Call saved, but do-not-call could not be turned on: ${err.message}`); }
      }
      toast.success(`${c.companyName}: ${outcomeLabel(outcome)}${res.followUp ? ', follow-up scheduled' : ''}`);
      d.reset();
      advance();
    } catch (err) { errorToast(toast, err); } finally { setBusy(null); }
  };

  const stepAction = async (action) => {
    if (busy) return;
    setBusy(action);
    try {
      await api.post(`/api/sequences/enrollments/${item.enrollmentId}/${action}`, { stepIndex: step.index });
      toast.success(`${c.companyName}: step ${step.number} ${action === 'skip-step' ? 'skipped' : 'done'}`);
      advance();
    } catch (err) {
      errorToast(toast, err);
      if (err?.status === 409) queue.refresh();
    } finally { setBusy(null); }
  };

  return (
    <div className="space-y-3 px-3.5 pb-3.5 pt-3">
      <div className="min-w-0">
        <Link to={`/app/carriers/${c.id}`} className="block truncate text-sm font-medium hover:underline">{c.companyName}</Link>
        <p className="mt-0.5 truncate text-xs text-muted">
          {[item.sequence?.name, `Step ${step.number} of ${item.sequence?.stepCount}`, `${STEP_LABEL[step.type] || step.type} · day ${step.day}`].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {c.equipment && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-fg-2">{equipmentLabel(c.equipment)}</span>}
          {[c.city, c.state].filter(Boolean).length > 0 && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-fg-2">{[c.city, c.state].filter(Boolean).join(', ')}</span>}
          <LocalClock timezone={tzOf(c)} />
          <span className={win.callable ? 'text-fg-2' : 'text-c-amber'}>{win.text}</span>
        </div>
        {step.instructions && <p className="mt-2 text-xs text-fg-2">{step.instructions}</p>}
      </div>

      {isCall ? (
        <>
          {c.doNotCall ? <p className="text-xs font-medium text-c-red">Marked do-not-call. Skip this step.</p>
            : !c.phone ? <p className="text-xs text-c-amber">No phone number on file. Add one on the carrier profile, or skip this step.</p> : null}
          <div>
            <div className="mb-1.5 text-xs font-medium text-fg-2">Disposition</div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK.map((o) => (
                <button key={o} type="button" aria-pressed={outcome === o} onClick={() => setOutcome(outcome === o ? '' : o)}
                  className={cx('h-7 rounded-full px-2.5 text-xs font-medium transition-ui', outcome === o ? 'bg-brand-600 text-white' : 'bg-surface-2 text-fg-2 hover:text-fg')}>
                  {outcomeLabel(o)}
                </button>
              ))}
            </div>
            <Select aria-label="Disposition" value={outcome} onChange={(e) => setOutcome(e.target.value)} className="mt-2 w-full">
              <option value="">Disposition</option>
              {CALL_OUTCOMES.map((o) => <option key={o} value={o}>{outcomeLabel(o)}</option>)}
            </Select>
          </div>
          <div>
            <label htmlFor="call-panel-note" className="mb-1.5 block text-xs font-medium text-fg-2">Note</label>
            <Textarea id="call-panel-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
          </div>
          {live && (
            <p className="flex items-center gap-2 text-xs text-fg-2" role="status">
              <span className="size-1.5 rounded-full bg-brand-600" aria-hidden />{ATTEMPT_LABEL[att.status] || att.status}
              <button type="button" onClick={d.cancel} className="inline-flex items-center gap-1 text-muted hover:text-fg"><PhoneOff className="size-3.5" aria-hidden />Hang up</button>
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Button icon={Phone} loading={d.dialing} disabled={!c.phone || c.doNotCall || !!busy} onClick={() => d.dial({ carrierId: c.id })}>Dial</Button>
            <Button variant="secondary" loading={busy === 'log'} disabled={!outcome || (!!busy && busy !== 'log')} onClick={log} title={outcome ? undefined : 'Pick a disposition first'}>Log</Button>
            <Button variant="secondary" loading={busy === 'skip-step'} disabled={!!busy && busy !== 'skip-step'} onClick={() => stepAction('skip-step')}>Skip step</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-xs text-fg-2">
            {step.type === 'email' ? 'Emails send on their own from your connected mailbox. Open the dialer to read or send this one now.'
              : step.type === 'text' ? 'Open the dialer to copy this text into your messaging app, or mark it done here.' : 'Mark the task done when you have finished it.'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Button to={`/app/dialer?sequenceId=${item.sequence?.id}`} icon={ExternalLink}>Open</Button>
            {step.type === 'email' ? <span /> : <Button variant="secondary" loading={busy === 'complete-step'} disabled={!!busy && busy !== 'complete-step'} onClick={() => stepAction('complete-step')}>Done</Button>}
            <Button variant="secondary" icon={SkipForward} loading={busy === 'skip-step'} disabled={!!busy && busy !== 'skip-step'} onClick={() => stepAction('skip-step')}>Skip</Button>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * The call part of the floating dock: who is due next in the running sequence, with dial, log and skip in place.
 * Renders nothing when no sequence has work due, so the dock stays the small AI and Map pill.
 */
export function useCallPanel() {
  const queue = useWorkQueue();
  const [open, setOpenState] = useState(() => { try { return window.localStorage.getItem(OPEN_KEY) === 'open'; } catch { return false; } });
  const setOpen = (v) => { setOpenState(v); try { window.localStorage.setItem(OPEN_KEY, v ? 'open' : 'closed'); } catch { /* storage unavailable */ } };
  const ref = useRef(setOpen);
  ref.current = setOpen;
  useEffect(() => {
    const on = (e) => ref.current(e.detail?.open !== false);
    window.addEventListener('dd:call-panel', on);
    return () => window.removeEventListener('dd:call-panel', on);
  }, []);
  return { queue, open, setOpen, item: queue.focus };
}

export function CallPill({ panel, className }) {
  const { item, queue, open, setOpen } = panel;
  if (!item) return null;
  const first = item.carrier.companyName.split(/\s+/)[0];
  return (
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} title={`${item.carrier.companyName}: ${queue.items.length} due in ${queue.sequence?.name || 'the sequence'}`}
      className={cx('inline-flex h-9 max-w-56 items-center gap-2 rounded-full pl-1.5 pr-2.5 text-[13px] font-medium text-fg transition-ui hover:bg-surface-2', className)}>
      <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
        <Phone className="size-3.5" aria-hidden />
        <span className="absolute -right-2 -top-1.5 min-w-4 rounded-full bg-signal-500 px-1 text-center text-[10px] font-semibold leading-4 text-stone-950 tabular">{queue.items.length > 99 ? '99+' : queue.items.length}</span>
      </span>
      <span className="truncate pl-1">{STEP_LABEL[item.step.type] || 'Work'} {first}</span>
      {open ? <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden /> : <ChevronUp className="size-4 shrink-0 text-muted" aria-hidden />}
    </button>
  );
}

export function CallPanelBody({ panel }) {
  const { item, queue, open } = panel;
  const [track, setTrack] = useState(false);
  if (!item || !open) return null;
  return (
    <section aria-label="Call panel" className="glass dd-pop mb-2 w-[min(400px,calc(100vw-2rem))] overflow-hidden rounded-2xl">
      <header className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <span className="truncate text-sm font-medium">{STEP_LABEL[item.step.type] || 'Work'} {item.carrier.companyName.split(/\s+/)[0]}</span>
        <span className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => setTrack(true)} className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-fg-2 transition-ui hover:bg-surface-2 hover:text-fg">
            <ScrollText className="size-3.5" aria-hidden />Talk track
          </button>
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-fg-2 tabular">{queue.items.findIndex((i) => i.enrollmentId === item.enrollmentId) + 1} of {queue.items.length}</span>
        </span>
      </header>
      <Work key={item.enrollmentId} item={item} queue={queue} />
      {track && <TalkTrack carrier={item.carrier} onClose={() => setTrack(false)} />}
    </section>
  );
}
