import { prisma } from '../db.js';
import { config } from '../config.js';

/**
 * Partners (affiliates). A partner has a link, <site>/?ref=<code>. Opening it sets the dd_ref cookie; an account
 * created in that browser within REF_DAYS is credited to the partner (User.partnerId, set once and never changed)
 * and gets the partner's trial length. The partner earns commissionPercent of what those accounts pay, for
 * commissionMonths from each account's first payment (null: every payment). Payouts are recorded by an admin.
 */
export const REF_COOKIE = 'dd_ref';
export const REF_DAYS = 90;
export const PARTNER_CODE_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;
export const normRef = (v) => String(v || '').trim().toLowerCase();

const DAY = 86_400_000;
const monthKey = (d) => new Date(d).toISOString().slice(0, 7);
const addMonths = (d, n) => { const x = new Date(d); x.setUTCMonth(x.getUTCMonth() + n); return x; };

export const partnerLink = (code) => `${config.appUrl}/?ref=${encodeURIComponent(code)}`;

/** The active partner for a link code, or null. */
export async function partnerByCode(code) {
  const c = normRef(code);
  if (!PARTNER_CODE_RE.test(c)) return null;
  const p = await prisma.partner.findUnique({ where: { code: c } });
  return p?.active ? p : null;
}

export function setRefCookie(res, code) {
  res.cookie(REF_COOKIE, code, { httpOnly: true, sameSite: 'lax', secure: config.cookieSecure, path: '/', maxAge: REF_DAYS * DAY });
}

/** Credit a new account to the partner whose link this browser opened. Never throws: sign-up must not fail on it. */
export async function attributeSignup(req, res, userId) {
  try {
    const partner = await partnerByCode(req.cookies?.[REF_COOKIE]);
    if (!partner || partner.userId === userId) return null;
    await prisma.user.update({ where: { id: userId }, data: { partnerId: partner.id, referredAt: new Date(), trialDays: partner.trialDays || null } });
    res.clearCookie(REF_COOKIE, { path: '/' });
    return partner;
  } catch { return null; }
}

/**
 * A partner's numbers. { signups, paying, revenueCents, commissionCents, paidOutCents, owedCents, months: [{ month,
 * signups, revenueCents, commissionCents }] } (last 12 months that have anything). Commission is on paid payments only.
 */
export async function partnerStats(partner) {
  const users = await prisma.user.findMany({ where: { partnerId: partner.id }, select: { id: true, referredAt: true, createdAt: true }, take: 100_000 });
  const ids = users.map((u) => u.id);
  const payments = ids.length
    ? await prisma.payment.findMany({ where: { userId: { in: ids }, status: 'paid', amountCents: { gt: 0 } }, select: { userId: true, amountCents: true, paidAt: true, createdAt: true }, orderBy: { createdAt: 'asc' }, take: 200_000 })
    : [];
  const first = new Map(); // userId -> date of the first payment
  const months = new Map();
  const month = (k) => months.get(k) || months.set(k, { month: k, signups: 0, revenueCents: 0, commissionCents: 0 }).get(k);
  for (const u of users) month(monthKey(u.referredAt || u.createdAt)).signups += 1;
  let revenueCents = 0;
  let commissionCents = 0;
  for (const p of payments) {
    const at = p.paidAt || p.createdAt;
    if (!first.has(p.userId)) first.set(p.userId, at);
    if (partner.commissionMonths && at >= addMonths(first.get(p.userId), partner.commissionMonths)) continue;
    const c = Math.round((p.amountCents * partner.commissionPercent) / 100);
    revenueCents += p.amountCents;
    commissionCents += c;
    const m = month(monthKey(at));
    m.revenueCents += p.amountCents;
    m.commissionCents += c;
  }
  const paid = await prisma.partnerPayout.aggregate({ where: { partnerId: partner.id }, _sum: { amountCents: true } });
  const paidOutCents = paid._sum.amountCents || 0;
  return {
    signups: users.length, paying: first.size, revenueCents, commissionCents, paidOutCents, owedCents: Math.max(0, commissionCents - paidOutCents),
    months: [...months.values()].sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12),
  };
}

/** The offer a partner link carries, for the sign-up page. */
export const partnerOffer = (p) => ({ name: p.name, trialDays: p.trialDays || null });

export const partnerView = (p, stats) => ({
  id: p.id, code: p.code, name: p.name, contactEmail: p.contactEmail, userId: p.userId, commissionPercent: p.commissionPercent,
  commissionMonths: p.commissionMonths, trialDays: p.trialDays, notes: p.notes, active: p.active, clicks: p.clicks, createdAt: p.createdAt,
  link: partnerLink(p.code), ...(stats ? { stats } : {}),
});
