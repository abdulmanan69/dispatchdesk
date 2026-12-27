import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const auth = vi.hoisted(() => ({ user: { id: 'u-me', name: 'Sales Sam', team: { role: 'sales', areas: ['sales'] } } }));
vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => auth }));
const calls = vi.hoisted(() => ({ post: [], get: [], del: [] }));
const channels = [
  { id: 'team', kind: 'group', name: 'Fleet Co', hint: 'Everyone in the team', unread: 2, last: { body: 'Morning all', at: new Date().toISOString(), name: 'Owner Olivia', mine: false } },
  { id: 'sales', kind: 'group', name: 'Sales', hint: 'Members with the Sales tools', unread: 0, last: null },
  { id: 'grp:g1', kind: 'group', custom: true, groupId: 'g1', name: 'Georgia reefers', hint: '2 members · only the people in this group read it', memberIds: ['u-me', 'u-disp'], canManage: true, unread: 0, last: null },
  { id: 'dm:u-disp:u-me', kind: 'direct', name: 'Dispatcher Dee', userId: 'u-disp', role: 'dispatcher', unread: 0, last: null, online: false, seenAt: '2026-12-20T15:30:00.000Z' },
  { id: 'dm:u-me:u-own', kind: 'direct', name: 'Owner Olivia', userId: 'u-own', role: 'owner', unread: 0, last: null, online: true, seenAt: new Date().toISOString() },
];
vi.mock('../../lib/api.js', () => ({
  api: {
    get: vi.fn(async (url, params) => {
      calls.get.push([url, params]);
      if (url === '/api/team-chat/channels') return { me: 'u-me', channels, unread: 2 };
      if (url === '/api/teams/overview') {
        return {
          range: 'week', toAssign: 1, transferred: 3, totals: { signed: 4 },
          rows: [
            { name: 'Sales Sam', sales: { dials: 40, signed: 3, handed: 2 }, dispatch: { received: 0 } },
            { name: 'Dispatcher Dee', sales: { dials: 0, signed: 1, handed: 1 }, dispatch: { received: 3 } },
          ],
        };
      }
      if (params?.channel === 'team') {
        const t = Date.now();
        return {
          channel: 'team', hasMore: false,
          items: [
            { id: 'm1', channel: 'team', userId: 'u-owner', name: 'Owner Olivia', body: 'Morning all', createdAt: new Date(t - 60_000).toISOString() },
            { id: 'm2', channel: 'team', userId: 'u-me', name: 'Sales Sam', body: 'Two signed today', createdAt: new Date(t - 30_000).toISOString() },
          ],
          receipts: [
            { userId: 'u-own', name: 'Owner Olivia', readAt: new Date(t - 5_000).toISOString(), seenAt: new Date(t).toISOString(), online: true },
            { userId: 'u-disp', name: 'Dispatcher Dee', readAt: null, seenAt: new Date(t - 10_000).toISOString(), online: false, typing: true },
          ],
        };
      }
      return { channel: params?.channel, hasMore: false, items: [] };
    }),
    post: vi.fn(async (url, body) => { calls.post.push([url, body]); return url === '/api/team-chat/groups' ? { group: { id: 'g2', channel: 'grp:g2', name: body.name } } : { ok: true }; }),
    del: vi.fn(async (url) => { calls.del.push(url); return { ok: true }; }),
    patch: vi.fn(async () => ({ ok: true })),
  },
}));
vi.mock('../../components/Toast.jsx', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }));

const { default: TeamChat } = await import('./TeamChat.jsx');
const show = () => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter><TeamChat /></MemoryRouter>
  </QueryClientProvider>,
);

describe('TeamChat', () => {
  beforeEach(() => { calls.post.length = 0; calls.get.length = 0; calls.del.length = 0; auth.user.team = { role: 'sales', areas: ['sales'] }; });

  it('lists channels and people, opens the first channel and marks it read', async () => {
    show();
    expect(await screen.findByRole('heading', { name: 'Fleet Co' })).toBeTruthy();
    expect(screen.getByLabelText('2 unread')).toBeTruthy();
    expect(await screen.findByText('Dispatcher is typing…')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Dispatcher Dee/ })).toBeTruthy();
    expect((await screen.findAllByText('Morning all')).length).toBeGreaterThan(0);
    await waitFor(() => expect(calls.post).toContainEqual(['/api/team-chat/read', { channel: 'team' }]));
  });

  it('sends a message with Enter and keeps Shift+Enter for a new line', async () => {
    show();
    const box = await screen.findByLabelText('Message Fleet Co');
    fireEvent.change(box, { target: { value: 'On it' } });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(calls.post.filter(([u]) => u === '/api/team-chat/messages')).toHaveLength(0);
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(calls.post).toContainEqual(['/api/team-chat/messages', { channel: 'team', body: 'On it' }]));
  });

  it('adds an emoji from the list to the message', async () => {
    show();
    const box = await screen.findByLabelText('Message Fleet Co');
    fireEvent.change(box, { target: { value: 'Nice' } });
    fireEvent.click(screen.getByRole('button', { name: 'Emoji' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add 🎉' }));
    expect(box.value).toContain('🎉');
    expect(box.value).toContain('Nice');
  });

  it('fills in a ready line from a shortcut typed with / or \\, without sending it', async () => {
    show();
    const box = await screen.findByLabelText('Message Fleet Co');
    fireEvent.change(box, { target: { value: '/on' } });
    expect(screen.getByRole('listbox', { name: 'Shortcuts' })).toBeTruthy();
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('On it 👍');
    expect(calls.post.filter(([u]) => u === '/api/team-chat/messages')).toHaveLength(0);
    fireEvent.change(box, { target: { value: '\\tha' } });
    fireEvent.keyDown(box, { key: 'Tab' });
    expect(box.value).toBe('Thank you 🙏');
    // The team numbers are not offered to a member who does not see them.
    fireEvent.change(box, { target: { value: '/lead' } });
    expect(screen.queryByRole('listbox', { name: 'Shortcuts' })).toBeNull();
    expect(calls.get.some(([u]) => u === '/api/teams/overview')).toBe(false);
  });

  it('shows a manager the signed and transfer counts and the leaderboard, and writes them with a shortcut', async () => {
    auth.user.team = { role: 'manager', areas: ['sales', 'dispatch'] };
    show();
    const box = await screen.findByLabelText('Message Fleet Co');
    expect(await screen.findByText('transfers to dispatch')).toBeTruthy();
    expect(screen.getByText('waiting to assign')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Leaderboard' }));
    expect(screen.getByText('Carriers signed')).toBeTruthy();
    expect(screen.getByText('Received from sales')).toBeTruthy();
    fireEvent.change(box, { target: { value: '/transfers' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toContain('Transfers to dispatch, last 7 days: 3. Waiting to assign: 1.');
    fireEvent.change(box, { target: { value: '/leaderboard' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toContain('1. Sales Sam: 3');
  });

  it('shows ticks on your own messages and who they reached', async () => {
    show();
    // Read by the owner, only delivered to the dispatcher: two gray ticks.
    fireEvent.click(await screen.findByRole('button', { name: 'Delivered. Message info' }));
    const info = screen.getByRole('dialog', { name: 'Message info' });
    expect(info.textContent).toContain('Two signed today');
    expect(info.textContent).toContain('Owner OliviaOnlineRead');
    expect(info.textContent).toContain('Dispatcher Dee');
    expect(info.textContent).toContain('Delivered');
  });

  it('shows when a teammate was last seen', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: /Dispatcher Dee/ }));
    expect(await screen.findByText(/^Last seen Dec 20 at /)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Owner Olivia/ }));
    expect(await screen.findByText('Online')).toBeTruthy();
  });

  it('makes a group from picked teammates and opens the group info of one', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'New group' }));
    const dlg = screen.getByRole('dialog', { name: 'New group' });
    fireEvent.change(dlg.querySelector('input:not([type=checkbox])'), { target: { value: 'Texas flatbeds' } });
    fireEvent.click(screen.getByLabelText('Dispatcher Dee'));
    fireEvent.click(screen.getByRole('button', { name: 'Create group' }));
    await waitFor(() => expect(calls.post).toContainEqual(['/api/team-chat/groups', { name: 'Texas flatbeds', memberIds: ['u-disp'] }]));
    fireEvent.click(await screen.findByRole('button', { name: /Georgia reefers/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Group info' }));
    const edit = screen.getByRole('dialog', { name: 'Group info' });
    expect(edit.querySelector('input:not([type=checkbox])').value).toBe('Georgia reefers');
    expect(screen.getByLabelText('Dispatcher Dee').checked).toBe(true);
    expect(screen.getByRole('button', { name: 'Leave group' })).toBeTruthy();
  });

  it('offers delete for me on any message and delete for everyone on a fresh one of your own', async () => {
    show();
    const bins = await screen.findAllByRole('button', { name: 'Delete this message' });
    expect(bins).toHaveLength(2);
    // Somebody else's message: for me only.
    fireEvent.click(bins[0]);
    expect(screen.queryByRole('button', { name: 'Delete for everyone' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Delete for me' }));
    await waitFor(() => expect(calls.del).toContain('/api/team-chat/messages/m1?for=me'));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Delete message' })).toBeNull());
    // Your own, sent half a minute ago: for everyone too.
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete this message' }).at(-1));
    fireEvent.click(screen.getByRole('button', { name: 'Delete for everyone' }));
    await waitFor(() => expect(calls.del).toContain('/api/team-chat/messages/m2?for=everyone'));
  });

  it('replies to a message and tells the others you are typing', async () => {
    show();
    const box = await screen.findByLabelText('Message Fleet Co');
    fireEvent.click((await screen.findAllByRole('button', { name: 'Reply' }))[0]);
    expect(screen.getByText('Replying to Owner Olivia')).toBeTruthy();
    fireEvent.change(box, { target: { value: 'Good morning' } });
    expect(calls.post).toContainEqual(['/api/team-chat/typing', { channel: 'team' }]);
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(calls.post).toContainEqual(['/api/team-chat/messages', { channel: 'team', body: 'Good morning', replyTo: 'm1' }]));
    expect(screen.queryByText('Replying to Owner Olivia')).toBeNull();
  });

  it('opens a private conversation', async () => {
    show();
    fireEvent.click(await screen.findByRole('button', { name: /Dispatcher Dee/ }));
    expect(await screen.findByLabelText('Message Dispatcher Dee')).toBeTruthy();
    expect(screen.getByText(/private, only the two of you/)).toBeTruthy();
  });

  it('points a person without a team to the Team page', () => {
    auth.user.team = null;
    show();
    expect(screen.getByText('Team chat needs a team')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open Team' }).getAttribute('href')).toBe('/app/team');
  });
});
