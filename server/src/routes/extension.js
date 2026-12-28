import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { ah, unavailable, forbidden, unauthorized } from '../lib/errors.js';
import { prisma } from '../db.js';
import { parse, z } from '../lib/validate.js';
import { randomToken, sha256 } from '../lib/crypto.js';
import { audit } from '../lib/audit.js';
import { makeLimiter } from '../middleware/security.js';
import { createZip, folderEntries } from '../services/zip.js';

/**
 * Browser extension distribution. The zip is built on the fly from the `extension/` folder
 * and includes a generated config.json pointing the extension at this server.
 */
const r = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function extensionDir() {
  const candidates = [
    process.env.EXTENSION_DIR,
    path.resolve(__dirname, '../../../extension'), // repo layout: server/src/routes → extension
    '/app/extension', // Docker runtime image
  ].filter(Boolean);
  return candidates.find((d) => fs.existsSync(path.join(d, 'manifest.json'))) || null;
}

function manifest(dir) {
  return JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
}

/**
 * One-click connect. The extension asks for its own access token with the session of the browser it runs in, so the
 * user never copies a token: signed in to DispatchDesk in this browser means the extension can connect.
 *   - Only a browser extension may call it: the Origin header must be chrome-extension:// (or moz-extension://). A web
 *     page cannot send that Origin, and its cross-site POST carries no SameSite=Lax session cookie anyway. That is why
 *     this one route is outside the CSRF header check (middleware/security.js).
 *   - A token cannot mint a token: the session cookie is required.
 *   - One token per browser: `device` is a random id the extension keeps; connecting again replaces that browser's
 *     token instead of adding one. The token expires after 90 days; the extension then connects again by itself.
 */
const CONNECT_DAYS = 90;
const connectLimiter = makeLimiter('extension-connect', 10 * 60_000, 30, 'Too many connection attempts. Wait a few minutes.');
const extensionOrigin = (req) => /^(chrome|moz)-extension:\/\/[a-z0-9-]{8,64}$/i.test(req.get('origin') || '');

r.post('/connect', connectLimiter, ah(async (req, res) => {
  if (!extensionOrigin(req)) throw forbidden('Only the DispatchDesk browser extension can connect this way');
  if (req.apiToken || !req.cookies?.dd_session) throw unauthorized('Sign in to DispatchDesk in this browser first');
  const { device } = parse(z.object({ device: z.string().regex(/^[a-z0-9-]{8,64}$/i, 'Bad device id') }), req.body);
  const name = `Browser extension ${device.slice(0, 6)}`;
  const token = `ddk_${randomToken(32)}`;
  const [, row] = await prisma.$transaction([
    prisma.apiToken.updateMany({ where: { userId: req.user.id, name, revokedAt: null }, data: { revokedAt: new Date() } }),
    prisma.apiToken.create({ data: { userId: req.user.id, name, prefix: token.slice(0, 12), tokenHash: sha256(token), expiresAt: new Date(Date.now() + CONNECT_DAYS * 86_400_000) } }),
  ]);
  await audit(req, 'token.create', { entityType: 'api_token', entityId: row.id, details: { name, via: 'extension_connect' } });
  res.status(201).json({ token, expiresAt: row.expiresAt, user: { id: req.user.id, name: req.user.name, email: req.user.email } });
}));

r.get('/info', ah(async (req, res) => {
  const dir = extensionDir();
  if (!dir) throw unavailable('The extension files are not available on this server');
  const m = manifest(dir);
  res.json({ name: m.name, version: m.version, appUrl: config.appUrl });
}));

// The zip only changes with the extension files (a new deploy restarts every process) or the app URL, so each
// process builds it once (deflate level 9 over the whole folder is too much CPU to repeat per download).
let built = null; // { key, zip, etag, root }

function buildZip(dir) {
  const m = manifest(dir);
  const key = `${dir}|${m.version}|${config.appUrl}|${fs.statSync(path.join(dir, 'manifest.json')).mtimeMs}`;
  if (built?.key === key) return built;
  const root = `dispatchdesk-companion-${m.version}`;
  const entries = folderEntries(dir, root).filter((e) => !e.name.endsWith('/config.json') && !e.name.endsWith('/manifest.json'));
  entries.push({ name: `${root}/config.json`, data: Buffer.from(`${JSON.stringify({ appUrl: config.appUrl }, null, 2)}\n`) });
  // This server is a normal site permission of the copy it hands out, so the extension can connect right after the
  // install with the session of the browser (POST /connect above), with no permission question and no token to paste.
  const origin = new URL(config.appUrl).origin;
  entries.push({ name: `${root}/manifest.json`, data: Buffer.from(`${JSON.stringify({ ...m, host_permissions: [`${origin}/*`, ...(m.host_permissions || [])] }, null, 2)}\n`) });
  const zip = createZip(entries);
  built = { key, zip, root, etag: `"${crypto.createHash('sha1').update(zip).digest('base64url')}"` };
  return built;
}

r.get('/download', ah(async (req, res) => {
  const dir = extensionDir();
  if (!dir) throw unavailable('The extension files are not available on this server');
  const { zip, root, etag } = buildZip(dir);
  res.set({ ETag: etag, 'Cache-Control': 'private, max-age=3600' });
  if (req.headers['if-none-match'] === etag) return res.status(304).end();
  res.set({
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="${root}.zip"`,
    'Content-Length': zip.length,
  });
  res.send(zip);
}));

export default r;
