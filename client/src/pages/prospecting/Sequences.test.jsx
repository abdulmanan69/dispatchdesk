import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';

const h = vi.hoisted(() => ({ get: null, post: null }));

vi.mock('../../lib/api.js', () => ({ api: { get: (...a) => h.get(...a), post: (...a) => h.post(...a) }, qs: () => '' }));
vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => ({ user: { id: 'u1', name: 'Dee', team: null }, can: () => true }) }));
vi.mock('../../components/calling/CallButton.jsx', () => ({ default: ({ label }) => <button type="button">{label}</button> }));
vi.mock('../../components/carriers/LogCallModal.jsx', () => ({ default: ({ carrier }) => <div role="dialog">Log call: {carrier.companyName}</div> }));

const { default: Sequences } = await import('./Sequences.jsx');
const { ToastProvider } = await import('../../components/Toast.jsx');
const { ConfirmProvider } = await import('../../components/Modal.jsx');

const SEQ = { id: 's1', name: 'New MC launch', active: true, description: '', steps: [{ type: 'call', dayOffset: 0 }], enrollments: { active: 2 } };
const item = (n, type, extra = {}) => ({
  enrollmentId: `e${n}`, dueAt: new Date().toISOString(), sequence: { id: 's1', name: 'New MC launch', stepCount: 3 },
  step: { index: 0, number: 1, type, day: 1, instructions: '' },
  carrier: { id: `c${n}`, companyName: `Ferrowyn Transport ${n}`, phone: '5555550101', email: null, city: 'Tulsa', state: 'OK', timezone: 'America/Chicago', dotNumber: '1000001', mcNumber: null, equipment: 'dry_van', doNotCall: false, stage: { key: 'sequence', name: 'Sequence', color: '#2563eb' }, ...extra },
});

function renderPage(entry = '/app/sequences') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><ToastProvider><ConfirmProvider><MemoryRouter initialEntries={[entry]}><Sequences /></MemoryRouter></ConfirmProvider></ToastProvider></QueryClientProvider>);
}

beforeEach(() => {
  window.localStorage.clear();
  h.post = vi.fn(async () => ({ enrollment: {} }));
  h.get = vi.fn(async (url) => {
    if (url === '/api/sequences') return { items: [SEQ] };
    if (url === '/api/sequences/s1/session') return { sequence: SEQ, items: [item(1, 'call'), item(2, 'task')], dueToday: 2, upcoming: 1 };
    return {};
  });
});

describe('Sequences page', () => {
  it('opens on the running sequence with the due steps in dial order', async () => {
    renderPage();
    const first = (await screen.findByText('Ferrowyn Transport 1')).closest('tr');
    expect(screen.getByText('2 due today · 1 scheduled later')).toBeInTheDocument();
    expect(within(first).getByText(/Day 1 · Call/)).toBeInTheDocument();
    expect(within(first).getByRole('button', { name: 'Dial' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start due today \(2\)/ })).toHaveAttribute('href', '/app/dialer?sequenceId=s1');
    fireEvent.click(within(first).getByRole('button', { name: 'Log' }));
    expect(await screen.findByRole('dialog')).toHaveTextContent('Log call: Ferrowyn Transport 1');
  });

  it('skips a step with the step the user saw, and marks a task done', async () => {
    renderPage();
    const first = (await screen.findByText('Ferrowyn Transport 1')).closest('tr');
    fireEvent.click(within(first).getByRole('button', { name: 'Skip' }));
    await waitFor(() => expect(h.post).toHaveBeenCalledWith('/api/sequences/enrollments/e1/skip-step', { stepIndex: 0 }));
    const second = screen.getByText('Ferrowyn Transport 2').closest('tr');
    await waitFor(() => expect(within(second).getByRole('button', { name: 'Done' })).toBeEnabled());
    fireEvent.click(within(second).getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(h.post).toHaveBeenCalledWith('/api/sequences/enrollments/e2/complete-step', { stepIndex: 0 }));
  });

  it('lists every sequence on the All sequences tab', async () => {
    renderPage('/app/sequences?tab=all');
    expect(await screen.findByRole('link', { name: 'New MC launch' })).toHaveAttribute('href', '/app/sequences/s1');
  });
});
