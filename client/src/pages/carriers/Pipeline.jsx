import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, Table2, MoreHorizontal } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { money, plural, relative } from '../../lib/format.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button, Card, Checkbox, DataTable, ErrorState, Input, Loading, PageHeader, Select, cx } from '../../components/ui.jsx';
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

  const rows = board.data?.columns.flatMap((c) => c.items) || [];

  return (
    <div>
      <PageHeader title="Pipeline" subtitle="Drag carriers between stages, or use the menu on each card."
        actions={<div className="flex rounded-md border border-line p-0.5" role="group" aria-label="View">
          <Button size="sm" variant={view === 'board' ? 'secondary' : 'ghost'} icon={LayoutGrid} onClick={() => setV('board')} aria-pressed={view === 'board'}>Board</Button>
          <Button size="sm" variant={view === 'table' ? 'secondary' : 'ghost'} icon={Table2} onClick={() => setV('table')} aria-pressed={view === 'table'}>Table</Button>
        </div>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input aria-label="Filter pipeline" placeholder="Filter by name, MC, DOT…" className="max-w-xs" onKeyDown={(e) => e.key === 'Enter' && setQ(e.currentTarget.value.trim())} onBlur={(e) => setQ(e.target.value.trim())} />
        {user?.team && <Select aria-label="Scope" value={scope} onChange={(e) => setScope(e.target.value)} className="w-36"><option value="mine">My pipeline</option><option value="team">Team</option></Select>}
        <Checkbox label="Show archived" checked={archived} onChange={(e) => setArchived(e.target.checked)} />
      </div>

      {board.isLoading ? <Loading /> : board.isError ? <ErrorState error={board.error} onRetry={board.refetch} /> : view === 'board' ? (
        <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-4 sm:-mx-6 sm:px-6">
          {board.data.columns.map((col) => (
            <section key={col.key} aria-label={col.name}
              onDragOver={(e) => { e.preventDefault(); setOver(col.key); }} onDragLeave={() => setOver(null)} onDrop={() => onDrop(col.key)}
              className={cx('flex w-72 shrink-0 flex-col rounded-lg border bg-surface-2/50', over === col.key ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-900/20' : 'border-line')}>
              <header className="flex items-center justify-between px-3 py-2.5">
                <span className="flex items-center gap-2 text-sm font-medium"><span className="size-2 rounded-full" style={{ background: col.color }} />{col.name}</span>
                <span className="rounded bg-surface px-1.5 text-xs tabular text-muted">{col.total}</span>
              </header>
              <div className="flex max-h-[calc(100vh-280px)] min-h-24 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {col.items.map((c) => (
                  <article key={c.id} draggable onDragStart={() => setDragging({ id: c.id, stage: col.key })} onDragEnd={() => setDragging(null)}
                    className={cx('cursor-grab rounded-md border border-line bg-surface p-2.5 text-sm shadow-sm active:cursor-grabbing', dragging?.id === c.id && 'opacity-50')}>
                    <div className="flex items-start justify-between gap-1">
                      <Link to={`/app/carriers/${c.id}`} className="font-medium leading-snug hover:underline">{c.companyName}</Link>
                      <MoveMenu carrier={c} current={col.key} onMove={(stage) => move.mutate({ id: c.id, stage })} />
                    </div>
                    <div className="mt-1 text-xs text-muted tabular">{[c.mcNumber && `MC ${c.mcNumber}`, c.state, c.fleetSize != null && plural(c.fleetSize, 'truck')].filter(Boolean).join(' · ')}</div>
                    {c.phone && <div className="mt-1 text-xs"><PhoneLink phone={c.phone} /></div>}
                    {c.opportunity?.estimatedValueCents > 0 && <div className="mt-1 text-xs text-green-700 dark:text-green-400">{money(c.opportunity.estimatedValueCents, { digits: 0 })}/mo est.</div>}
                    <TagList tags={c.tags} className="mt-1.5" />
                    {c.priority > 0 && <div className="mt-1 text-[11px] font-medium text-signal-600">{c.priority === 2 ? 'Hot' : 'High priority'}</div>}
                  </article>
                ))}
                {col.total > col.items.length && <Link to={`/app/carriers?stage=${col.key}`} className="py-1 text-center text-xs text-muted hover:text-fg">View all {col.total}</Link>}
                {!col.items.length && <p className="py-6 text-center text-xs text-muted">Drop carriers here</p>}
              </div>
            </section>
          ))}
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
        className="rounded p-0.5 text-muted hover:bg-surface-2 hover:text-fg"><MoreHorizontal className="size-4" /></button>
      {open && createPortal(
        <div ref={menu} role="menu" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: MENU_WIDTH, maxHeight: pos.maxHeight }}
          onBlur={(e) => { if (!menu.current?.contains(e.relatedTarget) && e.relatedTarget !== btn.current) setPos(null); }}
          className="fixed z-40 overflow-y-auto rounded-md border border-line bg-surface py-1 shadow-lg">
          <p className="px-3 py-1 text-[11px] text-muted">Move to</p>
          {targets.map((s) => (
            <button key={s.key} role="menuitem" type="button" onClick={() => { setPos(null); onMove(s.key); }} className="block w-full px-3 py-1.5 text-left text-sm hover:bg-surface-2">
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
