import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Check, Crosshair, Eye, ListOrdered, Pencil, Play, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { useToast } from '../../components/Toast.jsx';
import { dateTime, label, relative, phoneFmt } from '../../lib/format.js';
import { Modal, useConfirm } from '../../components/Modal.jsx';
import LeadTabs from '../../components/carriers/LeadTabs.jsx';
import EnrollModal from '../../components/carriers/EnrollModal.jsx';
import { AuthorityBadge } from '../../components/carriers/shared.jsx';
import { FmcsaProfileButton } from '../../components/carriers/FmcsaProfile.jsx';
import LeadFilters, { EquipmentChips, LEAD_FILTER_DEFAULTS, leadFiltersFromCriteria, leadFiltersToCriteria } from '../../components/carriers/LeadFilters.jsx';
import { SignalChips, TierBadge } from '../../components/carriers/LeadScore.jsx';
import {
  Badge, Button, Card, Checkbox, DataTable, EmptyState, Field, Input, PageHeader, QueryState, Select, Switch, cx,
} from '../../components/ui.jsx';

const FLEET = ['', '1', '2', '3', '4', '5', '10', '15', '25', '50', '100'];
const AGE = [['', 'Any'], ['1', '1 month'], ['3', '3 months'], ['6', '6 months'], ['12', '1 year'], ['24', '2 years'], ['36', '3 years'], ['60', '5 years']];
// A run adds at least 100 leads when that many match (the plan's monthly limit can still stop it sooner).
const BATCH = [100, 150, 200];
const MIN_BATCH = BATCH[0];
export const MAX_STATES = 15;
/** States by region, for the state picker. Every state and DC is in exactly one region. */
export const STATE_REGIONS = [
  ['Northeast', 'CT ME MA NH NJ NY PA RI VT'],
  ['Southeast', 'AL AR DE DC FL GA KY LA MD MS NC SC TN VA WV'],
  ['Midwest', 'IL IN IA KS MI MN MO NE ND OH SD WI'],
  ['Southwest', 'AZ NM OK TX'],
  ['West', 'AK CA CO HI ID MT NV OR UT WA WY'],
].map(([name, states]) => ({ name, states: states.split(' ') }));
const SCORES = [[0, 'Any score'], [40, '40+'], [50, '50+'], [55, '55+ (tiers A and B)'], [60, '60+'], [75, '75+ (tier A only)'], [80, '80+']];
/** "12 skipped: authority not active" (carriers FMCSA licensing does not show with active authority). */
const inactiveText = (n) => `${n} skipped: authority not active`;
const STATUS = { ok: ['green', 'Completed'], limited: ['amber', 'Plan limit'], exhausted: ['gray', 'All matches checked'], error: ['red', 'Failed'] };
const num = (v) => Number(v || 0).toLocaleString('en-US');
/** Why candidates were left out, besides the CRM, the score and authority (run.exclusions, preview counts). */
const EXCLUSION_TEXT = [
  ['sharedContact', 'shared contact (likely has a dispatcher)'],
  ['addressMill', 'shared address (virtual office or agent)'],
  ['linkedInactive', 'linked to inactive or revoked carriers'],
  ['unsafe', 'unsafe safety rating'],
  ['outOfService', 'out of service'],
  ['filtered', 'outside your filters'],
  ['teamClaimed', 'with teammates'],
  ['suppressed', 'on your do-not-contact lists'],
];
/** "3 shared contact (likely has a dispatcher) · 1 out of service", or '' when nothing else was left out. */
export const exclusionText = (counts) => EXCLUSION_TEXT.filter(([k]) => Number(counts?.[k]) > 0).map(([k, t]) => `${num(counts[k])} ${t}`).join(' · ');

const BLANK = {
  name: '', states: [], cargo: [], minPowerUnits: '1', maxPowerUnits: '10', authorityAgeMinMonths: '', authorityAgeMaxMonths: '24',
  requirePhone: true, requireEmail: false, requireMc: true, activeOnly: true, lead: { ...LEAD_FILTER_DEFAULTS }, playbooks: [],
  batchSize: MIN_BATCH, stageKey: 'lead', listId: '', newListName: '', sequenceId: '', minScore: 40, autoRun: false, frequency: 'daily',
};

const intOrNull = (v) => (v === '' || v == null ? null : Number(v));
const fleetText = (c) => (c.minPowerUnits == null && c.maxPowerUnits == null ? 'Any fleet size'
  : `${c.minPowerUnits ?? 0}–${c.maxPowerUnits ?? '∞'} trucks`);
const ageText = (c) => {
  if (c.mcAgeMinDays != null || c.mcAgeMaxDays != null) return `MC ${c.mcAgeMinDays ?? 0}–${c.mcAgeMaxDays ?? '∞'} days`;
  return c.authorityAgeMinMonths == null && c.authorityAgeMaxMonths == null ? 'Any authority age'
    : c.authorityAgeMaxMonths != null && c.authorityAgeMinMonths == null ? `Authority under ${c.authorityAgeMaxMonths} mo`
      : `Authority ${c.authorityAgeMinMonths ?? 0}–${c.authorityAgeMaxMonths ?? '∞'} mo`;
};

function Meter({ name, used, limit, calm }) {
  const unlimited = limit < 0;
  const ratio = unlimited || !limit ? 0 : Math.min(1, used / limit);
  return (
    <div className="min-w-0">
      <div className="flex justify-between gap-3 text-sm"><span className="text-fg-2">{name}</span>
        <span className="tabular text-muted">{used.toLocaleString('en-US')} / {unlimited ? '∞' : limit.toLocaleString('en-US')}</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label={name} aria-valuenow={used} aria-valuemin={0} aria-valuemax={unlimited ? undefined : limit}>
        <div className={cx('h-full rounded-full', calm ? 'bg-fg-2/50' : ratio >= 0.9 ? 'bg-red-500' : ratio >= 0.7 ? 'bg-signal-500' : 'bg-brand-500')} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

function Chip({ on, children, className, ...props }) {
  return (
    <button type="button" aria-pressed={on} {...props}
      className={cx('rounded-md border px-2 py-1 text-xs transition-ui disabled:opacity-40', className, on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-surface text-fg-2 hover:bg-surface-2')}>
      {children}
    </button>
  );
}

/** Form fields for the filters of a criteria object (a generator's, or a playbook's preset). */
function criteriaFields(c = {}) {
  const s = (v) => (v == null ? '' : String(v));
  return {
    cargo: c.cargo || [], minPowerUnits: s(c.minPowerUnits), maxPowerUnits: s(c.maxPowerUnits),
    authorityAgeMinMonths: s(c.authorityAgeMinMonths), authorityAgeMaxMonths: s(c.authorityAgeMaxMonths),
    requirePhone: !!c.requirePhone, requireEmail: !!c.requireEmail, requireMc: !!c.requireMc, activeOnly: c.activeOnly !== false,
    lead: leadFiltersFromCriteria(c),
  };
}

/** Playbook keys of a stored criteria object: `playbooks`, or the single `playbook` of older generators. */
export const playbookKeys = (c) => (Array.isArray(c?.playbooks) && c.playbooks.length ? c.playbooks : c?.playbook ? [c.playbook] : []);

const MERGE_LOWEST = ['minPowerUnits', 'authorityAgeMinMonths', 'mcAgeMinDays', 'minDrivers', 'minCdlDrivers'];
const MERGE_HIGHEST = ['maxPowerUnits', 'authorityAgeMaxMonths', 'mcAgeMaxDays', 'maxDrivers', 'maxMilesPerTruck', 'mcs150WithinMonths'];
const MERGE_ALL = ['requirePhone', 'requireEmail', 'requireMc', 'interstateOnly', 'forHireOnly', 'requireCell', 'requireCellOrEmail', 'excludeLinkedInactive'];
const MERGE_LISTS = ['cargo', 'equipment', 'zipPrefixes', 'counties', 'insurers'];
/**
 * One set of filters wide enough for every chosen playbook: a range runs from the lowest minimum to the highest
 * maximum, a requirement stays only when every playbook has it, and a list (equipment, cargo) holds every playbook's
 * choices, or nothing when one playbook has no such filter. One playbook gives its own filters back.
 */
export function mergePlaybookCriteria(list) {
  if (!list.length) return {};
  if (list.length === 1) return { ...list[0] };
  const out = { ...list[0] };
  const nums = (k) => list.map((c) => (c[k] == null || c[k] === '' ? null : Number(c[k])));
  for (const k of MERGE_LOWEST) { const v = nums(k); out[k] = v.includes(null) ? null : Math.min(...v); }
  for (const k of MERGE_HIGHEST) { const v = nums(k); out[k] = v.includes(null) ? null : Math.max(...v); }
  for (const k of MERGE_ALL) out[k] = list.every((c) => !!c[k]);
  for (const k of ['activeOnly', 'excludeSharedContacts', 'excludeAddressMills']) out[k] = list.every((c) => c[k] !== false);
  for (const k of MERGE_LISTS) out[k] = list.some((c) => !c[k]?.length) ? [] : [...new Set(list.flatMap((c) => c[k]))];
  out.excludeRatings = (list[0].excludeRatings || ['U']).filter((r) => list.every((c) => (c.excludeRatings || ['U']).includes(r)));
  out.hazmat = list.every((c) => (c.hazmat || 'any') === (list[0].hazmat || 'any')) ? list[0].hazmat || 'any' : 'any';
  out.excludeEmail = list.every((c) => (c.excludeEmail || 'none') === (list[0].excludeEmail || 'none')) ? list[0].excludeEmail || 'none' : 'none';
  return out;
}

function toForm(g) {
  if (!g) return BLANK;
  const c = g.criteria || {};
  return {
    name: g.name, states: c.states || [], ...criteriaFields(c), playbooks: playbookKeys(c),
    // Generators saved with a smaller batch move up to the minimum when they are edited.
    batchSize: Math.max(MIN_BATCH, g.batchSize), stageKey: g.stageKey, listId: g.listId || '', newListName: '', sequenceId: g.sequenceId || '', minScore: g.minScore, autoRun: g.autoRun, frequency: g.frequency,
  };
}

function criteriaOf(f) {
  return {
    states: f.states, cargo: f.cargo, minPowerUnits: intOrNull(f.minPowerUnits), maxPowerUnits: intOrNull(f.maxPowerUnits),
    authorityAgeMinMonths: intOrNull(f.authorityAgeMinMonths), authorityAgeMaxMonths: intOrNull(f.authorityAgeMaxMonths),
    requirePhone: f.requirePhone, requireEmail: f.requireEmail, requireMc: f.requireMc, activeOnly: f.activeOnly,
    ...leadFiltersToCriteria(f.lead), playbooks: f.playbooks, playbook: f.playbooks.length === 1 ? f.playbooks[0] : null,
  };
}

/** Playbook cards: pick one or more; they set the filters and what the score weighs most, and everything stays editable. */
function PlaybookPicker({ playbooks, value, onToggle, equipment, onEquipment, equipmentOptions }) {
  if (!playbooks?.length) return null;
  const chosen = playbooks.filter((p) => value.includes(p.key));
  return (
    <fieldset className="space-y-2">
      <legend className="text-[13px] font-medium">Start from playbooks <span className="font-normal text-muted">{chosen.length ? `${chosen.length} selected` : 'pick one or more'} · they set the filters and what the score weighs most; change anything after</span></legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {playbooks.map((p) => {
          const on = value.includes(p.key);
          return (
            <button key={p.key} type="button" aria-pressed={on} onClick={() => onToggle(p)}
              className={cx('relative rounded-lg border p-3 text-left transition-ui', on ? 'border-brand-600 bg-brand-50/60 ring-1 ring-brand-600 dark:bg-brand-900/20' : 'border-line bg-surface hover:bg-surface-2')}>
              {on && <Check className="absolute right-2.5 top-2.5 size-4 text-brand-700 dark:text-brand-300" aria-hidden />}
              <span className="block pr-5 text-sm font-medium">{p.title}</span>
              <span className="mt-0.5 block text-xs text-fg-2">{p.why}</span>
              <span className="mt-1.5 block text-[11.5px] text-muted">{p.sets}</span>
            </button>
          );
        })}
      </div>
      {chosen.length > 1 && (
        <p className="text-xs text-fg-2">
          {chosen.length} playbooks together: the filters below now cover all of them. Ranges run from the lowest minimum to the highest maximum, and a requirement stays only when every chosen playbook has it. The score weighs the average of their weights.
        </p>
      )}
      {chosen.some((p) => p.pickEquipment) && (
        <div className="space-y-1.5 rounded-lg border border-line bg-surface-2 px-3 py-2.5">
          <p className="text-[13px] font-medium">Equipment you book</p>
          <EquipmentChips value={equipment} options={equipmentOptions} onChange={onEquipment} />
        </div>
      )}
    </fieldset>
  );
}

/** State chips grouped by region. A region's button picks every state of it that still fits under the limit. */
function StatePicker({ value, onChange, max = MAX_STATES }) {
  const full = value.length >= max;
  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <fieldset className="space-y-2">
      <legend className="text-[13px] font-medium">States <span className="font-normal text-muted">{value.length ? `${value.length} of ${max} selected` : `pick up to ${max}`}</span></legend>
      <div className="divide-y divide-line rounded-lg border border-line">
        {STATE_REGIONS.map((r) => {
          const picked = r.states.filter((s) => value.includes(s));
          const all = picked.length === r.states.length;
          const pickRegion = () => onChange(all ? value.filter((s) => !r.states.includes(s))
            : [...value, ...r.states.filter((s) => !value.includes(s)).slice(0, Math.max(0, max - value.length))]);
          return (
            <div key={r.name} role="group" aria-label={r.name} className="grid gap-x-4 gap-y-2 px-3 py-2.5 sm:grid-cols-[150px_1fr]">
              <div className="flex items-baseline justify-between gap-2 sm:block">
                <p className="text-[13px] font-medium">{r.name} <span className="font-normal tabular text-muted">{picked.length}/{r.states.length}</span></p>
                <button type="button" disabled={!all && full} onClick={pickRegion}
                  className="text-xs text-brand-700 underline-offset-2 hover:underline disabled:text-muted disabled:no-underline dark:text-brand-300">
                  {all ? `Clear ${r.name}` : picked.length ? `Add the rest of ${r.name}` : `Select all ${r.name}`}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.states.map((s) => <Chip key={s} on={value.includes(s)} disabled={!value.includes(s) && full} onClick={() => toggle(s)} className="w-10">{s}</Chip>)}
              </div>
            </div>
          );
        })}
      </div>
      {full && <p className="text-xs text-muted">{max} states is the most one generator reads. Make a second generator for more.</p>}
    </fieldset>
  );
}

function GeneratorEditor({ generator, initial, cargoOptions, entitlements, onClose, playbooks = [], equipmentOptions, insurerSuggestions = [] }) {
  const toast = useToast();
  // `initial`: the filters of the Find leads card, for a new generator that starts from them.
  const [f, setF] = useState(() => (initial ? { ...BLANK, ...initial, name: '' } : toForm(generator)));
  const [preview, setPreview] = useState(null);
  const previewRef = useRef(null);
  useEffect(() => { if (preview) previewRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }, [preview]);
  const lists = useQuery({ queryKey: ['prospecting', 'lists'], queryFn: () => api.get('/api/prospecting/lists') });
  const sequences = useQuery({ queryKey: ['sequences'], queryFn: () => api.get('/api/sequences') });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));
  const toggle = (k, v) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  // Playbooks replace the filters (states, name and delivery settings stay) and suggest a minimum score: with several
  // chosen, the filters that cover all of them and the lowest of their scores. Turning the last one off keeps the filters.
  const togglePlaybook = (p) => setF((x) => {
    const keys = x.playbooks.includes(p.key) ? x.playbooks.filter((k) => k !== p.key) : [...x.playbooks, p.key];
    const chosen = playbooks.filter((b) => keys.includes(b.key));
    if (!chosen.length) return { ...x, playbooks: [] };
    const scores = chosen.map((b) => b.minScore).filter((v) => v != null);
    return {
      ...x, ...criteriaFields(mergePlaybookCriteria(chosen.map((b) => b.criteria))), playbooks: chosen.map((b) => b.key),
      minScore: scores.length ? Math.min(...scores) : x.minScore,
    };
  });

  const save = useApiMutation((body) => (generator ? api.patch(`/api/lead-generators/${generator.id}`, body) : api.post('/api/lead-generators', body)), {
    invalidate: [['lead-generators'], ['prospecting', 'lists'], ['billing']],
    success: generator ? 'Generator saved' : 'Generator created',
    onSuccess: onClose,
  });
  const runPreview = useApiMutation((body) => api.post('/api/lead-generators/preview', body), { onSuccess: setPreview });

  const valid = f.name.trim() && f.states.length;
  const submit = (e) => {
    e.preventDefault();
    if (!valid) { toast.error('Give it a name and pick at least one state'); return; }
    const listChoice = f.listId === '__new' ? { newListName: f.newListName.trim() || `${f.name.trim()} leads` } : { listId: f.listId || null };
    save.mutate({
      name: f.name.trim(), criteria: criteriaOf(f), batchSize: Number(f.batchSize), stageKey: f.stageKey, minScore: Number(f.minScore),
      autoRun: f.autoRun, frequency: f.frequency, sequenceId: f.sequenceId || null, ...listChoice,
    });
  };

  return (
    <Modal open onClose={onClose} size="xl" title={generator ? `Edit ${generator.name}` : 'New generator'}
      footer={<>
        <Button variant="secondary" icon={Eye} disabled={!f.states.length} loading={runPreview.isPending}
          onClick={() => runPreview.mutate({ criteria: criteriaOf(f), minScore: Number(f.minScore) })}>Preview matches</Button>
        <span className="flex-1" />
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="leadgen-form" loading={save.isPending} disabled={!valid}>{generator ? 'Save' : 'Create generator'}</Button>
      </>}>
      <form id="leadgen-form" onSubmit={submit} className="space-y-6">
        <PlaybookPicker playbooks={playbooks} value={f.playbooks} onToggle={togglePlaybook} equipment={f.lead.equipment} equipmentOptions={equipmentOptions}
          onEquipment={(equipment) => setF((x) => ({ ...x, lead: { ...x.lead, equipment } }))} />

        <Field label="Name" required><Input value={f.name} onChange={set('name')} placeholder="Texas small reefer fleets" maxLength={80} /></Field>

        <StatePicker value={f.states} onChange={(states) => setF((x) => ({ ...x, states }))} />

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-medium">Cargo hauled <span className="font-normal text-muted">{f.cargo.length ? 'matches any selected' : 'any cargo'}</span></legend>
          <div className="flex flex-wrap gap-1.5">
            {cargoOptions.map((o) => <Chip key={o.value} on={f.cargo.includes(o.value)} disabled={!f.cargo.includes(o.value) && f.cargo.length >= 12} onClick={() => toggle('cargo', o.value)}>{o.label}</Chip>)}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Fleet from"><Select value={f.minPowerUnits} onChange={set('minPowerUnits')}>{FLEET.map((v) => <option key={v} value={v}>{v ? `${v} truck${v === '1' ? '' : 's'}` : 'Any'}</option>)}</Select></Field>
          <Field label="Fleet up to"><Select value={f.maxPowerUnits} onChange={set('maxPowerUnits')}>{FLEET.map((v) => <option key={v} value={v}>{v ? `${v} truck${v === '1' ? '' : 's'}` : 'Any'}</option>)}</Select></Field>
          <Field label="Authority older than"><Select value={f.authorityAgeMinMonths} onChange={set('authorityAgeMinMonths')}>{AGE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
          <Field label="Authority newer than"><Select value={f.authorityAgeMaxMonths} onChange={set('authorityAgeMaxMonths')}>{AGE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Checkbox label="Has a phone number" checked={f.requirePhone} onChange={set('requirePhone')} />
          <Checkbox label="Has an email" checked={f.requireEmail} onChange={set('requireEmail')} />
          <Checkbox label="Has MC authority" checked={f.requireMc} onChange={set('requireMc')} />
          <Checkbox label="Active authority only (FMCSA licensing)" checked={f.activeOnly} onChange={set('activeOnly')} />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-[13px] font-medium">More filters <span className="font-normal text-muted">location, operation, drivers, MC age, safety, contact quality, authenticity, insurer</span></legend>
          <LeadFilters value={f.lead} onChange={(lead) => setF((x) => ({ ...x, lead }))} columns={2} idPrefix="lg"
            equipmentOptions={equipmentOptions} insurerSuggestions={insurerSuggestions} />
        </fieldset>

        <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-4">
          <Field label="Leads per run" hint={`At least ${MIN_BATCH} when that many match`}><Select value={f.batchSize} onChange={set('batchSize')}>{BATCH.map((v) => <option key={v} value={v}>{v}</option>)}</Select></Field>
          <Field label="Minimum lead score" hint="0–100: Need, Fit, Reachability and Quality. Tier A is 75+, tier B 55–74."><Select value={f.minScore} onChange={set('minScore')}>{SCORES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
          <Field label="Pipeline stage"><Select value={f.stageKey} onChange={set('stageKey')}><option value="lead">Lead</option><option value="prospecting">Prospecting</option></Select></Field>
          <Field label="Add to prospect list">
            <Select value={f.listId} onChange={set('listId')}>
              <option value="">No list</option>
              {(lists.data?.items || []).map((l) => <option key={l.id} value={l.id}>{l.name} ({l.count})</option>)}
              <option value="__new">New list…</option>
            </Select>
          </Field>
          <Field label="Enroll in sequence" hint="New leads start the sequence right away">
            <Select value={f.sequenceId} onChange={set('sequenceId')}>
              <option value="">No sequence</option>
              {(sequences.data?.items || []).filter((x) => x.active || x.id === f.sequenceId).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </Select>
          </Field>
          {f.listId === '__new' && <Field label="New list name" className="sm:col-span-2"><Input value={f.newListName} onChange={set('newListName')} placeholder={`${f.name || 'Generator'} leads`} maxLength={80} /></Field>}
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-surface-2 px-4 py-3">
          <Switch checked={f.autoRun} disabled={!entitlements.autoRun} onChange={(v) => setF((x) => ({ ...x, autoRun: v }))} label="Run on a schedule" />
          {f.autoRun && <Select value={f.frequency} onChange={set('frequency')} className="w-32"><option value="daily">Daily</option><option value="weekly">Weekly</option></Select>}
          <span className="text-xs text-muted">
            {entitlements.autoRun ? 'New leads arrive automatically and you get a notification. Calls are never placed for you.'
              : <>Scheduled runs are part of paid plans. <Link to="/app/billing" className="text-brand-700 underline-offset-2 hover:underline dark:text-brand-300">See plans</Link></>}
          </span>
        </div>
      </form>

      {preview && (
        <div ref={previewRef} className="mt-6 scroll-mt-4 border-t border-line pt-5">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-medium">Preview · {preview.items.length} new match{preview.items.length === 1 ? '' : 'es'} on the first page</h3>
            <span className="text-xs text-muted">
              {preview.scanned} scanned · {preview.skipped} already in CRM · {preview.belowScore} below score{preview.inactiveAuthority ? ` · ${inactiveText(preview.inactiveAuthority)}` : ''}{exclusionText(preview) ? ` · ${exclusionText(preview)}` : ''} · {preview.source}
            </span>
          </div>
          {preview.note && <p className="mb-2 text-xs text-muted">{preview.note}</p>}
          {preview.authorityError ? (
            <p role="alert" className="flex items-start gap-2 rounded-lg border border-c-amber/30 bg-c-amber-soft px-3 py-2 text-sm"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-c-amber" aria-hidden />{preview.authorityError}</p>
          ) : (
            <DataTable dense rows={[...preview.items].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).map((r) => ({ ...r, id: r.dotNumber }))}
              empty={<p className="py-6 text-center text-sm text-muted">No new carriers match. Add states or loosen the filters.</p>}
              columns={[
                { key: 'score', header: 'Lead', render: (r) => <span title={(r.scoreReasons || []).join(', ')}><TierBadge tier={r.tier} score={r.score} /></span> },
                { key: 'companyName', header: 'Carrier', render: (r) => (
                  <div className="min-w-48">
                    <div className="font-medium">{r.companyName}</div>
                    <div className="font-mono text-xs text-muted">USDOT {r.dotNumber}{r.mcNumber ? ` · MC ${r.mcNumber}` : ''}</div>
                    <SignalChips signals={r.signals} max={5} className="mt-1" />
                  </div>
                ) },
                { key: 'state', header: 'Location', render: (r) => [r.city, r.state].filter(Boolean).join(', ') },
                { key: 'fleetSize', header: 'Trucks', render: (r) => <span className="tabular">{r.fleetSize ?? '—'}</span> },
                { key: 'authorityStatus', header: 'Authority', render: (r) => <AuthorityBadge status={r.authorityStatus} detail={r.operatingStatus} /> },
                { key: 'phone', header: 'Phone', render: (r) => (r.cellPhone || r.phone ? phoneFmt(r.cellPhone || r.phone) : '—') },
                { key: 'check', header: <span className="sr-only">Carrier check</span>, className: 'text-right', render: (r) => <FmcsaProfileButton dot={r.dotNumber} /> },
              ]} />
          )}
        </div>
      )}
    </Modal>
  );
}

/**
 * Status, counts and the server's message for one run. The message says what happened: every matching carrier checked
 * (with the counts, so they are not repeated here), or how many carriers this run read and that the next run continues.
 * A second line lists the other reasons carriers were left out (shared contact, unsafe rating, out of service...).
 */
export function RunSummary({ run }) {
  const [color, text] = STATUS[run.status] || STATUS.ok;
  const counts = run.status !== 'exhausted' && run.status !== 'error' && run.scanned > 0;
  const extra = counts ? exclusionText(run.exclusions) : '';
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Badge color={color}>{text}</Badge>
        {counts && <span className="text-muted">{num(run.scanned)} carriers read · {num(run.skipped)} already in CRM · {num(run.belowScore)} below score{run.inactiveAuthority ? ` · ${inactiveText(num(run.inactiveAuthority))}` : ''}</span>}
      </div>
      {extra && <p className="-mt-2 mb-4 text-xs text-muted">Also left out: {extra}</p>}
      {run.message && <p className="mb-4 text-sm text-fg-2">{run.message}</p>}
    </>
  );
}

function RunResult({ result, onClose }) {
  const [enrolling, setEnrolling] = useState(false);
  const ids = result.run.carrierIds || result.carriers.map((c) => c.id);
  // A generator linked to a sequence enrolls its leads itself; otherwise offer it here.
  const enrolledAlready = /Enrolled \d+ in "/.test(result.run.message || '');
  const rows = [...result.carriers].sort((a, b) => (b.leadScore ?? -1) - (a.leadScore ?? -1));
  return (
    <Modal open onClose={onClose} size="lg" title={`${result.run.created} new lead${result.run.created === 1 ? '' : 's'}`}
      footer={<>
        {ids.length > 0 && !enrolledAlready && <Button variant="secondary" icon={ListOrdered} onClick={() => setEnrolling(true)}>Enroll these {ids.length} lead{ids.length === 1 ? '' : 's'}</Button>}
        {result.run.created > 0 && <Button variant="secondary" to="/app/prospecting">Open call queue</Button>}
        <Button onClick={onClose}>Done</Button>
      </>}>
      <EnrollModal open={enrolling} carrierIds={ids} onClose={() => setEnrolling(false)} />
      <RunSummary run={result.run} />
      {rows.length > 0 && (
        <DataTable dense rows={rows} columns={[
          { key: 'leadScore', header: 'Lead', render: (c) => <TierBadge tier={c.leadTier} score={c.leadScore} /> },
          { key: 'companyName', header: 'Carrier', render: (c) => (
            <div className="min-w-44">
              <Link to={`/app/carriers/${c.id}`} className="font-medium hover:underline">{c.companyName}</Link>
              <SignalChips signals={c.leadSignals} max={4} className="mt-1" />
            </div>
          ) },
          { key: 'dotNumber', header: 'USDOT', render: (c) => <span className="font-mono text-xs">{c.dotNumber}</span> },
          { key: 'state', header: 'Location', render: (c) => [c.city, c.state].filter(Boolean).join(', ') },
          { key: 'fleetSize', header: 'Trucks', render: (c) => <span className="tabular">{c.fleetSize ?? '—'}</span> },
          { key: 'authorityStatus', header: 'Authority', render: (c) => <AuthorityBadge status={c.authorityStatus} detail={c.operatingStatus} /> },
          { key: 'priority', header: 'Priority', render: (c) => (c.priority >= 2 ? <Badge color="brand">Hot</Badge> : c.priority === 1 ? <Badge color="green">High</Badge> : <span className="text-muted">Normal</span>) },
          { key: 'check', header: <span className="sr-only">Carrier check</span>, className: 'text-right', render: (c) => <FmcsaProfileButton dot={c.dotNumber} /> },
        ]} />
      )}
    </Modal>
  );
}

/**
 * Quick search right on the page: pick states and a fleet size, click, and the leads land in the CRM. Nothing to name or
 * save first. The server keeps the last search (`quick`), so the card opens with the same filters, and a second click
 * with the same filters continues where the last one stopped.
 */
function FindLeads({ quick, equipmentOptions, leftThisMonth, onFound, onMore }) {
  const [f, setF] = useState(() => (quick ? toForm(quick) : BLANK));
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));
  const find = useApiMutation((body) => api.post('/api/lead-generators/find', body), {
    invalidate: [['lead-generators'], ['carriers'], ['pipeline'], ['prospecting'], ['billing']],
    onSuccess: onFound,
  });
  const none = leftThisMonth === 0;
  return (
    <Card title="Quick search" actions={<Button size="sm" variant="ghost" icon={SlidersHorizontal} onClick={() => onMore(f)}>More filters and schedule</Button>}>
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); find.mutate({ criteria: criteriaOf(f), batchSize: Number(f.batchSize), minScore: Number(f.minScore), stageKey: 'lead' }); }}>
        <StatePicker value={f.states} onChange={(states) => setF((x) => ({ ...x, states }))} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Fleet up to"><Select value={f.maxPowerUnits} onChange={set('maxPowerUnits')}>{FLEET.map((v) => <option key={v} value={v}>{v ? `${v} truck${v === '1' ? '' : 's'}` : 'Any'}</option>)}</Select></Field>
          <Field label="Authority newer than"><Select value={f.authorityAgeMaxMonths} onChange={set('authorityAgeMaxMonths')}>{AGE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
          <Field label="How many"><Select value={f.batchSize} onChange={set('batchSize')}>{BATCH.map((v) => <option key={v} value={v}>{v}</option>)}</Select></Field>
          <div className="flex items-end pb-2"><Checkbox label="Has MC authority" checked={f.requireMc} onChange={set('requireMc')} /></div>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-[13px] font-medium">Equipment <span className="font-normal text-muted">{f.lead.equipment.length ? 'matches any selected' : 'optional'}</span></legend>
          <EquipmentChips value={f.lead.equipment} options={equipmentOptions} onChange={(equipment) => setF((x) => ({ ...x, lead: { ...x.lead, equipment } }))} />
        </fieldset>
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <Button type="submit" icon={Search} loading={find.isPending} disabled={!f.states.length || none}>Find leads</Button>
          <p className="text-xs text-muted">
            {none ? 'Your plan’s leads for this month are used up.'
              : find.isPending ? 'Reading the FMCSA Census and checking authority. This can take a minute.'
                : 'New carriers are added to your CRM as leads, scored and without duplicates. Nobody is called or emailed.'}
          </p>
        </div>
      </form>
    </Card>
  );
}

function GeneratorCard({ g, cargoLabels, entitlements, onEdit, onRun, running, playbookTitles = {} }) {
  const confirm = useConfirm();
  const c = g.criteria;
  const books = playbookKeys(c).map((k) => playbookTitles[k] || k);
  const toggleAuto = useApiMutation((autoRun) => api.patch(`/api/lead-generators/${g.id}`, { autoRun }), {
    invalidate: [['lead-generators']], success: (_, v) => (v ? 'Scheduled runs on' : 'Scheduled runs off'),
  });
  const del = useApiMutation(() => api.del(`/api/lead-generators/${g.id}`), { invalidate: [['lead-generators'], ['billing']], success: 'Generator deleted' });
  const last = g.lastRun;
  const [color, text] = last ? STATUS[last.status] || STATUS.ok : [];
  return (
    <Card className="flex flex-col" bodyClass="flex flex-1 flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium">{g.name}</h3>
          <p className="mt-0.5 text-[13px] text-fg-2">{c.states.join(', ')}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="sm" icon={Pencil} onClick={onEdit} aria-label={`Edit ${g.name}`} />
          <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete ${g.name}`} loading={del.isPending}
            onClick={async () => { if (await confirm({ title: `Delete ${g.name}?`, message: 'Leads it already created stay in your CRM.', confirmLabel: 'Delete', danger: true })) del.mutate(); }} />
        </div>
      </div>
      <dl className="grid grid-cols-[80px_1fr] gap-x-4 gap-y-1.5 text-[13px]">
        {books.length > 0 && <><dt className="text-muted">{books.length === 1 ? 'Playbook' : 'Playbooks'}</dt><dd className="truncate" title={books.join(', ')}>{books.join(', ')}</dd></>}
        <dt className="text-muted">Fleet</dt><dd>{fleetText(c)}</dd>
        <dt className="text-muted">Authority</dt><dd>{ageText(c)}</dd>
        <dt className="text-muted">Cargo</dt><dd className="truncate" title={(c.cargo || []).map((k) => cargoLabels[k]).join(', ')}>{c.cargo?.length ? c.cargo.map((k) => cargoLabels[k] || k).join(', ') : 'Any'}</dd>
        <dt className="text-muted">Requires</dt><dd>{[c.requirePhone && 'phone', c.requireEmail && 'email', c.requireMc && 'MC', c.activeOnly !== false && 'active authority'].filter(Boolean).join(', ') || 'Nothing'}</dd>
        <dt className="text-muted">Each run</dt><dd>{g.batchSize} leads · score {g.minScore}+ · {label(g.stageKey)}</dd>
        <dt className="text-muted">List</dt><dd className="truncate">{g.list?.name || 'None'}</dd>
        <dt className="text-muted">Sequence</dt><dd className="truncate">{g.sequence ? <Link to={`/app/sequences/${g.sequence.id}`} className="hover:underline">{g.sequence.name}</Link> : 'None'}</dd>
      </dl>
      <div className="mt-auto space-y-3 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          {last ? <span className="flex min-w-0 items-center gap-2"><Badge color={color}>{text}</Badge><span className="truncate text-muted">{last.created} added {relative(last.createdAt)}</span></span>
            : <span className="text-muted">Not run yet</span>}
          {g.autoRun && g.nextRunAt && <span className="shrink-0 text-xs text-muted" title={dateTime(g.nextRunAt)}>Next {relative(g.nextRunAt)}</span>}
        </div>
        <div className="flex items-center justify-between gap-3">
          <Switch checked={g.autoRun} disabled={!entitlements.autoRun || toggleAuto.isPending} onChange={(v) => toggleAuto.mutate(v)} label={<span className="text-[13px]">{g.autoRun ? `Runs ${g.frequency}` : 'Manual'}</span>} />
          <Button size="sm" icon={Play} loading={running} onClick={onRun}>Run now</Button>
        </div>
      </div>
    </Card>
  );
}

export default function LeadGenerator() {
  const [editing, setEditing] = useState(null); // null | 'new' | generator | { initial } (filters from Find leads)
  const [result, setResult] = useState(null);
  const [runningId, setRunningId] = useState(null);
  const q = useQuery({ queryKey: ['lead-generators'], queryFn: () => api.get('/api/lead-generators') });
  const runs = useQuery({ queryKey: ['lead-generators', 'runs'], queryFn: () => api.get('/api/lead-generators/runs') });
  const toast = useToast();
  const run = useApiMutation((id) => api.post(`/api/lead-generators/${id}/run`), {
    invalidate: [['lead-generators'], ['carriers'], ['pipeline'], ['prospecting'], ['billing']],
    onSuccess: (d) => { setRunningId(null); setResult(d); },
    onError: (e) => { setRunningId(null); toast.error(e); },
  });
  const start = (id) => { setRunningId(id); run.mutate(id); };

  const ent = q.data?.entitlements;
  const atLimit = ent && ent.maxGenerators >= 0 && ent.generators >= ent.maxGenerators;
  const cargoOptions = q.data?.cargoOptions || [];
  const cargoLabels = Object.fromEntries(cargoOptions.map((o) => [o.value, o.label]));
  const playbooks = q.data?.playbooks || [];
  const playbookTitles = Object.fromEntries(playbooks.map((p) => [p.key, p.title]));

  return (
    <div>
      <LeadTabs />
      <PageHeader title="Find leads"
        subtitle="Pick states and a fleet size, and fresh, scored carriers from the FMCSA Census land in your CRM and call queue"
        actions={<Button variant="secondary" icon={Plus} disabled={!ent || atLimit} title={atLimit ? 'Your plan’s generator limit is reached' : undefined} onClick={() => setEditing('new')}>New generator</Button>} />

      <QueryState query={q}>
        {(d) => (
          <div className="space-y-6">
            <Card bodyClass="grid gap-5 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
              <Meter name="Leads generated this month" used={d.entitlements.usedThisMonth} limit={d.entitlements.monthlyLimit} />
              <Meter calm name="Generator profiles" used={d.entitlements.generators} limit={d.entitlements.maxGenerators} />
              <div className="flex items-center gap-3 text-[13px] sm:justify-end">
                <span className="text-fg-2">{d.entitlements.planName} plan · scheduled runs {d.entitlements.autoRun ? 'included' : 'not included'}</span>
                {!d.entitlements.autoRun && <Button size="sm" variant="secondary" to="/app/billing">Upgrade</Button>}
              </div>
            </Card>

            <FindLeads quick={d.quick} equipmentOptions={d.equipmentOptions} onFound={setResult}
              leftThisMonth={d.entitlements.monthlyLimit < 0 ? -1 : Math.max(0, d.entitlements.monthlyLimit - d.entitlements.usedThisMonth)}
              onMore={(f) => setEditing({ initial: f })} />

            {d.items.length === 0 ? (
              <Card>
                <EmptyState icon={Crosshair} title="No saved generators"
                  action={<Button variant="secondary" icon={Plus} disabled={atLimit} onClick={() => setEditing('new')}>Create your first generator</Button>}>
                  A generator is a saved search you run again with one click, or on a schedule. Start from a playbook, send the leads to a prospect list or enroll them in a sequence. Every search skips carriers already in your CRM, likely served by another dispatcher or without active operating authority (FMCSA licensing).
                </EmptyState>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {d.items.map((g) => (
                  <GeneratorCard key={g.id} g={g} cargoLabels={cargoLabels} entitlements={d.entitlements} playbookTitles={playbookTitles}
                    onEdit={() => setEditing(g)} onRun={() => start(g.id)} running={runningId === g.id} />
                ))}
              </div>
            )}

            <Card title="Run history">
              <QueryState query={runs}>
                {(r) => (
                  <DataTable dense rows={r.items} empty={<p className="py-6 text-center text-sm text-muted">Runs appear here after you run a generator.</p>}
                    columns={[
                      { key: 'createdAt', header: 'When', render: (x) => <span title={dateTime(x.createdAt)}>{relative(x.createdAt)}</span> },
                      { key: 'generatorName', header: 'Generator' },
                      { key: 'trigger', header: 'Trigger', render: (x) => <span className="text-muted">{x.trigger === 'scheduled' ? 'Scheduled' : 'Manual'}</span> },
                      { key: 'status', header: 'Status', render: (x) => { const [c, t] = STATUS[x.status] || STATUS.ok; return <Badge color={c}>{t}</Badge>; } },
                      { key: 'created', header: 'Added', render: (x) => <span className="tabular">{x.created}</span> },
                      { key: 'scanned', header: 'Scanned', render: (x) => <span className="tabular text-muted">{x.scanned}</span> },
                      { key: 'message', header: 'Note', render: (x) => <span className="block max-w-md truncate text-xs text-muted" title={[x.message, exclusionText(x.exclusions) && `Also left out: ${exclusionText(x.exclusions)}`].filter(Boolean).join(' ')}>{x.message || '—'}</span> },
                    ]} />
                )}
              </QueryState>
            </Card>
          </div>
        )}
      </QueryState>

      {editing && ent && (
        <GeneratorEditor generator={editing === 'new' || editing.initial ? null : editing} initial={editing.initial} cargoOptions={cargoOptions} entitlements={ent} onClose={() => setEditing(null)}
          playbooks={playbooks} equipmentOptions={q.data?.equipmentOptions} insurerSuggestions={q.data?.insurerSuggestions || []} />
      )}
      {result && <RunResult result={result} onClose={() => setResult(null)} />}
    </div>
  );
}
