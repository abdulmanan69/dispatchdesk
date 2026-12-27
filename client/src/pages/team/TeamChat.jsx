import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Hash, MessageCircle, Search, Send, Trash2, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApiMutation } from '../../lib/hooks.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_LABEL } from '../../lib/teamAreas.js';
import { Avatar, Button, EmptyState, ErrorState, IconButton, Loading, PageHeader, cx } from '../../components/ui.jsx';

/** While the tab is open the list of channels and the open conversation refresh on their own. */
const LIST_EVERY = 10_000;
const THREAD_EVERY = 4_000;

const clock = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function dayLabel(d) {
  const day = new Date(d);
  const today = new Date();
  const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return 'Today';
  if (day.toDateString() === y.toDateString()) return 'Yesterday';
  return day.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
}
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
  const list = useQuery({ queryKey: ['team-chat', 'channels'], queryFn: () => api.get('/api/team-chat/channels'), refetchInterval: LIST_EVERY });
  const channels = useMemo(() => list.data?.channels || [], [list.data]);
  const active = channels.find((c) => c.id === params.get('c')) || channels[0] || null;
  const open = (id) => setParams(id === channels[0]?.id ? {} : { c: id }, { replace: true });

  if (list.isLoading) return <Loading />;
  if (list.isError) return <ErrorState error={list.error} onRetry={list.refetch} />;

  const q = find.trim().toLowerCase();
  const groups = channels.filter((c) => c.kind === 'group');
  const people = channels.filter((c) => c.kind === 'direct' && (!q || c.name.toLowerCase().includes(q)));

  return (
    <div className="space-y-5">
      <PageHeader title="Team chat" subtitle="Only the members of your team read these messages." />
      <div className="grid h-[calc(100dvh-13.5rem)] min-h-[26rem] overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className={cx('min-h-0 flex-col border-line md:flex md:border-r', params.get('c') ? 'hidden' : 'flex')} aria-label="Conversations">
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            <p className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-muted">Channels</p>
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
          ? <Thread key={active.id} channel={active} me={list.data.me} onBack={() => setParams({}, { replace: true })} showBack={!!params.get('c')} />
          : <div className="hidden items-center justify-center text-sm text-muted md:flex">Pick a conversation.</div>}
      </div>
    </div>
  );
}

function ChannelRow({ c, active, onOpen }) {
  return (
    <button type="button" onClick={() => onOpen(c.id)} aria-current={active ? 'true' : undefined}
      className={cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-ui', active ? 'bg-brand-600/10' : 'hover:bg-surface-2')}>
      {c.kind === 'group'
        ? <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600/12 text-brand-700 dark:text-brand-300"><Hash className="size-4" aria-hidden /></span>
        : <Avatar name={c.name} src={c.avatarUrl} size={32} />}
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

function Thread({ channel, me, onBack, showBack }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  // The owner and managers can remove any message in a channel; everyone can remove their own.
  const moderates = channel.kind === 'group' && ['owner', 'manager'].includes(user.team?.role);
  const [text, setText] = useState('');
  const [older, setOlder] = useState([]);
  const [noMore, setNoMore] = useState(false);
  const end = useRef(null);
  const box = useRef(null);
  const key = ['team-chat', 'messages', channel.id];
  const q = useQuery({ queryKey: key, queryFn: () => api.get('/api/team-chat/messages', { channel: channel.id }), refetchInterval: THREAD_EVERY });
  const latest = q.data?.items || [];
  const items = useMemo(() => {
    const seen = new Set(latest.map((m) => m.id));
    return [...older.filter((m) => !seen.has(m.id)), ...latest];
  }, [older, latest]);
  const lastId = latest[latest.length - 1]?.id;

  // Keep the newest message in view, and tell the server this conversation is read.
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [lastId]);
  useEffect(() => {
    if (!lastId) return;
    api.post('/api/team-chat/read', { channel: channel.id }).then(() => {
      qc.invalidateQueries({ queryKey: ['team-chat', 'channels'] });
      qc.invalidateQueries({ queryKey: ['team-chat', 'unread'] });
    }).catch(() => {});
  }, [lastId, channel.id, qc]);

  const send = useApiMutation((body) => api.post('/api/team-chat/messages', { channel: channel.id, body }), {
    invalidate: [key, ['team-chat', 'channels']], onSuccess: () => setText(''),
  });
  const remove = useApiMutation((id) => api.del(`/api/team-chat/messages/${id}`), {
    invalidate: [key, ['team-chat', 'channels']], onSuccess: (_d, id) => setOlder((o) => o.filter((m) => m.id !== id)),
  });
  const loadOlder = useApiMutation(() => api.get('/api/team-chat/messages', { channel: channel.id, before: items[0].id }), {
    onSuccess: (d) => {
      const h = box.current?.scrollHeight || 0;
      setOlder((o) => [...d.items, ...o]);
      setNoMore(!d.hasMore);
      // Stay on the message the reader was looking at.
      requestAnimationFrame(() => { if (box.current) box.current.scrollTop += box.current.scrollHeight - h; });
    },
  });
  const submit = () => { const body = text.trim(); if (body && !send.isPending) send.mutate(body); };
  const hasMore = !noMore && (older.length ? true : q.data?.hasMore);

  return (
    <section className="flex min-h-0 flex-col" aria-label={`Conversation: ${channel.name}`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        {showBack && <Button variant="ghost" size="sm" className="md:hidden" onClick={onBack}>Back</Button>}
        {channel.kind === 'group'
          ? <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600/12 text-brand-700 dark:text-brand-300"><Hash className="size-4" aria-hidden /></span>
          : <Avatar name={channel.name} src={channel.avatarUrl} size={36} />}
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold">{channel.name}</h2>
          <p className="truncate text-xs text-muted">{channel.kind === 'group' ? channel.hint : `${ROLE_LABEL[channel.role] || 'Member'} · private, only the two of you`}</p>
        </div>
      </header>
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
                return (
                  <li key={m.id}>
                    {newDay && <p className="my-3 flex items-center gap-3 text-[11px] font-medium text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{dayLabel(m.createdAt)}</p>}
                    <div className={cx('group flex gap-2.5 rounded-lg px-1.5 hover:bg-surface-2/60', joined ? 'py-0.5' : 'pb-0.5 pt-2')}>
                      <div className="w-8 shrink-0">{!joined && <Avatar name={m.name} src={m.avatarUrl} size={32} />}</div>
                      <div className="min-w-0 flex-1">
                        {!joined && <p className="text-[13px]"><span className="font-semibold">{mine ? 'You' : m.name}</span> <span className="text-[11px] text-muted">{clock(m.createdAt)}</span></p>}
                        <p className="whitespace-pre-wrap break-words text-sm text-fg-2">{m.body}</p>
                      </div>
                      {(mine || moderates) && <IconButton icon={Trash2} label="Delete this message" className="opacity-0 focus:opacity-100 group-hover:opacity-100" onClick={() => remove.mutate(m.id)} />}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div ref={end} />
          </>
        )}
      </div>
      <form className="flex items-end gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={2000} aria-label={`Message ${channel.name}`}
          placeholder={`Message ${channel.name}`}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          className="max-h-40 min-h-10 flex-1 resize-none rounded-xl border border-line bg-surface-2/60 px-3 py-2 text-sm outline-none transition-ui placeholder:text-muted focus:border-brand-600" />
        <Button type="submit" icon={Send} loading={send.isPending} disabled={!text.trim()}>Send</Button>
      </form>
    </section>
  );
}
