import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, badRequest } from '../lib/errors.js';
import { verifyPayload, sha256 } from '../lib/crypto.js';
import { getSettings } from '../lib/settings.js';
import { publicFormLimiter } from '../middleware/security.js';
import { siteFeatures } from '../lib/siteFeatures.js';
import { REF_COOKIE, partnerByCode, partnerOffer, setRefCookie } from '../services/partners.js';

const r = Router();

/**
 * Unsubscribe links in outbound email carry a signed { o: ownerId, e: email } token.
 * GET previews, POST (also RFC 8058 one-click) applies. Both are idempotent.
 */
function decode(req) {
  const payload = verifyPayload(String(req.query.token || req.body?.token || ''));
  if (!payload?.o || !payload?.e) throw badRequest('This unsubscribe link is invalid or has expired');
  return { ownerId: String(payload.o), email: String(payload.e).toLowerCase() };
}

const ANNOUNCEMENT_KEYS = ['announcement.enabled', 'announcement.text', 'announcement.linkUrl', 'announcement.linkLabel', 'announcement.tone', 'announcement.audience'];

/**
 * Partner links (services/partners.js). POST /ref { code }: the site calls it when a visitor arrives with ?ref=<code>;
 * it remembers the partner in a cookie for the sign-up. GET /ref: the offer of the remembered partner, for the sign-up
 * page. The first partner link a browser opens keeps the credit until it expires.
 */
r.post('/ref', publicFormLimiter, ah(async (req, res) => {
  const partner = await partnerByCode(req.body?.code);
  if (!partner) return res.json({ partner: null });
  const held = await partnerByCode(req.cookies?.[REF_COOKIE]);
  if (held && held.id !== partner.id) return res.json({ partner: partnerOffer(held) });
  if (!held) {
    setRefCookie(res, partner.code);
    await prisma.partner.update({ where: { id: partner.id }, data: { clicks: { increment: 1 } } });
  }
  res.json({ partner: partnerOffer(partner) });
}));

r.get('/ref', ah(async (req, res) => {
  const partner = await partnerByCode(req.cookies?.[REF_COOKIE]);
  res.set('Cache-Control', 'no-store');
  res.json({ partner: partner ? partnerOffer(partner) : null });
}));

/** Public contact details for the site footer (the support email from Admin → System settings). */
r.get('/contact', ah(async (req, res) => {
  const s = await getSettings(['app.supportEmail']);
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ supportEmail: s['app.supportEmail'] || null });
}));

/** What the public site and the app show: the support email and the optional parts (marketplace, live training). */
r.get('/site', ah(async (req, res) => {
  const [s, features] = await Promise.all([getSettings(['app.supportEmail']), siteFeatures()]);
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ supportEmail: s['app.supportEmail'] || null, features });
}));

/** The announcement bar set in Admin → System settings (null when off). `id` changes with the content. */
r.get('/announcement', ah(async (req, res) => {
  const s = await getSettings(ANNOUNCEMENT_KEYS);
  res.set('Cache-Control', 'public, max-age=60');
  if (s['announcement.enabled'] !== 'true' || !s['announcement.text']) return res.json({ announcement: null });
  const a = {
    text: s['announcement.text'], linkUrl: s['announcement.linkUrl'] || null, linkLabel: s['announcement.linkLabel'] || null,
    tone: s['announcement.tone'] || 'info', audience: s['announcement.audience'] || 'everyone',
  };
  res.json({ announcement: { id: sha256(JSON.stringify(a)).slice(0, 12), ...a } });
}));

r.get('/unsubscribe', ah(async (req, res) => {
  const { ownerId, email } = decode(req);
  const [owner, existing] = await Promise.all([
    prisma.user.findUnique({ where: { id: ownerId }, select: { name: true } }),
    prisma.emailSuppression.findUnique({ where: { ownerId_email: { ownerId, email } } }),
  ]);
  if (!owner) throw badRequest('This unsubscribe link is no longer valid');
  res.json({ email, sender: owner.name, unsubscribed: !!existing });
}));

r.post('/unsubscribe', publicFormLimiter, ah(async (req, res) => {
  const { ownerId, email } = decode(req);
  const owner = await prisma.user.findUnique({ where: { id: ownerId }, select: { id: true } });
  if (!owner) throw badRequest('This unsubscribe link is no longer valid');
  await prisma.emailSuppression.upsert({
    where: { ownerId_email: { ownerId, email } },
    create: { ownerId, email, reason: 'unsubscribed' },
    update: {},
  });
  await prisma.carrier.updateMany({ where: { ownerId, email }, data: { doNotEmail: true } });
  await prisma.email.updateMany({ where: { userId: ownerId, toEmail: email, status: 'scheduled' }, data: { status: 'canceled', error: 'Recipient unsubscribed' } });
  await prisma.sequenceEnrollment.updateMany({
    where: { userId: ownerId, status: 'active', carrier: { email } },
    data: { status: 'stopped', stopReason: 'unsubscribed', nextStepAt: null },
  });
  res.json({ ok: true, email, unsubscribed: true });
}));

export default r;
