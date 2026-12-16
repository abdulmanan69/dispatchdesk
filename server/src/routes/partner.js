import { Router } from 'express';
import { prisma } from '../db.js';
import { ah } from '../lib/errors.js';
import { partnerLink, partnerStats } from '../services/partners.js';

const r = Router();

/**
 * A partner's own numbers (the account linked to a Partner in Admin → Partners). Totals and months only: the people
 * who signed up are never listed here.
 */
r.get('/me', ah(async (req, res) => {
  const p = await prisma.partner.findUnique({ where: { userId: req.user.id } });
  if (!p) return res.json({ partner: null }); // most accounts: not a partner
  const payouts = await prisma.partnerPayout.findMany({ where: { partnerId: p.id }, orderBy: { paidAt: 'desc' }, take: 100, select: { id: true, amountCents: true, note: true, paidAt: true } });
  res.json({
    partner: { name: p.name, code: p.code, link: partnerLink(p.code), commissionPercent: p.commissionPercent, commissionMonths: p.commissionMonths, trialDays: p.trialDays, active: p.active, clicks: p.clicks },
    stats: await partnerStats(p),
    payouts,
  });
}));

export default r;
