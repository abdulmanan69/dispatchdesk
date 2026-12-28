import { Router } from 'express';
import { prisma } from '../db.js';
import { ah } from '../lib/errors.js';
import { partnerLink, partnerOfUser, partnerReferrals, partnerStats, REF_DAYS } from '../services/partners.js';

const r = Router();

/**
 * A partner's own page (the account linked to a Partner in Admin → Partners): the link, the totals, the months, the
 * payouts and the accounts the link brought. Those accounts are shown with a short name and a masked email only
 * (services/partners.js partnerReferrals). Every number is read by the signed-in account's own partner record, so one
 * partner can never read another partner's.
 */
r.get('/me', ah(async (req, res) => {
  const p = await partnerOfUser(req.user);
  if (!p) return res.json({ partner: null }); // most accounts: not a partner
  const [stats, people, payouts] = await Promise.all([
    partnerStats(p),
    partnerReferrals(p),
    prisma.partnerPayout.findMany({ where: { partnerId: p.id }, orderBy: { paidAt: 'desc' }, take: 100, select: { id: true, amountCents: true, note: true, paidAt: true } }),
  ]);
  res.json({
    partner: {
      name: p.name, code: p.code, link: partnerLink(p.code), commissionPercent: p.commissionPercent, commissionMonths: p.commissionMonths,
      trialDays: p.trialDays, active: p.active, clicks: p.clicks, since: p.createdAt, linkDays: REF_DAYS,
    },
    stats: { ...stats, counts: people.counts, last30: people.last30 },
    referrals: people.referrals,
    payouts,
  });
}));

export default r;
