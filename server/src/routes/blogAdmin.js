import { Router } from 'express';
import { prisma } from '../db.js';
import { ah, badRequest, notFound, HttpError } from '../lib/errors.js';
import { parse, z } from '../lib/validate.js';
import { randomToken, sha256 } from '../lib/crypto.js';
import { audit } from '../lib/audit.js';
import { broadcast } from '../lib/broadcast.js';
import { config } from '../config.js';
import { slugify } from '../lib/markdown.js';
import {
  CATEGORIES, AUTHORS, SLUG_RE, ROW_SELECT, rowFields, buildPost, postProblems, postWarnings, isLive, refreshBlog,
} from '../lib/blog.js';
import { FEATURE_PAGES } from '../content/featurePages.js';

/**
 * Blog API: write, publish and schedule posts without a code change. Mounted at /api/blog-admin.
 *
 * Who may call it:
 * - a blog API key (Authorization: Bearer ddb_...), which reaches the /posts, /preview, /meta endpoints and nothing else
 *   in the app;
 * - a signed-in administrator (session cookie + CSRF header), who also manages the keys (/keys).
 * Docs: docs/BLOG_API.md.
 */
const r = Router();
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toISOString().slice(0, 10);
const MAX_KEYS = 10;
const MAX_COVER_BYTES = 900 * 1024;

/** Accept a blog API key or an administrator's session. */
const blogAuth = ah(async (req, res, next) => {
  const auth = req.get('authorization') || '';
  if (auth.startsWith('Bearer ddb_')) {
    const row = await prisma.blogApiKey.findUnique({ where: { keyHash: sha256(auth.slice(7).trim()) } });
    if (!row || row.revokedAt) throw new HttpError(401, 'Invalid or revoked blog API key');
    if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > 60_000) {
      await prisma.blogApiKey.update({ where: { id: row.id }, data: { lastUsedAt: new Date() } }).catch(() => {});
    }
    req.blogKey = { id: row.id, name: row.name };
    return next();
  }
  if (req.user && !req.apiToken && req.permissions?.has('admin.settings')) return next();
  throw new HttpError(401, 'Send a blog API key (Authorization: Bearer ddb_...) or sign in as an administrator');
});
/** Keys are managed by administrators in a browser session only. */
const adminOnly = (req, res, next) => (req.user && !req.apiToken && !req.blogKey && req.permissions?.has('admin.settings') ? next() : next(new HttpError(403, 'Only an administrator can manage blog API keys')));

r.use(blogAuth);

const actor = (req) => (req.blogKey ? { key: req.blogKey.name } : { userId: req.user?.id });
const changed = () => broadcast('blog');

const strList = (max, each = 60) => z.array(z.string().trim().min(1).max(each)).max(max);
const FIELDS = {
  slug: z.string().trim().toLowerCase().max(90).regex(SLUG_RE, 'Use lowercase words joined by hyphens, like carrier-follow-up-system'),
  title: z.string().trim().min(5).max(140),
  metaTitle: z.string().trim().max(80),
  metaDescription: z.string().trim().min(50).max(220),
  excerpt: z.string().trim().min(20).max(360),
  body: z.string().min(100).max(80_000),
  category: z.enum(CATEGORIES.map((c) => c.slug)),
  tags: strList(12),
  features: z.array(z.enum(FEATURE_PAGES.map((f) => f.slug))).max(6),
  author: z.enum(Object.keys(AUTHORS)),
  status: z.enum(['draft', 'published']),
  datePublished: z.string().regex(DATE_RE, 'Use YYYY-MM-DD'),
  dateModified: z.string().regex(DATE_RE, 'Use YYYY-MM-DD'),
  imageAlt: z.string().trim().max(240),
  reviewNotes: z.string().max(4000),
};
const createSchema = z.object({
  ...FIELDS,
  slug: FIELDS.slug.optional(),
  metaTitle: FIELDS.metaTitle.optional().default(''),
  tags: FIELDS.tags.optional().default([]),
  features: FIELDS.features.optional().default([]),
  author: FIELDS.author.optional().default('dispatchdesk-team'),
  status: FIELDS.status.optional().default('draft'),
  datePublished: FIELDS.datePublished.optional(),
  dateModified: FIELDS.dateModified.optional(),
  imageAlt: FIELDS.imageAlt.optional().default(''),
  reviewNotes: FIELDS.reviewNotes.optional().default(''),
}).strict();
const patchSchema = z.object(Object.fromEntries(Object.entries(FIELDS).map(([k, v]) => [k, v.optional()]))).strict();

const url = (slug) => `${config.appUrl}/blog/${slug}`;
function serialize(row) {
  const f = rowFields(row);
  const post = buildPost(f);
  return {
    slug: f.slug, title: f.title, metaTitle: f.metaTitle, metaDescription: f.metaDescription, excerpt: f.excerpt, body: f.body,
    category: f.category, tags: f.tags, features: f.features, author: f.author, status: f.status,
    datePublished: f.datePublished, dateModified: f.dateModified, imageAlt: f.imageAlt, reviewNotes: f.reviewNotes, source: f.source,
    live: isLive(post), scheduled: f.status === 'published' && !isLive(post),
    url: url(f.slug), coverImage: `${config.appUrl}${post.image}`, ogImage: `${config.appUrl}${post.ogImage}`,
    words: post.words, readMinutes: post.readMinutes, createdAt: row.createdAt, updatedAt: row.updatedAt,
  };
}
const brief = (row) => {
  const s = serialize(row);
  delete s.body;
  delete s.reviewNotes;
  return s;
};

async function getRow(slug) {
  const row = await prisma.blogPost.findUnique({ where: { slug: String(slug).toLowerCase() }, select: ROW_SELECT });
  if (!row) throw notFound('No post with that slug');
  return row;
}

/** Throw 400 listing every problem, or return the SEO warnings. */
function check(fields) {
  const problems = postProblems(fields);
  if (problems.length) throw badRequest(problems.join('; '));
  return postWarnings(fields);
}

const toData = (f) => ({
  title: f.title, metaTitle: f.metaTitle || '', metaDescription: f.metaDescription, excerpt: f.excerpt, body: f.body, category: f.category,
  tags: JSON.stringify(f.tags || []), features: JSON.stringify(f.features || []), author: f.author, status: f.status,
  datePublished: f.datePublished, dateModified: f.dateModified, imageAlt: f.imageAlt || '', reviewNotes: f.reviewNotes || '', source: 'api',
});

/** Reference data for writing a post. */
r.get('/meta', (req, res) => {
  res.json({
    today: today(),
    categories: CATEGORIES.map(({ slug, name }) => ({ slug, name })),
    authors: Object.values(AUTHORS).map(({ slug, name, role }) => ({ slug, name, role })),
    features: FEATURE_PAGES.map((f) => ({ slug: f.slug, label: f.label, url: `/features/${f.slug}` })),
    markdown: 'Body: ## and ### headings (no #), paragraphs, - and 1. lists (one level), > quotes, **bold**, *italic*, `code`, [text](url), ![alt](src), | tables | with a |---|---:| separator line, \\* for a literal *. No raw HTML.',
  });
});

r.get('/posts', ah(async (req, res) => {
  const status = ['draft', 'published', 'archived'].includes(req.query.status) ? req.query.status : undefined;
  const rows = await prisma.blogPost.findMany({ where: status ? { status } : { status: { not: 'archived' } }, select: ROW_SELECT, orderBy: [{ datePublished: 'desc' }, { slug: 'asc' }] });
  res.json({ items: rows.map(brief) });
}));

r.get('/posts/:slug', ah(async (req, res) => {
  res.json({ post: serialize(await getRow(req.params.slug)) });
}));

/** Validate and render without saving. */
r.post('/preview', ah(async (req, res) => {
  const b = parse(createSchema, req.body);
  const f = { ...b, slug: b.slug || slugify(b.title).slice(0, 80).replace(/-+$/, ''), datePublished: b.datePublished || today(), dateModified: b.dateModified || b.datePublished || today() };
  const problems = postProblems(f);
  const post = buildPost(f);
  res.json({ problems, warnings: postWarnings(f), html: post.html, headings: post.headings, words: post.words, readMinutes: post.readMinutes });
}));

r.post('/posts', ah(async (req, res) => {
  const b = parse(createSchema, req.body);
  const slug = b.slug || slugify(b.title).slice(0, 80).replace(/-+$/, '');
  const f = { ...b, slug, datePublished: b.datePublished || today(), dateModified: b.dateModified || b.datePublished || today() };
  const warnings = check(f);
  if (await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } })) throw new HttpError(409, `A post with the slug "${slug}" already exists. Pick another slug or PATCH /posts/${slug}.`);
  await prisma.blogSlugRedirect.deleteMany({ where: { fromSlug: slug } }); // a new post takes over an old, renamed URL
  const row = await prisma.blogPost.create({ data: { slug, ...toData(f) }, select: ROW_SELECT });
  await audit(req, 'blog.post.create', { entityType: 'blog_post', entityId: slug, details: { ...actor(req), status: f.status } });
  changed();
  res.status(201).json({ post: serialize(row), warnings });
}));

r.patch('/posts/:slug', ah(async (req, res) => {
  const b = parse(patchSchema, req.body);
  const row = await getRow(req.params.slug);
  const cur = rowFields(row);
  const next = { ...cur, ...b };
  // A change to what readers see moves dateModified forward, unless the caller sets it.
  const contentChanged = ['title', 'body', 'excerpt'].some((k) => b[k] !== undefined && b[k] !== cur[k]);
  if (!b.dateModified && contentChanged && cur.status === 'published') next.dateModified = today() > cur.datePublished ? today() : cur.datePublished;
  if (next.dateModified < next.datePublished) next.dateModified = next.datePublished;
  const warnings = check(next);
  const renamed = b.slug && b.slug !== cur.slug;
  if (renamed && await prisma.blogPost.findUnique({ where: { slug: b.slug }, select: { id: true } })) throw new HttpError(409, `A post with the slug "${b.slug}" already exists`);
  const updated = await prisma.$transaction(async (tx) => {
    const out = await tx.blogPost.update({ where: { slug: cur.slug }, data: { ...toData(next), ...(renamed ? { slug: b.slug } : {}) }, select: ROW_SELECT });
    if (renamed) {
      await tx.blogSlugRedirect.deleteMany({ where: { fromSlug: b.slug } });
      await tx.blogSlugRedirect.updateMany({ where: { toSlug: cur.slug }, data: { toSlug: b.slug } });
      await tx.blogSlugRedirect.upsert({ where: { fromSlug: cur.slug }, create: { fromSlug: cur.slug, toSlug: b.slug }, update: { toSlug: b.slug } });
    }
    return out;
  });
  await audit(req, 'blog.post.update', { entityType: 'blog_post', entityId: updated.slug, details: { ...actor(req), fields: Object.keys(b), renamedFrom: renamed ? cur.slug : undefined } });
  changed();
  res.json({ post: serialize(updated), warnings });
}));

/** Publish now, or on a date (YYYY-MM-DD, UTC): a future date schedules the post. */
r.post('/posts/:slug/publish', ah(async (req, res) => {
  const b = parse(z.object({ date: FIELDS.datePublished.optional() }).strict(), req.body || {});
  const row = await getRow(req.params.slug);
  const cur = rowFields(row);
  if (cur.status === 'archived') throw badRequest('This post is archived. Restore it first.');
  const date = b.date || (cur.status === 'published' ? cur.datePublished : today());
  const next = { ...cur, status: 'published', datePublished: date, dateModified: cur.dateModified > date ? cur.dateModified : date };
  const warnings = check(next);
  const updated = await prisma.blogPost.update({ where: { slug: cur.slug }, data: { status: 'published', datePublished: next.datePublished, dateModified: next.dateModified, source: 'api' }, select: ROW_SELECT });
  await audit(req, 'blog.post.publish', { entityType: 'blog_post', entityId: cur.slug, details: { ...actor(req), date } });
  changed();
  res.json({ post: serialize(updated), warnings });
}));

r.post('/posts/:slug/unpublish', ah(async (req, res) => {
  const row = await getRow(req.params.slug);
  const updated = await prisma.blogPost.update({ where: { slug: row.slug }, data: { status: 'draft', source: 'api' }, select: ROW_SELECT });
  await audit(req, 'blog.post.unpublish', { entityType: 'blog_post', entityId: row.slug, details: actor(req) });
  changed();
  res.json({ post: serialize(updated) });
}));

/** Archive (soft delete): the URL answers 404 and the post leaves every list. Restore brings it back as a draft. */
r.delete('/posts/:slug', ah(async (req, res) => {
  const row = await getRow(req.params.slug);
  await prisma.blogPost.update({ where: { slug: row.slug }, data: { status: 'archived', source: 'api' } });
  await audit(req, 'blog.post.archive', { entityType: 'blog_post', entityId: row.slug, details: actor(req) });
  changed();
  res.json({ ok: true });
}));

r.post('/posts/:slug/restore', ah(async (req, res) => {
  const row = await getRow(req.params.slug);
  const updated = await prisma.blogPost.update({ where: { slug: row.slug }, data: { status: 'draft', source: 'api' }, select: ROW_SELECT });
  await audit(req, 'blog.post.restore', { entityType: 'blog_post', entityId: row.slug, details: actor(req) });
  changed();
  res.json({ post: serialize(updated) });
}));

/** Cover image, 1200x630: { webp?: base64, jpeg?: base64 }. The JPEG is used for link previews, the WebP on the page. */
function decodeImage(b64, kind) {
  const buf = Buffer.from(String(b64).replace(/^data:[^,]+,/, ''), 'base64');
  if (!buf.length || buf.length > MAX_COVER_BYTES) throw badRequest(`The ${kind} cover must be under ${Math.round(MAX_COVER_BYTES / 1024)} KB`);
  const ok = kind === 'jpeg' ? buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff : buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP';
  if (!ok) throw badRequest(`That is not a ${kind === 'jpeg' ? 'JPEG' : 'WebP'} image`);
  return buf;
}

r.put('/posts/:slug/cover', ah(async (req, res) => {
  const b = parse(z.object({ webp: z.string().max(1_300_000).optional(), jpeg: z.string().max(1_300_000).optional() }).strict(), req.body);
  if (!b.webp && !b.jpeg) throw badRequest('Send webp and/or jpeg (base64)');
  const row = await getRow(req.params.slug);
  const coverWebp = b.webp ? decodeImage(b.webp, 'webp') : null;
  const coverJpeg = b.jpeg ? decodeImage(b.jpeg, 'jpeg') : null;
  const updated = await prisma.blogPost.update({
    where: { slug: row.slug },
    data: { coverWebp, coverJpeg, coverTypes: [coverWebp && 'webp', coverJpeg && 'jpeg'].filter(Boolean).join(','), coverVersion: { increment: 1 }, source: 'api' },
    select: ROW_SELECT,
  });
  await audit(req, 'blog.post.cover', { entityType: 'blog_post', entityId: row.slug, details: { ...actor(req), webp: !!coverWebp, jpeg: !!coverJpeg } });
  changed();
  res.json({ post: serialize(updated), warnings: coverJpeg ? [] : ['No JPEG: link previews will use the category cover. Send jpeg too.'] });
}));

r.delete('/posts/:slug/cover', ah(async (req, res) => {
  const row = await getRow(req.params.slug);
  const updated = await prisma.blogPost.update({ where: { slug: row.slug }, data: { coverWebp: null, coverJpeg: null, coverTypes: '', coverVersion: 0 }, select: ROW_SELECT });
  changed();
  res.json({ post: serialize(updated) });
}));

/* Keys (administrators in a browser session only) */
const keyOut = (k) => ({ id: k.id, name: k.name, prefix: k.prefix, createdAt: k.createdAt, lastUsedAt: k.lastUsedAt, revokedAt: k.revokedAt, active: !k.revokedAt });

r.get('/keys', adminOnly, ah(async (req, res) => {
  const rows = await prisma.blogApiKey.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ items: rows.map(keyOut) });
}));

r.post('/keys', adminOnly, ah(async (req, res) => {
  const b = parse(z.object({ name: z.string().trim().min(1).max(80) }).strict(), req.body);
  if (await prisma.blogApiKey.count({ where: { revokedAt: null } }) >= MAX_KEYS) throw badRequest(`At most ${MAX_KEYS} active blog API keys. Revoke one first.`);
  const key = `ddb_${randomToken(32)}`;
  const row = await prisma.blogApiKey.create({ data: { name: b.name, prefix: key.slice(0, 12), keyHash: sha256(key), createdById: req.user.id } });
  await audit(req, 'blog.key.create', { entityType: 'blog_api_key', entityId: row.id, details: { name: row.name } });
  res.status(201).json({ key, item: keyOut(row) });
}));

r.delete('/keys/:id', adminOnly, ah(async (req, res) => {
  const row = await prisma.blogApiKey.findUnique({ where: { id: String(req.params.id) } });
  if (!row) throw notFound('Key not found');
  if (!row.revokedAt) await prisma.blogApiKey.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
  await audit(req, 'blog.key.revoke', { entityType: 'blog_api_key', entityId: row.id, details: { name: row.name } });
  res.json({ ok: true });
}));

/** Reload this process's copy now (others reload through the broadcast). Used by tests. */
export const reloadBlog = () => refreshBlog(prisma);
export default r;
