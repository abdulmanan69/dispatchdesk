import { useCallback, useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { hasArea } from '../../lib/teamAreas.js';

/**
 * The sequence the user is working right now, shared by the sidebar dial order, the Sequences "Running" table and
 * the floating call panel. The choice and the focused carrier live in one small store so the three stay in step.
 */
const state = { sequenceId: null, focusId: null, loadedFor: null };
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const storageKey = (uid) => `dd:work-seq:${uid || 'me'}`;

function loadFor(uid) {
  if (state.loadedFor === uid) return;
  state.loadedFor = uid;
  state.focusId = null;
  try { state.sequenceId = window.localStorage.getItem(storageKey(uid)) || null; } catch { state.sequenceId = null; }
}

export function setWorkSequence(uid, id) {
  state.sequenceId = id || null;
  state.focusId = null;
  try { if (id) window.localStorage.setItem(storageKey(uid), id); else window.localStorage.removeItem(storageKey(uid)); } catch { /* storage unavailable */ }
  emit();
}

/** Put one enrollment in the call panel (null = back to the first one due). */
export function focusWorkItem(enrollmentId) {
  state.focusId = enrollmentId || null;
  emit();
  if (enrollmentId) window.dispatchEvent(new CustomEvent('dd:call-panel', { detail: { open: true } }));
}

/** Calls and texts need a phone and no do-not-call flag; email and task steps do not. */
export function workable(item) {
  const type = item.step?.type;
  if (type === 'email' || type === 'task') return true;
  return !!item.carrier.phone && !item.carrier.doNotCall;
}

export const STEP_LABEL = { call: 'Call', email: 'Email', text: 'Text', task: 'Task' };

export function useWorkQueue() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const uid = user?.id;
  loadFor(uid);
  const snap = useSyncExternalStore(subscribe, () => `${state.sequenceId || ''}|${state.focusId || ''}`);
  const [storedId, focusId] = snap.split('|');
  const enabled = !!uid && hasArea(user, 'sales');

  const sequences = useQuery({ queryKey: ['sequences'], queryFn: () => api.get('/api/sequences'), enabled, staleTime: 60_000 });
  const running = (sequences.data?.items || []).filter((s) => s.active && (s.enrollments?.active || 0) > 0);
  // A stored choice that no longer runs (deleted, paused, emptied) falls back to the first running sequence.
  const sequenceId = running.find((s) => s.id === storedId)?.id || running[0]?.id || null;

  const session = useQuery({
    queryKey: ['sequence-session', sequenceId],
    queryFn: ({ signal }) => api.get(`/api/sequences/${sequenceId}/session`, { includeUpcoming: 'false' }, { signal }),
    enabled: enabled && !!sequenceId,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const items = session.data?.items || [];
  const focus = items.find((i) => i.enrollmentId === focusId) || items.find((i) => i.step?.type === 'call' && workable(i)) || items[0] || null;
  const setSequence = useCallback((id) => setWorkSequence(uid, id), [uid]);
  const refresh = useCallback(() => {
    for (const key of [['sequence-session'], ['sequences'], ['queue'], ['carriers'], ['follow-ups']]) qc.invalidateQueries({ queryKey: key });
  }, [qc]);

  return {
    enabled,
    running,
    sequenceId,
    sequence: running.find((s) => s.id === sequenceId) || null,
    setSequence,
    items,
    dueToday: session.data?.dueToday ?? 0,
    upcoming: session.data?.upcoming ?? 0,
    focus,
    isLoading: sequences.isLoading || (!!sequenceId && session.isLoading),
    isError: sequences.isError || session.isError,
    error: sequences.error || session.error,
    refetch: session.refetch,
    refresh,
  };
}
