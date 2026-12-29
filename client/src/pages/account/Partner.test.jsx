import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';

const data = vi.hoisted(() => ({ body: null }));
const person = (key, name, status, extra = {}) => ({
  key, name, email: `${name[0].toLowerCase()}***@example.test`, joinedAt: '2026-12-01T10:00:00Z', status, trialEndsAt: null, firstPaidAt: null,
  paidCents: 0, commissionCents: 0, commissionUntil: null, ...extra,
});
const full = () => ({
  partner: { name: 'Freight Academy', code: 'freight-academy', link: 'https://dispatchdeskcrm.com/?ref=freight-academy', commissionPercent: 30, commissionMonths: 12, trialDays: 30, active: true, clicks: 40, linkDays: 90 },
  stats: {
    signups: 3, paying: 1, revenueCents: 4497, commissionCents: 1349, paidOutCents: 500, owedCents: 849,
    months: [{ month: '2026-12', signups: 3, revenueCents: 4497, commissionCents: 1349 }],
    counts: { all: 3, paying: 1, stopped: 0, trial: 1, trial_ended: 1, free: 0 }, last30: { signups: 3, paying: 1 },
  },
  referrals: [
    person('a1', 'Maria G.', 'paying', { firstPaidAt: '2026-12-05T10:00:00Z', paidCents: 4497, commissionCents: 1349, commissionUntil: '2027-12-05T10:00:00Z' }),
    person('b2', 'Omar K.', 'trial', { trialEndsAt: '2026-12-31T10:00:00Z' }),
    person('c3', 'Lena P.', 'trial_ended'),
  ],
  payouts: [{ id: 'p1', amountCents: 500, note: 'Bank transfer', paidAt: '2026-12-20T10:00:00Z' }],
});

const doc = vi.hoisted(() => ({ row: null, signed: null }));
vi.mock('../../lib/api.js', () => ({
  api: {
    get: vi.fn(async (url) => (url.startsWith('/api/partner/documents/') ? { document: doc.row } : data.body)),
    post: vi.fn(async (url, body) => { doc.signed = body; doc.row = { ...doc.row, status: 'signed', signerName: body.name, signedAt: '2026-12-30T09:00:00Z' }; return { document: doc.row }; }),
  },
}));
vi.mock('../../lib/site.js', () => ({ useSite: () => ({ supportEmail: 'support@example.test' }) }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../components/Toast.jsx', () => ({ useToast: () => toast }));

const { default: Partner } = await import('./Partner.jsx');

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter><Partner /></MemoryRouter></QueryClientProvider>);
}

describe('Partner program page', () => {
  beforeEach(() => { data.body = full(); toast.success.mockClear(); });

  it('shows the progress and the people the link brought', async () => {
    renderPage();
    expect(await screen.findByText('People you referred')).toBeInTheDocument();
    expect(screen.getByText('Maria G.')).toBeInTheDocument();
    expect(screen.getByText('m***@example.test')).toBeInTheDocument();
    expect(screen.getByText('3 in the last 30 days')).toBeInTheDocument();
    expect(screen.getByText('8% of the people who opened it')).toBeInTheDocument();
    expect(screen.getByText('33% of the people who signed up')).toBeInTheDocument();
    expect(screen.getByText('1 on a free trial now, 1 paying now. 1 paid for the first time in the last 30 days.')).toBeInTheDocument();
    expect(screen.getByText(/Earns until/)).toBeInTheDocument();
    expect(screen.getByText(/Bank transfer/)).toBeInTheDocument();
  });

  it('filters the people by status and by search', async () => {
    renderPage();
    await screen.findByText('Maria G.');
    // Only statuses somebody has get a tab.
    expect(screen.queryByRole('tab', { name: /Stopped paying/ })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /On trial/ }));
    expect(screen.getByText('Omar K.')).toBeInTheDocument();
    expect(screen.queryByText('Maria G.')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Trial ended/ }));
    expect(screen.getByText('Lena P.')).toBeInTheDocument();
    expect(screen.queryByText('Omar K.')).toBeNull();
  });

  it('copies the link for the page the partner picks', async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderPage();
    await screen.findByText('https://dispatchdeskcrm.com/?ref=freight-academy');
    const pick = screen.getByRole('group', { name: 'Page the link opens' });
    fireEvent.click(within(pick).getByRole('button', { name: 'Pricing' }));
    expect(screen.getByText('https://dispatchdeskcrm.com/pricing?ref=freight-academy')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(writeText).toHaveBeenCalledWith('https://dispatchdeskcrm.com/pricing?ref=freight-academy');
  });

  it('a new partner sees what to do first', async () => {
    data.body = { ...full(), stats: { ...full().stats, signups: 0, paying: 0, months: [], counts: { all: 0, paying: 0, stopped: 0, trial: 0, trial_ended: 0, free: 0 }, last30: { signups: 0, paying: 0 } }, referrals: [], payouts: [] };
    renderPage();
    expect(await screen.findByText('Nobody yet')).toBeInTheDocument();
    expect(screen.getByText(/No sign-ups yet/)).toBeInTheDocument();
    expect(screen.getByText(/No payouts yet/)).toBeInTheDocument();
  });

  it('shows no Documents card when nothing was sent', async () => {
    renderPage();
    await screen.findByText('People you referred');
    expect(screen.queryByText('Documents')).not.toBeInTheDocument();
  });

  it('a waiting document is read and signed with a typed name and the tick', async () => {
    doc.row = { id: 'd1', title: 'Partner agreement', status: 'sent', sentAt: '2026-12-29T10:00:00Z', signedAt: null, signerName: null, body: 'You earn 30% of payments.' };
    doc.signed = null;
    data.body = { ...full(), documents: [{ id: 'd1', title: 'Partner agreement', status: 'sent', sentAt: '2026-12-29T10:00:00Z', signedAt: null, signerName: null }] };
    renderPage();
    expect(await screen.findByText('Waiting for your signature')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Read and sign Partner agreement' }));
    expect(await screen.findByText('You earn 30% of payments.')).toBeInTheDocument();
    const sign = screen.getByRole('button', { name: 'Sign' });
    expect(sign).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Your full name/), { target: { value: 'Dana Reed' } });
    expect(sign).toBeDisabled(); // the tick is needed too
    fireEvent.click(screen.getByLabelText('I have read this document and I agree to it.'));
    fireEvent.click(sign);
    expect(await screen.findByText(/^Signed by Dana Reed on /)).toBeInTheDocument();
    expect(doc.signed).toEqual({ name: 'Dana Reed', agree: true });
    expect(screen.queryByRole('button', { name: 'Sign' })).not.toBeInTheDocument();
  });

  it('an account that is not a partner gets the plain notice', async () => {
    data.body = { partner: null };
    renderPage();
    expect(await screen.findByText('This account is not a partner account')).toBeInTheDocument();
  });
});
