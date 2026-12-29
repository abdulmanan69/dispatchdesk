import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, badRequest, conflict, notFound } from '../lib/errors.js';
import { parse, z } from '../lib/validate.js';
import { audit } from '../lib/audit.js';
import { partnerLink, partnerOfUser, partnerReferrals, partnerStats, REF_DAYS } from '../services/partners.js';
import { docForPartner, docHash } from '../services/partnerDocs.js';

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
  const [stats, people, payouts, documents] = await Promise.all([
    partnerStats(p),
    partnerReferrals(p),
    prisma.partnerPayout.findMany({ where: { partnerId: p.id }, orderBy: { paidAt: 'desc' }, take: 100, select: { id: true, amountCents: true, note: true, paidAt: true } }),
    prisma.partnerDocument.findMany({ where: { partnerId: p.id, status: { not: 'void' } }, orderBy: { createdAt: 'desc' }, take: 100 }),
  ]);
  res.json({
    partner: {
      name: p.name, code: p.code, link: partnerLink(p.code), commissionPercent: p.commissionPercent, commissionMonths: p.commissionMonths,
      trialDays: p.trialDays, active: p.active, clicks: p.clicks, since: p.createdAt, linkDays: REF_DAYS,
    },
    stats: { ...stats, counts: people.counts, last30: people.last30 },
    referrals: people.referrals,
    payouts,
    documents: documents.map((d) => docForPartner(d)),
  });
}));

/** One of the partner's own documents, with its text. A cancelled one is gone for the partner. */
async function ownDocument(req) {
  const p = await partnerOfUser(req.user);
  const d = p ? await prisma.partnerDocument.findFirst({ where: { id: req.params.id, partnerId: p.id, status: { not: 'void' } } }) : null;
  if (!d) throw notFound('Document not found');
  return d;
}

r.get('/documents/:id', ah(async (req, res) => {
  res.json({ document: docForPartner(await ownDocument(req), true) });
}));

/**
 * Sign a waiting document: the partner types their name and ticks that they agree. Stored with the signature: the
 * account, the time, the address and browser the request came from and a hash of the text that was signed.
 */
r.post('/documents/:id/sign', ah(async (req, res) => {
  const d = await ownDocument(req);
  const b = parse(z.object({ name: z.string().trim().min(2, 'Type your full name to sign').max(120), agree: z.boolean() }), req.body);
  if (!b.agree) throw badRequest('Tick the box to say you have read the document and agree to it');
  if (d.status !== 'sent') throw conflict('This document is already signed');
  const data = {
    status: 'signed', signedAt: new Date(), signerName: b.name, signerUserId: req.user.id, signerEmail: req.user.email,
    signerIp: String(req.ip || '').slice(0, 64) || null, signerAgent: String(req.get('user-agent') || '').slice(0, 300) || null, bodyHash: docHash(d),
  };
  const done = await prisma.partnerDocument.updateMany({ where: { id: d.id, status: 'sent' }, data });
  if (!done.count) throw conflict('This document is already signed');
  await audit(req, 'partner.document_signed', { entityType: 'partner', entityId: d.partnerId, details: { documentId: d.id } });
  res.json({ document: docForPartner({ ...d, ...data }, true) });
}));

export default r;
