import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';
import { phoneFmt } from '../../lib/format.js';
import { cx } from '../ui.jsx';
import { tzOf, windowFor, zoneAbbr } from '../calling/callWindow.js';
import { STEP_LABEL, focusWorkItem, useWorkQueue } from './workQueue.js';

const KEY = 'dd:dial-order';
const read = () => { try { return window.localStorage.getItem(KEY) || 'open'; } catch { return 'open'; } };

/**
 * Sidebar list of who is due next in the running sequence, in the order they will be worked.
 * A click puts that carrier in the floating call panel. Shown only when a sequence has work due.
 * `expanded` and `onExpanded` let the sidebar hand the whole column to the list.
 */
export default function DialOrder({ expanded, onExpanded }) {
  const q = useWorkQueue();
  const [mode, setModeState] = useState(read); // 'open' | 'closed'
  const [search, setSearch] = useState('');
  const setMode = (m) => { setModeState(m); try { window.localStorage.setItem(KEY, m); } catch { /* storage unavailable */ } };
  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    const list = q.items.map((item, i) => ({ item, n: i + 1 }));
    if (!s) return list;
    return list.filter(({ item }) => `${item.carrier.companyName} ${item.carrier.phone || ''} ${item.carrier.state || ''} ${item.carrier.city || ''}`.toLowerCase().includes(s));
  }, [q.items, search]);

  if (!q.enabled || !q.sequenceId || !q.items.length) return null;
  const open = mode === 'open' || expanded;

  return (
    <div className={cx('flex min-h-0 flex-col border-t border-line', expanded ? 'flex-1' : open ? 'max-h-[38%] shrink-0' : 'shrink-0')} data-tour="dial-order">
      <div className="flex items-center gap-1 px-3 pt-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">Dial order</div>
          {q.running.length > 1 ? (
            <select aria-label="Sequence" value={q.sequenceId} onChange={(e) => q.setSequence(e.target.value)}
              className="-ml-0.5 mt-0.5 max-w-full cursor-pointer truncate rounded bg-transparent text-[13px] font-medium text-fg focus:outline-none">
              {q.running.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : <div className="mt-0.5 truncate text-[13px] font-medium">{q.sequence?.name}</div>}
        </div>
        <span className="rounded-full bg-surface-2 px-1.5 text-[11px] font-medium leading-5 text-fg-2 tabular">{q.items.length}</span>
        <button type="button" onClick={() => onExpanded(!expanded)} aria-label={expanded ? 'Shrink the dial order' : 'Expand the dial order'} title={expanded ? 'Shrink' : 'Expand'}
          className="rounded-md p-1.5 text-muted transition-ui hover:bg-surface-2 hover:text-fg">
          {expanded ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
        </button>
        {!expanded && (
          <button type="button" onClick={() => setMode(open ? 'closed' : 'open')} aria-expanded={open} aria-label={open ? 'Hide the dial order' : 'Show the dial order'}
            className="rounded-md p-1.5 text-muted transition-ui hover:bg-surface-2 hover:text-fg">
            {open ? <ChevronDown className="size-3.5" aria-hidden /> : <ChevronUp className="size-3.5" aria-hidden />}
          </button>
        )}
      </div>
      {open && (
        <>
          <div className="px-3 pb-1.5 pt-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this sequence" aria-label="Search this sequence"
              className="h-8 w-full rounded-lg border border-line bg-bg px-2.5 text-[13px] placeholder:text-muted transition-ui focus:border-brand-500 focus:outline-none" />
          </div>
          <ol className="min-h-0 flex-1 overflow-y-auto pb-2">
            {rows.map(({ item, n }) => {
              const c = item.carrier;
              const active = q.focus?.enrollmentId === item.enrollmentId;
              const win = windowFor(c);
              return (
                <li key={item.enrollmentId}>
                  <button type="button" onClick={() => focusWorkItem(item.enrollmentId)} aria-current={active ? 'true' : undefined}
                    className={cx('flex w-full gap-2 px-3 py-2 text-left transition-ui', active ? 'bg-surface-2' : 'hover:bg-surface-2/60')}>
                    <span className="w-5 shrink-0 pt-0.5 text-right font-mono text-[11px] text-muted tabular">{n}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={cx('size-1.5 shrink-0 rounded-full', win.callable ? 'bg-c-green' : 'bg-line-strong')} title={win.text} aria-hidden />
                        <span className="truncate text-[13px] font-medium">{c.companyName}</span>
                      </span>
                      <span className="block truncate text-[11.5px] text-muted">
                        {[STEP_LABEL[item.step.type] || item.step.type, zoneAbbr(tzOf(c)), c.state].filter(Boolean).join(' · ')}
                      </span>
                      {c.phone && <span className="block font-mono text-[11.5px] text-fg-2 tabular">{phoneFmt(c.phone)}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
            {!rows.length && <li className="px-3 py-3 text-xs text-muted">Nobody matches.</li>}
          </ol>
        </>
      )}
    </div>
  );
}
