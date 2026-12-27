import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, Table2, MoreHorizontal, Search, Flame, ArrowUp, Phone, Clock } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { money, plural, relative } from '../../lib/format.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Card, Checkbox, DataTable, ErrorState, Input, Loading, PageHeader, Select, cx } from '../../components/ui.jsx';
import { PhoneLink, STAGES, StageBadge, TagList, equipmentLabel } from '../../components/carriers/shared.jsx';

export default function Pipeline() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState(() => { try { return localStorage.getItem('dd_pipeline_view') || 'board'; } catch { return 'board'; } });
  const [q, setQ] = useState('');
  const [scope, setScope] = useState('mine');
  const [archived, setArchived] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [over, setOver] = useState(null);
  const params = { q, scope, includeArchived: String(archived), perStage: 40 };
  const board = useQuery({ queryKey: ['pipeline', 'board', params], queryFn: () => api.get('/api/pipeline/board', params) });

  const move = useApiMutation(({ id, stage }) => api.post(`/api/carriers/${id}/stage`, { stage }), {
    success: (d) => `Moved to ${d.stage.name}`,
    invalidate: [['pipeline'], ['carriers'], ['carrier'], ['dashboard']],
  });
  const setV = (v) => { setView(v); try { localStorage.setItem('dd_pipeline_view', v); } catch { /* ignore */ } };

  const onDrop = (stageKey) => {
    if (dragging && dragging.stage !== stageKey) move.mutate({ id: dragging.id, stage: stageKey });
    setDragging(null);
    setOver(null);
  };

  const columns = board.data?.columns || [];
  const rows = columns.flatMap((c) => c.items);
  // The strip above the board: how the carriers split across the stages (Archived is left out of the total).
  const live = columns.filter((c) => c.key !== 'archived');
  const total = live.reduce((n, c) => n + c.total, 0);
  // Estimated monthly value of the opportunities on the cards shown in a column.
  const valueOf = (col) => col.items.reduce((n, c) => n + (c.opportunity?.estimatedValueCents || 0), 0);

  return (
    <div>
      <PageHeader title="Pipeline" subtitle="Drag carriers between stages, or use the menu on each card."
        actions={<div className="flex rounded-lg border border-line bg-surface-2/60 p-0.5" role="group" aria-label="View">
          {[['board', 'Board', LayoutGrid], ['table', 'Table', Table2]].map(([key, text, Icon]) => (
            <button key={key} type="button" onClick={() => setV(key)} aria-pressed={view === key}
              className={cx('inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                view === key ? 'bg-surface text-fg shadow-sm' : 'text-fg-2 hover:text-fg')}>
              <Icon className="size-4" aria-hidden />{text}
            </button>
          ))}
        </div>} />

      {total > 0 && (
        <section aria-label="Stages" className="mb-4 rounded-xl border border-line bg-surface p-4">
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            {live.filter((c) => c.total > 0).map((c) => <span key={c.key} className="h-full rounded-full" style={{ background: c.color, flexGrow: c.total, flexBasis: 0, minWidth: 6 }} />)}
          </div>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {live.map((c) => (
              <div key={c.key} className="flex items-baseline gap-2">
                <dt className="flex items-center gap-1.5 text-[13px] text-fg-2"><span className="size-2 rounded-full" style={{ background: c.color }} aria-hidden />{c.name}</dt>
                <dd className="text-sm font-semibold tabular">{c.total}</dd>
                <dd className="text-xs text-muted tabular">{Math.round((c.total / total) * 100)}%</dd>
              </div>
            ))}
            <div className="ml-auto flex items-baseline gap-2">
              <dt className="text-[13px] text-fg-2">Carriers</dt>
              <dd className="text-sm font-semibold tabular">{total}</dd>
            </div>
          </dl>
        </section>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input aria-label="Filter pipeline" placeholder="Filter by name, MC, DOT…" className="pl-9" onKeyDown={(e) => e.key === 'Enter' && setQ(e.currentTarget.value.trim())} onBlur={(e) => setQ(e.target.value.trim())} />
        </div>
        {user?.team && <Select aria-label="Scope" value={scope} onChange={(e) => setScope(e.target.value)} className="w-36"><option value="mine">My pipeline</option><option value="team">Team</option></Select>}
        <Checkbox label="Show archived" checked={archived} onChange={(e) => setArchived(e.target.checked)} />
      </div>

      {board.isLoading ? <Loading /> : board.isError ? <ErrorState error={board.error} onRetry={board.refetch} /> : view === 'board' ? (
        <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-4 sm:-mx-6 sm:px-6">
          {columns.map((col) => {
            const value = valueOf(col);
            return (
              <section key={col.key} aria-label={col.name}
                onDragOver={(e) => { e.preventDefault(); setOver(col.key); }} onDragLeave={() => setOver(null)} onDrop={() => onDrop(col.key)}
                className={cx('flex w-[19rem] shrink-0 flex-col overflow-hidden rounded-xl border transition-ui',
                  over === col.key && dragging?.stage !== col.key ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/30 dark:bg-brand-900/20' : 'border-line bg-surface-2/50')}>
                <span className="h-1 w-full" style={{ background: col.color }} aria-hidden />
                <header className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><span className="size-2 shrink-0 rounded-full" style={{ background: col.color }} /><span className="truncate">{col.name}</span></span>
                  <span className="flex shrink-0 items-center gap-2">
                    {value > 0 && <span className="text-xs font-medium tabular text-c-green" title="Estimated value of the opportunities shown, per month">{money(value, { digits: 0 })}</span>}
                    <span className="min-w-6 rounded-full bg-surface px-2 py-0.5 text-center text-xs font-medium tabular text-fg-2 shadow-sm">{col.total}</span>
                  </span>
                </header>
                <div className="flex max-h-[calc(100vh-300px)] min-h-28 flex-col gap-2 overflow-y-auto px-2.5 pb-2.5">
                  {col.items.map((c) => (
                    <article key={c.id} draggable onDragStart={() => setDragging({ id: c.id, stage: col.key })} onDragEnd={() => { setDragging(null); setOver(null); }}
                      className={cx('group relative shrink-0 cursor-grab overflow-hidden rounded-lg border border-line bg-surface p-3 text-sm shadow-sm transition-ui hover:-translate-y-px hover:border-line-strong hover:shadow-md active:cursor-grabbing',
                        dragging?.id === c.id && 'opacity-40')}>
                      {c.priority > 0 && <span className={cx('absolute inset-y-0 left-0 w-1', c.priority === 2 ? 'bg-c-red' : 'bg-signal-500')} aria-hidden />}
                      <div className="flex items-start justify-between gap-1">
                        <Link to={`/app/carriers/${c.id}`} className="font-medium leading-snug hover:underline">{c.companyName}</Link>
                        <MoveMenu carrier={c} current={col.key} onMove={(stage) => move.mutate({ id: c.id, stage })} />
                      </div>
                      <div className="mt-1 text-xs text-muted tabular">{[c.mcNumber && `MC ${c.mcNumber}`, c.state, c.fleetSize != null && plural(c.fleetSize, 'truck')].filter(Boolean).join(' · ')}</div>
                      {c.phone && <div className="mt-1.5 flex items-center gap-1.5 text-xs"><Phone className="size-3 text-muted" aria-hidden /><PhoneLink phone={c.phone} /></div>}
                      <TagList tags={c.tags} className="mt-2" />
                      {(c.priority > 0 || c.opportunity?.estimatedValueCents > 0 || c.stageChangedAt) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-2">
                          {c.priority === 2 && <span className="inline-flex items-center gap-1 rounded-full bg-c-red-soft px-2 py-0.5 text-[11px] font-medium text-c-red"><Flame className="size-3" aria-hidden />Hot</span>}
                          {c.priority === 1 && <span className="inline-flex items-center gap-1 rounded-full bg-c-amber-soft px-2 py-0.5 text-[11px] font-medium text-c-amber"><ArrowUp className="size-3" aria-hidden />High priority</span>}
                          {c.opportunity?.estimatedValueCents > 0 && <span className="rounded-full bg-c-green-soft px-2 py-0.5 text-[11px] font-medium tabular text-c-green">{money(c.opportunity.estimatedValueCents, { digits: 0 })}/mo est.</span>}
                          {c.stageChangedAt && <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted" title="In this stage since"><Clock className="size-3" aria-hidden />{relative(c.stageChangedAt)}</span>}
                        </div>
                      )}
                    </article>
                  ))}
                  {col.total > col.items.length && <Link to={`/app/carriers?stage=${col.key}`} className="rounded-lg py-1.5 text-center text-xs font-medium text-fg-2 hover:bg-surface hover:text-fg">View all {col.total}</Link>}
                  {!col.items.length && <p className="grid flex-1 place-content-center rounded-lg border border-dashed border-line-strong py-8 text-center text-xs text-muted">Drop carriers here</p>}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <Card bodyClass="p-0">
          <DataTable rows={rows} onRowClick={(c) => navigate(`/app/carriers/${c.id}`)} columns={[
            { key: 'companyName', header: 'Carrier', render: (c) => <span className="font-medium">{c.companyName}</span> },
            { key: 'stage', header: 'Stage', render: (c) => (
              <span onClick={(e) => e.stopPropagation()}>
                <Select aria-label={`Stage for ${c.companyName}`} value={c.stage.key} onChange={(e) => move.mutate({ id: c.id, stage: e.target.value })} className="h-8 w-40 text-[13px]">
                  {STAGES.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
                </Select>
              </span>
            ) },
            { key: 'phone', header: 'Phone', render: (c) => <PhoneLink phone={c.phone} /> },
            { key: 'state', header: 'State' },
            { key: 'equipment', header: 'Equipment', render: (c) => equipmentLabel(c.equipment) },
            { key: 'value', header: 'Est. value', className: 'tabular', render: (c) => (c.opportunity?.estimatedValueCents ? money(c.opportunity.estimatedValueCents, { digits: 0 }) : '—') },
            { key: 'stageChangedAt', header: 'In stage since', render: (c) => <span className="text-[13px] text-muted">{relative(c.stageChangedAt)}</span> },
          ]} />
          <p className="border-t border-line px-4 py-2 text-xs text-muted">Showing up to 40 carriers per stage. Use the carrier list for the complete set.</p>
        </Card>
      )}
    </div>
  );
}

/**
 * Keyboard-accessible alternative to drag-and-drop. The menu is drawn on the page body at a fixed position, so the
 * column's own scroll area never clips it (a short column used to cut it off). It opens upward when there is more room.
 */
function MoveMenu({ carrier, current, onMove }) {
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const menu = useRef(null);
  const open = !!pos;
  const targets = STAGES.filter((s) => s.key !== current);
  const toggle = () => {
    if (open) { setPos(null); return; }
    const r = btn.current.getBoundingClientRect();
    const height = 36 + targets.length * 34; // estimate: the "Move to" line plus one row per stage
    const below = window.innerHeight - r.bottom - 8;
    const up = below < height && r.top > below;
    setPos({
      left: Math.max(8, Math.min(r.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8)),
      ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      maxHeight: Math.max(120, (up ? r.top : below) - 8),
    });
  };
  useEffect(() => {
    if (!open) return undefined;
    menu.current?.querySelector('button')?.focus({ preventScroll: true });
    const close = () => setPos(null);
    const down = (e) => { if (!btn.current?.contains(e.target) && !menu.current?.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); btn.current?.focus(); } };
    const scrolled = (e) => { if (!menu.current?.contains(e.target)) close(); };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', esc, true);
    window.addEventListener('scroll', scrolled, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', esc, true);
      window.removeEventListener('scroll', scrolled, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);
  return (
    <div className="relative">
      <button ref={btn} type="button" aria-label={`Move ${carrier.companyName}`} aria-haspopup="menu" aria-expanded={open} onClick={toggle}
        className="rounded-md p-1 text-muted transition-ui hover:bg-surface-2 hover:text-fg"><MoreHorizontal className="size-4" /></button>
      {open && createPortal(
        <div ref={menu} role="menu" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: MENU_WIDTH, maxHeight: pos.maxHeight }}
          onBlur={(e) => { if (!menu.current?.contains(e.relatedTarget) && e.relatedTarget !== btn.current) setPos(null); }}
          className="dd-pop fixed z-40 overflow-y-auto rounded-xl border border-line-strong bg-surface p-1 shadow-float">
          <p className="px-2.5 py-1 text-[11px] font-medium text-muted">Move to</p>
          {targets.map((s) => (
            <button key={s.key} role="menuitem" type="button" onClick={() => { setPos(null); onMove(s.key); }} className="block w-full rounded-lg px-2.5 py-1.5 text-left text-sm transition-ui hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none">
              <StageBadge stage={{ ...s, color: undefined }} />
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
const MENU_WIDTH = 176;
