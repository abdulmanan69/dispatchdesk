import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellOff, Check, CheckCheck, CornerUpLeft, Hash, X, Lock, MessageCircle, Plus, Search, Send, Settings2, Smile, Trash2, Trophy, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { errorToast, useApiMutation } from '../../lib/hooks.js';
import { useToast } from '../../components/Toast.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_LABEL } from '../../lib/teamAreas.js';
import { Avatar, Button, Checkbox, EmptyState, ErrorState, Field, IconButton, Input, Loading, PageHeader, cx } from '../../components/ui.jsx';
import { Modal } from '../../components/Modal.jsx';

/** While the tab is open the list of channels and the open conversation refresh on their own. */
const LIST_EVERY = 10_000;
/** The open conversation asks only for what is new every two seconds, and reads itself in full every half minute. */
const THREAD_EVERY = 30_000;
const NEWS_EVERY = 2_000;
/** The writer can delete a message for everyone this long after sending it. */
const DELETE_ALL_MS = 15 * 60_000;
/** While you write, the page tells the server at most this often. */
const TYPING_EVERY = 3_000;
const STATS_EVERY = 5 * 60_000;

/** Ready lines: type / or \ and the first letters, then Enter. The text lands in the box, so it can be changed before it goes. */
const SHORTCUTS = [
  { key: 'hi', text: 'Hi team 👋' },
  { key: 'onit', text: 'On it 👍' },
  { key: 'done', text: 'Done ✅' },
  { key: 'thanks', text: 'Thank you 🙏' },
  { key: 'brb', text: 'Back in a few minutes.' },
  { key: 'call', text: 'On a call. I will reply right after.' },
  { key: 'signed', text: 'Carrier signed ✅ Sending it to dispatch.' },
  { key: 'assigned', text: 'Assigned. The carrier is with its dispatcher now.' },
  { key: 'update', text: 'Any update on this one?' },
  { key: 'eta', text: 'What is the ETA?' },
  { key: 'booked', text: 'Load booked 🚚' },
  { key: 'delivered', text: 'Delivered 📦' },
];

const EMOJI = [
  ['Reactions', ['👍', '👎', '👏', '🙏', '🙌', '💪', '👀', '🤝', '✅', '❌', '⚠️', '❓', '🔥', '🎉', '💯', '⭐']],
  ['Faces', ['😀', '😄', '😂', '🙂', '😉', '😎', '🤔', '😅', '😬', '😴', '😢', '😡', '🥳', '🤯', '🫡', '👋']],
  ['Work', ['🚚', '🚛', '📦', '📍', '🗺️', '⛽', '📞', '📧', '📝', '📄', '💵', '💰', '📈', '⏰', '📅', '🏆']],
];

const clock = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function dayLabel(d) {
  const day = new Date(d);
  const today = new Date();
  const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return 'Today';
  if (day.toDateString() === y.toDateString()) return 'Yesterday';
  return day.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
}
/** "today at 4:12 PM", "yesterday at 9:03 AM", "Dec 21 at 2:40 PM". */
function lastSeen(d) {
  const label = dayLabel(d);
  const day = label === 'Today' || label === 'Yesterday' ? label.toLowerCase() : new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${day} at ${clock(d)}`;
}
const presence = (p) => (p?.online ? 'Online' : p?.seenAt ? `Last seen ${lastSeen(p.seenAt)}` : 'Has not opened the app yet');
const at = (d) => (d ? new Date(d).getTime() : 0);
/** How far one of your messages got: 'sent', 'delivered' (it reached everyone's open app) or 'read' (everyone read it). */
function tickOf(m, receipts) {
  if (!receipts?.length) return 'sent';
  const t = at(m.createdAt);
  if (receipts.every((x) => at(x.readAt) >= t)) return 'read';
  return receipts.every((x) => at(x.readAt) >= t || at(x.seenAt) >= t) ? 'delivered' : 'sent';
}
const TICK_LABEL = { sent: 'Sent', delivered: 'Delivered', read: 'Read' };
const shortWhen = (d) => (new Date(d).toDateString() === new Date().toDateString() ? clock(d) : new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' }));

/** Team chat: one channel for everyone, one per side (sales, dispatch) and private messages between members. */
export default function TeamChat() {
  const { user } = useAuth();
  if (!user.team) {
    return (
      <div className="space-y-5">
        <PageHeader title="Team chat" subtitle="Talk with your salespeople and dispatchers without leaving the CRM." />
        <div className="rounded-2xl border border-line bg-surface">
          <EmptyState icon={MessageCircle} title="Team chat needs a team" action={<Button to="/app/team" icon={Users}>Open Team</Button>}>
            Create a team or accept an invitation on the Team page. Chat opens for every member as soon as they join.
          </EmptyState>
        </div>
      </div>
    );
  }
  return <Chat />;
}

function Chat() {
  const [params, setParams] = useSearchParams();
  const [find, setFind] = useState('');
  const [group, setGroup] = useState(null); // null, 'new' or the group channel being changed
  const [perm, setPerm] = useState(() => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission));
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['team-chat', 'channels'], queryFn: () => api.get('/api/team-chat/channels'), refetchInterval: LIST_EVERY });
  const channels = useMemo(() => list.data?.channels || [], [list.data]);
  const active = channels.find((c) => c.id === params.get('c')) || channels[0] || null;
  const open = (id) => setParams(id === channels[0]?.id ? {} : { c: id }, { replace: true });

  if (list.isLoading) return <Loading />;
  if (list.isError) return <ErrorState error={list.error} onRetry={list.refetch} />;

  const q = find.trim().toLowerCase();
  const groups = channels.filter((c) => c.kind === 'group');
  const everyone = channels.filter((c) => c.kind === 'direct');
  const askAlerts = () => Notification.requestPermission().then(setPerm).catch(() => {});
  const groupDone = (id) => { setGroup(null); qc.invalidateQueries({ queryKey: ['team-chat', 'channels'] }); if (id !== undefined) setParams(id ? { c: id } : {}, { replace: true }); };
  const people = channels.filter((c) => c.kind === 'direct' && (!q || c.name.toLowerCase().includes(q)));

  return (
    <div className="space-y-5">
      <PageHeader title="Team chat" subtitle="Only the members of your team read these messages."
        actions={perm === 'default' ? <Button variant="secondary" size="sm" icon={Bell} onClick={askAlerts}>Turn on notifications</Button>
          : perm === 'granted' ? <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Bell className="size-3.5" aria-hidden />Notifications are on</span>
            : perm === 'denied' ? <span className="inline-flex items-center gap-1.5 text-xs text-muted"><BellOff className="size-3.5" aria-hidden />Notifications are blocked in this browser</span> : null} />
      <div className="grid h-[calc(100dvh-13.5rem)] min-h-[26rem] overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className={cx('min-h-0 flex-col border-line md:flex md:border-r', params.get('c') ? 'hidden' : 'flex')} aria-label="Conversations">
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            <div className="flex items-center justify-between px-2 pb-1 pt-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Channels and groups</p>
              <IconButton icon={Plus} label="New group" className="size-7" onClick={() => setGroup('new')} />
            </div>
            {groups.map((c) => <ChannelRow key={c.id} c={c} active={active?.id === c.id} onOpen={open} />)}
            <p className="px-2 pb-1 pt-4 text-[11px] font-medium uppercase tracking-wide text-muted">People</p>
            {channels.filter((c) => c.kind === 'direct').length > 6 && (
              <label className="mx-1 mb-1 flex h-8 items-center gap-2 rounded-lg border border-line px-2 text-sm">
                <Search className="size-3.5 text-muted" aria-hidden />
                <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a teammate" aria-label="Find a teammate" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" />
              </label>
            )}
            {people.map((c) => <ChannelRow key={c.id} c={c} active={active?.id === c.id} onOpen={open} />)}
            {!people.length && <p className="px-2 py-2 text-xs text-muted">{q ? 'Nobody by that name.' : 'Invite people on the Team page to message them here.'}</p>}
          </div>
        </aside>
        {active
          ? <Thread key={active.id} channel={active} me={list.data.me} onBack={() => setParams({}, { replace: true })} showBack={!!params.get('c')} onGroup={() => setGroup(active)} />
          : <div className="hidden items-center justify-center text-sm text-muted md:flex">Pick a conversation.</div>}
      </div>
      {group && <GroupDialog group={group === 'new' ? null : group} people={everyone} onClose={() => setGroup(null)} onDone={groupDone} />}
    </div>
  );
}

/** Make a group, or change one: its name and who is in it. Everyone in a group can leave it. */
function GroupDialog({ group, people, onClose, onDone }) {
  const [name, setName] = useState(group?.name || '');
  const [picked, setPicked] = useState(() => new Set(group ? group.memberIds : []));
  const edits = !group || group.canManage;
  const toggle = (id) => setPicked((old) => { const next = new Set(old); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const ids = people.filter((p) => picked.has(p.userId)).map((p) => p.userId);
  const save = useApiMutation(() => (group ? api.patch(`/api/team-chat/groups/${group.groupId}`, { name: name.trim(), memberIds: ids }) : api.post('/api/team-chat/groups', { name: name.trim(), memberIds: ids })), {
    success: group ? 'Group saved' : 'Group created', onSuccess: (d) => onDone(group ? undefined : d.group.channel),
  });
  const leave = useApiMutation(() => api.post(`/api/team-chat/groups/${group.groupId}/leave`), { success: 'You left the group', onSuccess: () => onDone(null) });
  const remove = useApiMutation(() => api.del(`/api/team-chat/groups/${group.groupId}`), { success: 'Group deleted', onSuccess: () => onDone(null) });
  const [sure, setSure] = useState(false);
  return (
    <Modal open onClose={onClose} title={group ? 'Group info' : 'New group'} size="sm"
      footer={<>
        {group && <Button variant="ghost" loading={leave.isPending} onClick={() => leave.mutate()}>Leave group</Button>}
        {group?.canManage && (sure
          ? <Button variant="danger" loading={remove.isPending} onClick={() => remove.mutate()}>Delete for everyone</Button>
          : <Button variant="ghost" onClick={() => setSure(true)}>Delete group</Button>)}
        {edits && <Button loading={save.isPending} disabled={!name.trim() || !ids.length} onClick={() => save.mutate()}>{group ? 'Save' : 'Create group'}</Button>}
      </>}>
      <div className="space-y-4">
        {edits
          ? <Field label="Group name"><Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="For example: Georgia reefers" /></Field>
          : <p className="text-sm font-medium">{group.name}</p>}
        <div>
          <p className="pb-1.5 text-[13px] font-medium">{edits ? 'Who is in it' : 'People in this group'}</p>
          <ul className="max-h-64 space-y-0.5 overflow-y-auto">
            {edits && <li className="flex items-center gap-2 px-1 py-1 text-sm text-muted"><Checkbox checked disabled readOnly label="You" /></li>}
            {people.filter((p) => edits || picked.has(p.userId)).map((p) => (
              <li key={p.userId} className="flex items-center gap-2 px-1 py-1">
                {edits ? <Checkbox checked={picked.has(p.userId)} onChange={() => toggle(p.userId)} label={p.name} /> : <span className="text-sm">{p.name}</span>}
                <span className="text-xs text-muted">{ROLE_LABEL[p.role] || ''}</span>
              </li>
            ))}
            {!edits && <li className="px-1 py-1 text-sm">You</li>}
          </ul>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-muted"><Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />Only the people in a group read its messages. The owner and managers do not, unless they are in it.</p>
        {sure && <p className="text-xs text-red-600 dark:text-red-400">Deleting removes the group and all its messages for everyone. This cannot be undone.</p>}
      </div>
    </Modal>
  );
}

function ChannelRow({ c, active, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(c.id)} aria-current={active ? 'true' : undefined}
      className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-ui', active ? 'bg-brand-600/10' : 'hover:bg-surface-2')}>
      {c.kind === 'group'
        ? <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600/12 text-brand-700 dark:text-brand-300">{c.custom ? <Users className="size-4" aria-hidden /> : <Hash className="size-4" aria-hidden />}</span>
        : (
          <span className="relative shrink-0">
            <Avatar name={c.name} src={c.avatarUrl} size={32} />
            {c.online && <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface bg-emerald-500" aria-label="Online" />}
          </span>
        )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className={cx('min-w-0 flex-1 truncate text-sm', c.unread ? 'font-semibold' : 'font-medium')}>{c.name}</span>
          {c.last && <span className="shrink-0 text-[11px] text-muted">{shortWhen(c.last.at)}</span>}
        </span>
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-xs text-muted">
            {c.last ? `${c.last.mine ? 'You' : c.kind === 'group' ? c.last.name.split(' ')[0] : ''}${c.last.mine || c.kind === 'group' ? ': ' : ''}${c.last.body}` : c.kind === 'group' ? c.hint : ROLE_LABEL[c.role] || 'No messages yet'}
          </span>
          {c.unread > 0 && <span className="min-w-5 shrink-0 rounded-full bg-brand-600 px-1.5 text-center text-[11px] font-medium leading-5 text-white" aria-label={`${c.unread} unread`}>{c.unread > 99 ? '99+' : c.unread}</span>}
        </span>
      </span>
    </button>
  );
}

/** Numbers for the people who run the team: the owner, managers and team leads. Read once, then every five minutes. */
function useTeamNumbers(role) {
  const leads = ['owner', 'manager', 'sales_lead', 'dispatch_lead'].includes(role);
  const q = useQuery({
    queryKey: ['team', 'overview', 'week'], queryFn: () => api.get('/api/teams/overview', { range: 'week' }),
    enabled: leads, staleTime: STATS_EVERY, refetchInterval: STATS_EVERY, refetchOnWindowFocus: false, retry: false,
  });
  return useMemo(() => {
    const d = q.data;
    if (!d) return null;
    const by = (pick) => [...d.rows].map((r) => ({ name: r.name, n: pick(r) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    const signed = by((r) => r.sales.signed);
    const handed = by((r) => r.sales.handed);
    const received = by((r) => r.dispatch.received);
    const dials = by((r) => r.sales.dials);
    return { signedTotal: d.totals.signed, transferred: d.transferred || 0, toAssign: d.toAssign || 0, signed, handed, received, dials, board: signed.length ? signed : dials, boardBy: signed.length ? 'signed' : 'dials' };
  }, [q.data]);
}

const rank = (rows, unit) => rows.slice(0, 5).map((x, i) => `${i + 1}. ${x.name}: ${x.n}${unit ? ` ${unit}` : ''}`).join('\n');
/** Shortcuts that write the team numbers into the message box. Only the people who see those numbers get them. */
function numberShortcuts(n) {
  if (!n) return [];
  return [
    { key: 'leaderboard', hint: 'Top of the team, last 7 days', text: n.board.length ? `Leaderboard, last 7 days (${n.boardBy === 'signed' ? 'carriers signed' : 'dials'})\n${rank(n.board)}` : 'Leaderboard, last 7 days: nothing on the board yet.' },
    { key: 'sales', hint: 'Carriers signed, last 7 days', text: `Carriers signed, last 7 days: ${n.signedTotal}${n.signed.length ? `\n${rank(n.signed)}` : ''}` },
    { key: 'transfers', hint: 'Transfers to dispatch, last 7 days', text: `Transfers to dispatch, last 7 days: ${n.transferred}. Waiting to assign: ${n.toAssign}.${n.received.length ? `\nReceived\n${rank(n.received)}` : ''}` },
  ];
}

function TeamNumbers({ n }) {
  const [open, setOpen] = useState(false);
  const top = n.board[0];
  return (
    <div className="border-b border-line">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-xs">
        <span className="text-muted">Last 7 days</span>
        <span><span className="tabular font-semibold">{n.signedTotal}</span> <span className="text-muted">signed</span></span>
        <span><span className="tabular font-semibold">{n.transferred}</span> <span className="text-muted">transfers to dispatch</span></span>
        <span><span className="tabular font-semibold">{n.toAssign}</span> <span className="text-muted">waiting to assign</span></span>
        {top && <span className="inline-flex min-w-0 items-center gap-1"><Trophy className="size-3.5 shrink-0 text-signal-500" aria-hidden /><span className="truncate font-medium">{top.name}</span></span>}
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="ml-auto rounded-md px-1.5 py-0.5 font-medium text-brand-700 transition-ui hover:bg-surface-2 dark:text-brand-300">
          {open ? 'Hide leaderboard' : 'Leaderboard'}
        </button>
      </div>
      {open && (
        <div className="grid gap-4 px-4 pb-3 text-xs sm:grid-cols-3">
          <Board title={n.boardBy === 'signed' ? 'Carriers signed' : 'Dials'} rows={n.board} />
          <Board title="Handed to dispatch" rows={n.handed} />
          <Board title="Received from sales" rows={n.received} />
        </div>
      )}
    </div>
  );
}

function Board({ title, rows }) {
  return (
    <div>
      <p className="pb-1 font-medium text-muted">{title}</p>
      {rows.length ? (
        <ol className="space-y-0.5">
          {rows.slice(0, 5).map((x, i) => (
            <li key={x.name + i} className="flex items-baseline gap-2"><span className="w-4 tabular text-muted">{i + 1}</span><span className="min-w-0 flex-1 truncate">{x.name}</span><span className="tabular font-medium">{x.n}</span></li>
          ))}
        </ol>
      ) : <p className="text-muted">Nothing yet</p>}
    </div>
  );
}

/** One message. Memoized, so typing in the box does not draw the whole conversation again. */
const Message = memo(function Message({ m, mine, joined, newDay, onDelete, tick, onInfo, onReply }) {
  return (
    <li>
      {newDay && <p className="my-3 flex items-center gap-3 text-[11px] font-medium text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{dayLabel(m.createdAt)}</p>}
      <div className={cx('group flex gap-2.5 rounded-lg px-1.5 hover:bg-surface-2/60', joined ? 'py-0.5' : 'pb-0.5 pt-2', m.sending && 'opacity-60')}>
        <div className="w-8 shrink-0">{!joined && <Avatar name={m.name} src={m.avatarUrl} size={32} />}</div>
        <div className="min-w-0 flex-1">
          {!joined && <p className="text-[13px]"><span className="font-semibold">{mine ? 'You' : m.name}</span> <span className="text-[11px] text-muted">{m.sending ? 'Sending' : clock(m.createdAt)}</span></p>}
          {m.reply && (
            <p className="mb-0.5 mt-0.5 truncate border-l-2 border-brand-600/60 pl-2 text-xs text-muted">
              {m.reply.gone ? 'Deleted message' : <><span className="font-medium text-fg-2">{m.reply.name}</span>{`: ${m.reply.body}`}</>}
            </p>
          )}
          <p className="whitespace-pre-wrap break-words text-sm text-fg-2">{m.body}</p>
        </div>
        {!m.sending && <IconButton icon={CornerUpLeft} label="Reply" className="opacity-0 focus:opacity-100 group-hover:opacity-100" onClick={() => onReply(m)} />}
        {!m.sending && <IconButton icon={Trash2} label="Delete this message" className="opacity-0 focus:opacity-100 group-hover:opacity-100" onClick={() => onDelete(m)} />}
        {mine && !m.sending && tick && (
          <button type="button" onClick={() => onInfo(m)} aria-label={`${TICK_LABEL[tick]}. Message info`} title={`${TICK_LABEL[tick]}. Click for message info`}
            className={cx('mt-0.5 inline-flex size-6 shrink-0 items-center justify-center self-end rounded-md transition-ui hover:bg-surface-2', tick === 'read' ? 'text-sky-500' : 'text-muted')}>
            {tick === 'sent' ? <Check className="size-4" aria-hidden /> : <CheckCheck className="size-4" aria-hidden />}
          </button>
        )}
      </div>
    </li>
  );
});

function Thread({ channel, me, onBack, showBack, onGroup }) {
  const qc = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();
  // The owner and managers can remove any message in a channel; everyone can remove their own.
  const moderates = channel.kind === 'group' && !channel.custom && ['owner', 'manager'].includes(user.team?.role);
  const numbers = useTeamNumbers(user.team?.role);
  const [older, setOlder] = useState([]);
  const [noMore, setNoMore] = useState(false);
  const [sending, setSending] = useState([]);
  const [info, setInfo] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const end = useRef(null);
  const box = useRef(null);
  const key = useMemo(() => ['team-chat', 'messages', channel.id], [channel.id]);
  const q = useQuery({ queryKey: key, queryFn: () => api.get('/api/team-chat/messages', { channel: channel.id }), refetchInterval: THREAD_EVERY });
  const latest = q.data?.items;
  const receipts = q.data?.receipts;

  // Every two seconds, while the tab is in view: only the messages written since the last one, and how far the others read.
  useEffect(() => {
    let busy = false;
    const news = async () => {
      const cur = qc.getQueryData(key);
      if (busy || !cur || document.hidden) return;
      busy = true;
      try {
        const last = cur.items[cur.items.length - 1];
        const d = await api.get('/api/team-chat/messages', { channel: channel.id, after: last?.createdAt || new Date(0).toISOString() });
        qc.setQueryData(key, (old) => {
          if (!old) return old;
          const have = new Set(old.items.map((m) => m.id));
          const add = (d.items || []).filter((m) => !have.has(m.id));
          const same = !d.receipts || JSON.stringify(d.receipts) === JSON.stringify(old.receipts);
          return !add.length && same ? old : { ...old, items: add.length ? [...old.items, ...add] : old.items, receipts: d.receipts || old.receipts };
        });
      } catch { /* the full read every half minute shows a real problem */ } finally { busy = false; }
    };
    const t = setInterval(news, NEWS_EVERY);
    return () => clearInterval(t);
  }, [channel.id, key, qc]);
  const items = useMemo(() => {
    const now = latest || [];
    const seen = new Set(now.map((m) => m.id));
    return [...older.filter((m) => !seen.has(m.id)), ...now, ...sending];
  }, [older, latest, sending]);
  const lastId = latest?.[latest.length - 1]?.id;

  // Keep the newest message in view, and tell the server this conversation is read.
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [lastId, sending.length]);
  useEffect(() => {
    if (!lastId) return;
    api.post('/api/team-chat/read', { channel: channel.id }).then(() => {
      qc.invalidateQueries({ queryKey: ['team-chat', 'channels'] });
      qc.invalidateQueries({ queryKey: ['team-chat', 'unread'] });
    }).catch(() => {});
  }, [lastId, channel.id, qc]);

  // A message shows the moment it is sent; the server's copy replaces it when it answers.
  const send = useCallback((body, restore, answers) => {
    const tmp = {
      id: `sending-${Date.now()}-${Math.random()}`, userId: me, name: user.name, avatarUrl: user.avatarUrl || null, body, createdAt: new Date().toISOString(), sending: true,
      reply: answers ? { id: answers.id, name: answers.userId === me ? 'You' : answers.name, body: answers.body.slice(0, 140) } : null,
    };
    setSending((s) => [...s, tmp]);
    setReplyTo(null);
    api.post('/api/team-chat/messages', { channel: channel.id, body, ...(answers ? { replyTo: answers.id } : {}) }).then((d) => {
      if (d?.message) qc.setQueryData(key, (old) => (old && !old.items.some((m) => m.id === d.message.id) ? { ...old, items: [...old.items, d.message] } : old));
      else qc.invalidateQueries({ queryKey: key });
      setSending((s) => s.filter((m) => m.id !== tmp.id));
      qc.invalidateQueries({ queryKey: ['team-chat', 'channels'] });
    }).catch((err) => {
      setSending((s) => s.filter((m) => m.id !== tmp.id));
      restore(body);
      errorToast(toast, err);
    });
  }, [channel.id, key, me, qc, toast, user.name, user.avatarUrl]);

  const [del, setDel] = useState(null);
  const remove = useApiMutation(({ id, scope }) => api.del(`/api/team-chat/messages/${id}?for=${scope}`), {
    invalidate: [['team-chat', 'channels']],
    onSuccess: (_d, { id }) => {
      // Gone from the screen at once; the next read agrees.
      qc.setQueryData(key, (old) => (old ? { ...old, items: old.items.filter((m) => m.id !== id) } : old));
      setOlder((o) => o.filter((m) => m.id !== id));
      setDel(null);
    },
  });
  const onDelete = setDel;
  const loadOlder = useApiMutation(() => api.get('/api/team-chat/messages', { channel: channel.id, before: items[0].id }), {
    onSuccess: (d) => {
      const h = box.current?.scrollHeight || 0;
      setOlder((o) => [...d.items, ...o]);
      setNoMore(!d.hasMore);
      // Stay on the message the reader was looking at.
      requestAnimationFrame(() => { if (box.current) box.current.scrollTop += box.current.scrollHeight - h; });
    },
  });
  const hasMore = !noMore && (older.length ? true : q.data?.hasMore);
  // Tell the others you are writing, at most every few seconds.
  const typedAt = useRef(0);
  const onTyping = useCallback(() => {
    if (Date.now() - typedAt.current < TYPING_EVERY) return;
    typedAt.current = Date.now();
    api.post('/api/team-chat/typing', { channel: channel.id }).catch(() => {});
  }, [channel.id]);
  const writers = (receipts || []).filter((x) => x.typing).map((x) => x.name.split(' ')[0]);

  return (
    <section className="flex min-h-0 flex-col" aria-label={`Conversation: ${channel.name}`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        {showBack && <Button variant="ghost" size="sm" className="md:hidden" onClick={onBack}>Back</Button>}
        {channel.kind === 'group'
          ? <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600/12 text-brand-700 dark:text-brand-300">{channel.custom ? <Users className="size-4" aria-hidden /> : <Hash className="size-4" aria-hidden />}</span>
          : <Avatar name={channel.name} src={channel.avatarUrl} size={36} />}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold">{channel.name}</h2>
          <p className="truncate text-xs text-muted">
            {channel.kind === 'group' ? channel.hint : (
              <>
                <span className={cx((receipts?.[0] || channel).online && 'font-medium text-emerald-600 dark:text-emerald-400')}>{presence(receipts?.[0] || channel)}</span>
                {` · ${ROLE_LABEL[channel.role] || 'Member'} · private, only the two of you`}
              </>
            )}
          </p>
        </div>
        {channel.custom && <Button variant="ghost" size="sm" icon={Settings2} onClick={onGroup}>Group info</Button>}
      </header>
      {numbers && <TeamNumbers n={numbers} />}
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {q.isLoading ? <Loading /> : q.isError ? <ErrorState error={q.error} onRetry={q.refetch} /> : !items.length ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <MessageCircle className="size-6 text-muted" aria-hidden />
            <p className="text-sm font-medium">No messages yet</p>
            <p className="text-xs text-muted">{channel.kind === 'group' ? 'Write the first one. Everyone in this channel sees it.' : `Say hello to ${channel.name.split(' ')[0]}.`}</p>
          </div>
        ) : (
          <>
            {hasMore && <div className="pb-2 text-center"><Button variant="ghost" size="sm" loading={loadOlder.isPending} onClick={() => loadOlder.mutate()}>Earlier messages</Button></div>}
            <ol className="space-y-0.5">
              {items.map((m, i) => {
                const prev = items[i - 1];
                const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
                const joined = !newDay && prev.userId === m.userId && new Date(m.createdAt) - new Date(prev.createdAt) < 5 * 60_000;
                const mine = m.userId === me;
                return <Message key={m.id} m={m} mine={mine} joined={joined} newDay={newDay} onDelete={onDelete} tick={mine ? tickOf(m, receipts) : null} onInfo={setInfo} onReply={setReplyTo} />;
              })}
            </ol>
            <div ref={end} />
          </>
        )}
      </div>
      <p className="h-5 px-4 text-xs text-muted" aria-live="polite">
        {writers.length === 1 ? `${writers[0]} is typing…` : writers.length === 2 ? `${writers[0]} and ${writers[1]} are typing…` : writers.length > 2 ? 'Several people are typing…' : ''}
      </p>
      <Composer name={channel.name} onSend={send} extra={numbers} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} onTyping={onTyping} me={me} />
      {del && (
        <DeleteDialog m={del} busy={remove.isPending} onClose={() => setDel(null)} onPick={(scope) => remove.mutate({ id: del.id, scope })}
          mine={del.userId === me} everyone={moderates || (del.userId === me && Date.now() - at(del.createdAt) < DELETE_ALL_MS)} />
      )}
      {info && <MessageInfo m={info} receipts={receipts || []} onClose={() => setInfo(null)} />}
    </section>
  );
}

/** Delete for me (hide it on my side) or, when allowed, for everyone. */
function DeleteDialog({ m, mine, everyone, busy, onClose, onPick }) {
  return (
    <Modal open onClose={onClose} title="Delete message" size="sm"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="secondary" loading={busy} onClick={() => onPick('me')}>Delete for me</Button>
        {everyone && <Button variant="danger" loading={busy} onClick={() => onPick('everyone')}>Delete for everyone</Button>}
      </>}>
      <div className="space-y-3">
        <p className="whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-sm">{m.body}</p>
        <p className="text-xs text-muted">
          <span className="font-medium text-fg-2">Delete for me</span> hides the message on your side only. The others still see it.
          {everyone
            ? <> <span className="font-medium text-fg-2">Delete for everyone</span> removes it for all and cannot be undone.</>
            : mine ? ' You can delete your own message for everyone in the first 15 minutes after you send it.' : ''}
        </p>
      </div>
    </Modal>
  );
}

/** Where one of your messages stands with each person it went to. */
function MessageInfo({ m, receipts, onClose }) {
  const t = at(m.createdAt);
  const rows = receipts.map((x) => ({ ...x, state: at(x.readAt) >= t ? 'read' : at(x.seenAt) >= t ? 'delivered' : 'sent' }));
  return (
    <Modal open onClose={onClose} title="Message info" size="sm">
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-surface-2/60 px-3 py-2">
          <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p>
          <p className="pt-1 text-[11px] text-muted">Sent {lastSeen(m.createdAt)}</p>
        </div>
        {rows.length ? (
          <ul className="divide-y divide-line">
            {rows.map((x) => (
              <li key={x.userId} className="flex items-center gap-3 py-2">
                <Avatar name={x.name} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{x.name}</span>
                  <span className="block truncate text-xs text-muted">{presence(x)}</span>
                </span>
                <span className={cx('inline-flex items-center gap-1 text-xs font-medium', x.state === 'read' ? 'text-sky-500' : 'text-muted')}>
                  {x.state === 'sent' ? <Check className="size-4" aria-hidden /> : <CheckCheck className="size-4" aria-hidden />}
                  {x.state === 'sent' ? 'Not delivered yet' : TICK_LABEL[x.state]}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">Nobody else is in this conversation yet.</p>}
        <p className="text-xs text-muted">One gray tick: sent. Two gray ticks: it reached the app of everyone in the conversation. Two blue ticks: everyone opened the conversation after you sent it.</p>
      </div>
    </Modal>
  );
}

/** The message box, with the emoji list and the shortcuts. It keeps its own text, so typing draws only this part. */
function Composer({ name, onSend, extra, replyTo, onCancelReply, onTyping, me }) {
  const [text, setText] = useState('');
  const [emoji, setEmoji] = useState(false);
  const [pick, setPick] = useState(0);
  const [shut, setShut] = useState(false);
  const area = useRef(null);
  const wrap = useRef(null);
  const all = useMemo(() => [...SHORTCUTS, ...numberShortcuts(extra)], [extra]);
  // A shortcut starts the message with / or \ and has no space: "/call", "\thanks".
  const typed = /^[\\/]([a-z]*)$/i.exec(text);
  const found = useMemo(() => (typed ? all.filter((s) => s.key.startsWith(typed[1].toLowerCase())) : []), [typed?.[1], all]); // eslint-disable-line react-hooks/exhaustive-deps
  const menu = !shut && found.length > 0;
  const at = Math.min(pick, Math.max(0, found.length - 1));

  useEffect(() => {
    if (!emoji) return undefined;
    const away = (e) => { if (!wrap.current?.contains(e.target)) setEmoji(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [emoji]);

  const change = (v) => { setText(v); setShut(false); setPick(0); if (v.trim()) onTyping?.(); };
  // Picking a message to answer puts the cursor in the box.
  useEffect(() => { if (replyTo) area.current?.focus(); }, [replyTo]);
  const use = (s) => { change(s.text); requestAnimationFrame(() => area.current?.focus()); };
  const submit = () => {
    const body = text.trim();
    if (!body) return;
    setText(''); setEmoji(false);
    onSend(body, (back) => setText((now) => now || back), replyTo || undefined);
  };
  const add = (ch) => {
    const el = area.current;
    const from = el?.selectionStart ?? text.length;
    const to = el?.selectionEnd ?? text.length;
    setText((text.slice(0, from) + ch + text.slice(to)).slice(0, 2000));
    requestAnimationFrame(() => { if (el) { el.focus(); el.selectionStart = el.selectionEnd = from + ch.length; } });
  };
  const keys = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (menu) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setPick((at + 1) % found.length); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setPick((at - 1 + found.length) % found.length); return; }
      if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); use(found[at]); return; }
      if (e.key === 'Escape') { e.preventDefault(); setShut(true); return; }
    }
    if (e.key === 'Escape' && emoji) { setEmoji(false); return; }
    if (e.key === 'Escape' && replyTo) { onCancelReply(); return; }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  return (
    <form ref={wrap} className="relative flex flex-wrap items-end gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      {replyTo && (
        <div className="flex w-full items-center gap-2 rounded-lg border-l-2 border-brand-600 bg-surface-2/70 px-2.5 py-1.5 text-xs">
          <CornerUpLeft className="size-3.5 shrink-0 text-muted" aria-hidden />
          <p className="min-w-0 flex-1 truncate"><span className="font-medium">Replying to {replyTo.userId === me ? 'yourself' : replyTo.name}</span><span className="text-muted">{`: ${replyTo.body}`}</span></p>
          <IconButton icon={X} label="Cancel reply" className="size-6" onClick={onCancelReply} />
        </div>
      )}
      {menu && (
        <ul role="listbox" aria-label="Shortcuts" className="absolute bottom-full left-3 right-3 z-10 mb-1 max-h-64 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-lg sm:right-auto sm:w-96">
          {found.map((s, i) => (
            <li key={s.key} role="option" aria-selected={i === at}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => use(s)} onMouseEnter={() => setPick(i)}
                className={cx('flex w-full items-baseline gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm', i === at && 'bg-brand-600/10')}>
                <span className="w-24 shrink-0 font-medium text-brand-700 dark:text-brand-300">/{s.key}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{s.hint || s.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {emoji && (
        <div role="dialog" aria-label="Emoji" className="absolute bottom-full left-3 z-10 mb-1 w-[19rem] max-w-[calc(100%-1.5rem)] rounded-xl border border-line bg-surface p-2 shadow-lg">
          {EMOJI.map(([title, list]) => (
            <div key={title}>
              <p className="px-1 pb-0.5 pt-1.5 text-[11px] font-medium text-muted">{title}</p>
              <div className="grid grid-cols-8">
                {list.map((ch) => (
                  <button key={ch} type="button" aria-label={`Add ${ch}`} onMouseDown={(e) => e.preventDefault()} onClick={() => add(ch)} className="flex size-9 items-center justify-center rounded-lg text-xl leading-none hover:bg-surface-2">{ch}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <IconButton icon={Smile} label="Emoji" aria-expanded={emoji} className="size-10 shrink-0" onClick={() => setEmoji((v) => !v)} />
      <textarea ref={area} value={text} onChange={(e) => change(e.target.value)} rows={1} maxLength={2000} aria-label={`Message ${name}`}
        placeholder={`Message ${name}. Type / for shortcuts`} onKeyDown={keys}
        className="max-h-40 min-h-10 flex-1 resize-none rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-sm outline-none transition-ui placeholder:text-muted focus:border-brand-600" />
      <Button type="submit" icon={Send} disabled={!text.trim()}>Send</Button>
    </form>
  );
}
