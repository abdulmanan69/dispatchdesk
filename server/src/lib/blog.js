import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { renderMarkdown, inline } from './markdown.js';
import { FEATURE_BY_SLUG } from '../content/featurePages.js';
import { FEATURE_SCENES, sceneForSlug, illustrationHtml } from '../content/illustrations/pick.js';
import { onBroadcast } from './broadcast.js';

/**
 * The blog at /blog. Posts live in the BlogPost table: written through the blog API (routes/blogAdmin.js) or imported
 * from Markdown files in server/src/content/blog/posts/<slug>.md (syncRepoPosts). Each server process keeps the posts in
 * memory (refreshBlog) and reloads them when any process changes one (broadcast "blog"). The server renders every blog page to full HTML (for crawlers and the first paint); the React app shows the same
 * HTML inside the site layout and fetches it from GET /api/public/blog on client-side navigation.
 *
 * A post is live when status is "published" and datePublished is today or earlier (UTC). Drafts and scheduled posts
 * answer at their URL with noindex and a banner, and are left out of lists, the sitemap and the feed.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POSTS_DIR = path.resolve(__dirname, '../content/blog/posts');
const SITE = 'DispatchDesk';
const PAGE_SIZE = 9;
const WORDS_PER_MINUTE = 225;

export const CATEGORIES = [
  { slug: 'dispatch-operations', name: 'Dispatch operations', intro: 'Running the desk day to day: loads, brokers, paperwork, invoices and the habits that keep trucks moving.' },
  { slug: 'carrier-acquisition', name: 'Carrier acquisition', intro: 'Finding carriers worth calling, vetting them, and turning a list of names into signed customers.' },
  { slug: 'sales-and-follow-up', name: 'Sales and follow-up', intro: 'Calling, sequences and follow-ups: the part of dispatch sales where most deals are won or quietly lost.' },
  { slug: 'tools-and-tech', name: 'Tools and tech', intro: 'The software side of a dispatch desk: CRMs, dialers, extensions and what each one is actually for.' },
  { slug: 'starting-a-dispatch-business', name: 'Starting a dispatch business', intro: 'Getting a truck dispatching business off the ground: the first carriers, the first agreements, the first systems.' },
];
const CATEGORY_BY_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

/** Authors. The bio carries a link to the site, which travels with quoted or syndicated posts. */
export const AUTHORS = {
  'dispatchdesk-team': {
    slug: 'dispatchdesk-team',
    name: 'DispatchDesk Team',
    role: 'The team that builds DispatchDesk',
    initials: 'DD',
    type: 'Organization',
    bio: 'We build DispatchDesk, the sales CRM and dispatch desk for truck dispatchers. We write about finding carriers, following up on time and running a dispatch desk that does not leak deals.',
  },
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const today = (now = new Date()) => now.toISOString().slice(0, 10);
const fmtDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const abs = (p) => `${config.appUrl}${p}`;
/** A post date (a UTC day) as a full timestamp with a time zone, which Google asks for in Article data. */
const isoTime = (d) => `${d}T12:00:00+00:00`;

/** Frontmatter: one `key: value` per line; `[a, b]` for lists. */
export function parseFrontmatter(text) {
  const src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else v = v.replace(/^["'](.*)["']$/, '$1');
    data[kv[1]] = v;
  }
  return { data, body: src.slice(m[0].length) };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

/** Problems with a post's fields (shared by the repo files and the blog API); empty when the post is valid. */
export function postProblems(f) {
  const out = [];
  if (!SLUG_RE.test(f.slug || '')) out.push('slug must be lowercase words joined by hyphens, like carrier-follow-up-system');
  for (const k of ['title', 'metaDescription', 'excerpt', 'body']) if (!String(f[k] || '').trim()) out.push(`${k} is required`);
  if (!CATEGORY_BY_SLUG[f.category]) out.push(`category must be one of: ${CATEGORIES.map((c) => c.slug).join(', ')}`);
  if (!AUTHORS[f.author]) out.push(`author must be one of: ${Object.keys(AUTHORS).join(', ')}`);
  if (!DATE.test(f.datePublished || '')) out.push('datePublished must be YYYY-MM-DD');
  if (f.dateModified && !DATE.test(f.dateModified)) out.push('dateModified must be YYYY-MM-DD');
  if (!['draft', 'published', 'archived'].includes(f.status)) out.push('status must be draft or published');
  if (/^#\s/m.test(f.body || '')) out.push('body must not contain a "# " heading: the page prints the title as the H1 (use ## and ###)');
  return out;
}

/** SEO advice that does not block saving. */
export function postWarnings(f) {
  const out = [];
  const t = (f.metaTitle || f.title || '').length;
  if (t > 55) out.push(`The search title is ${t} characters; 55 or fewer keeps it whole in Google. Set metaTitle to a shorter one.`);
  const d = (f.metaDescription || '').length;
  if (d < 120 || d > 160) out.push(`metaDescription is ${d} characters; aim for 140 to 160.`);
  const links = (String(f.body || '').match(/\]\(\/(features|pricing|register)[^)]*\)/g) || []).length;
  if (links < 2) out.push('Link to at least two product pages in the body (/features/<slug>, /pricing or /register).');
  if (!(f.features || []).length) out.push('Set features to the product areas the post covers; they power the links in the try-it box and on feature pages.');
  if (!f.imageAlt) out.push('Set imageAlt, the description of the cover image.');
  return out;
}

/** Read the Markdown files in the repo. Invalid files throw, so a broken file fails the tests, not the site. */
export function readRepoPosts(dir = POSTS_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const f = {
      slug: file.slice(0, -3),
      title: data.title || '',
      metaTitle: data.metaTitle || '',
      metaDescription: data.metaDescription || '',
      excerpt: data.excerpt || '',
      body,
      category: data.category,
      tags: Array.isArray(data.tags) ? data.tags : [],
      features: Array.isArray(data.features) ? data.features : [],
      author: data.author || 'dispatchdesk-team',
      status: data.status,
      datePublished: data.datePublished,
      dateModified: data.dateModified || data.datePublished,
      imageAlt: data.imageAlt || '',
      reviewNotes: data.reviewNotes || '',
      hash: sha256(raw),
    };
    const problems = postProblems(f);
    if (problems.length) throw new Error(`Blog post ${file}: ${problems.join('; ')}`);
    return f;
  });
}

/** Cover files shipped with the client build (tools/blog-covers.py writes them to client/public/img/blog). */
const COVER_DIRS = [
  process.env.CLIENT_DIST && path.join(process.env.CLIENT_DIST, 'img', 'blog'),
  path.resolve(__dirname, '../../../client/dist/img/blog'),
  path.resolve(__dirname, '../../../client/public/img/blog'),
].filter(Boolean);
const coverFile = new Map();
const hasCoverFile = (name) => {
  if (!coverFile.has(name)) coverFile.set(name, COVER_DIRS.some((d) => fs.existsSync(path.join(d, name))));
  return coverFile.get(name);
};

/** The page model of one post. Covers: an uploaded one, else the post's file from the repo, else its category's. */
export function buildPost(f) {
  const rendered = renderMarkdown(f.body, { appUrl: config.appUrl });
  const types = String(f.coverTypes || '').split(',');
  const up = (ext) => `/img/blog-u/${f.slug}-${f.coverVersion}.${ext}`;
  const image = f.coverVersion && types.includes('webp') ? up('webp')
    : f.coverVersion && types.includes('jpeg') ? up('jpg')
      : hasCoverFile(`${f.slug}.webp`) ? `/img/blog/${f.slug}.webp` : `/img/blog/category-${f.category}.webp`;
  const ogImage = f.coverVersion && types.includes('jpeg') ? up('jpg')
    : hasCoverFile(`${f.slug}.jpg`) ? `/img/blog/${f.slug}.jpg` : `/img/blog/category-${f.category}.jpg`;
  return {
    slug: f.slug,
    title: f.title,
    metaTitle: f.metaTitle || '',
    metaDescription: f.metaDescription,
    excerpt: f.excerpt,
    category: f.category,
    tags: f.tags || [],
    author: f.author,
    datePublished: f.datePublished,
    dateModified: f.dateModified && f.dateModified > f.datePublished ? f.dateModified : f.datePublished,
    status: f.status,
    features: (f.features || []).filter((x) => FEATURE_BY_SLUG[x]),
    image,
    ogImage,
    imageAlt: f.imageAlt || f.title,
    html: rendered.html,
    headings: rendered.headings,
    words: rendered.words,
    readMinutes: Math.max(1, Math.round(rendered.words / WORDS_PER_MINUTE)),
  };
}

/** Read and render the repo files (tests and tools). */
export const loadPosts = (dir = POSTS_DIR) => readRepoPosts(dir).map(buildPost);

// Until the database has been read (refreshBlog at startup), pages come straight from the repo files.
let POSTS = loadPosts();
let REDIRECTS = new Map();
/** Tests swap the post set. */
export function setPostsForTest(posts, redirects = new Map()) { POSTS = posts; REDIRECTS = redirects; }
export const allPosts = () => POSTS;

const parseList = (s) => { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v.map(String) : []; } catch { return []; } };
/** A database row as post fields (covers left out). */
export const rowFields = (r) => ({ ...r, tags: parseList(r.tags), features: parseList(r.features) });
export const ROW_SELECT = {
  slug: true, title: true, metaTitle: true, metaDescription: true, excerpt: true, body: true, category: true, tags: true, features: true,
  author: true, status: true, datePublished: true, dateModified: true, imageAlt: true, reviewNotes: true, source: true,
  coverTypes: true, coverVersion: true, createdAt: true, updatedAt: true,
};

/**
 * Import the repo files into the database: new files are added, and posts the repo still owns (source "repo") follow
 * their file. A post changed through the blog API (source "api") is left alone, and so is a slug that was renamed.
 */
export async function syncRepoPosts(prisma, dir = POSTS_DIR) {
  const files = readRepoPosts(dir);
  const rows = new Map((await prisma.blogPost.findMany({ select: { slug: true, source: true, repoHash: true } })).map((r) => [r.slug, r]));
  const renamed = new Set((await prisma.blogSlugRedirect.findMany({ select: { fromSlug: true } })).map((r) => r.fromSlug));
  let changed = 0;
  for (const f of files) {
    const row = rows.get(f.slug);
    const data = {
      title: f.title, metaTitle: f.metaTitle, metaDescription: f.metaDescription, excerpt: f.excerpt, body: f.body, category: f.category,
      tags: JSON.stringify(f.tags), features: JSON.stringify(f.features), author: f.author, status: f.status,
      datePublished: f.datePublished, dateModified: f.dateModified, imageAlt: f.imageAlt, reviewNotes: f.reviewNotes, source: 'repo', repoHash: f.hash,
    };
    if (!row) {
      if (renamed.has(f.slug)) continue;
      await prisma.blogPost.create({ data: { slug: f.slug, ...data } }).catch((err) => { if (err?.code !== 'P2002') throw err; });
      changed += 1;
    } else if (row.source === 'repo' && row.repoHash !== f.hash) {
      await prisma.blogPost.update({ where: { slug: f.slug }, data });
      changed += 1;
    }
  }
  return changed;
}

/** Start the blog in this process: read the posts now and again whenever any process changes one. */
export async function startBlog(prisma) {
  onBroadcast('blog', () => { refreshBlog(prisma).catch((err) => console.error(`[blog] reload failed: ${err.message}`)); });
  await refreshBlog(prisma);
}

/** Load the posts and slug redirects from the database into this process. */
export async function refreshBlog(prisma) {
  const [rows, redirects] = await Promise.all([
    prisma.blogPost.findMany({ where: { status: { not: 'archived' } }, select: ROW_SELECT }),
    prisma.blogSlugRedirect.findMany(),
  ]);
  POSTS = rows.map((r) => buildPost(rowFields(r)));
  REDIRECTS = new Map(redirects.map((r) => [r.fromSlug, r.toSlug]));
  return POSTS.length;
}

export const isLive = (p, now = new Date()) => p.status === 'published' && p.datePublished <= today(now);
/** Live posts, newest first. */
export const livePosts = (now = new Date()) => POSTS.filter((p) => isLive(p, now)).sort((a, b) => (b.datePublished.localeCompare(a.datePublished) || a.title.localeCompare(b.title)));
export const postsForFeature = (feature, now = new Date()) => livePosts(now).filter((p) => p.features.includes(feature));

function relatedPosts(post, now) {
  const others = livePosts(now).filter((p) => p.slug !== post.slug);
  const score = (p) => (p.category === post.category ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length + p.features.filter((f) => post.features.includes(f)).length;
  return others.map((p) => ({ p, s: score(p) })).sort((a, b) => b.s - a.s || b.p.datePublished.localeCompare(a.p.datePublished)).slice(0, 3).map((x) => x.p);
}

/* ------------------------------------------------------------------ */
/* HTML                                                                */
/* ------------------------------------------------------------------ */

function crumbsHtml(crumbs) {
  return `<nav class="blog-crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) => (i === crumbs.length - 1
    ? `<li aria-current="page">${esc(c.name)}</li>`
    : `<li><a href="${esc(c.path)}">${esc(c.name)}</a></li>`)).join('')}</ol></nav>`;
}

const catLink = (slug) => { const c = CATEGORY_BY_SLUG[slug]; return `<a class="blog-cat blog-cat--${esc(slug)}" href="/blog/category/${esc(slug)}">${esc(c.name)}</a>`; };
const dateLine = (p) => `<time datetime="${p.datePublished}">${fmtDate(p.datePublished)}</time><span aria-hidden="true"> · </span>${p.readMinutes} min read`;

function card(p, { lead = false, heading = 'h2' } = {}) {
  const h = heading;
  return `<article class="blog-card${lead ? ' blog-card--lead' : ''}">
<a class="blog-card-img" href="/blog/${p.slug}" tabindex="-1" aria-hidden="true"><img src="${p.image}" alt="" width="1200" height="630" loading="${lead ? 'eager' : 'lazy'}" decoding="async" /></a>
<div class="blog-card-body">${catLink(p.category)}
<${h} class="blog-card-title"><a href="/blog/${p.slug}">${esc(p.title)}</a></${h}>
<p class="blog-card-excerpt">${esc(p.excerpt)}</p>
<p class="blog-card-meta">${dateLine(p)}</p></div>
</article>`;
}

function ctaHtml(post) {
  const feats = (post?.features || []).map((f) => FEATURE_BY_SLUG[f]).filter(Boolean).slice(0, 3);
  return `<aside class="blog-cta" aria-label="Try DispatchDesk">
<div><p class="blog-cta-title">Try DispatchDesk free for 14 days</p>
<p>The sales CRM and dispatch desk for truck dispatchers: carrier leads from the FMCSA census, a power dialer that uses your own phone service, sequences and follow-ups. No card needed.</p>
${feats.length ? `<p class="blog-cta-links">${feats.map((f) => `<a href="/features/${f.slug}">${esc(f.label)}</a>`).join('<span aria-hidden="true"> · </span>')}<span aria-hidden="true"> · </span><a href="/pricing">Pricing</a></p>` : '<p class="blog-cta-links"><a href="/features">All features</a><span aria-hidden="true"> · </span><a href="/pricing">Pricing</a></p>'}</div>
<a class="blog-btn" href="/register">Start free trial</a>
</aside>`;
}

/** The illustration next to a blog heading: decorative, drawn in the site's own style (content/illustrations). */
const art = (scene, id) => `<div class="blog-art">${illustrationHtml(scene, id)}</div>`;
const postScene = (post) => FEATURE_SCENES[(post.features || [])[0]] || sceneForSlug(post.slug, 'blog');

const avatar = (a, tag = 'span') => `<${tag} class="blog-avatar" aria-hidden="true">${esc(a.initials)}</${tag}>`;

function postHtml(post, now) {
  const a = AUTHORS[post.author];
  const live = isLive(post, now);
  const banner = live ? '' : `<p class="blog-banner" role="status">${post.status === 'draft' ? 'Draft: not published and hidden from search engines.' : `Scheduled for ${fmtDate(post.datePublished)}: hidden from search engines until then.`}</p>`;
  const toc = post.headings.filter((h) => h.level === 2);
  const related = live ? relatedPosts(post, now) : [];
  const updated = post.dateModified !== post.datePublished ? `<span aria-hidden="true"> · </span>Updated <time datetime="${post.dateModified}">${fmtDate(post.dateModified)}</time>` : '';
  return `<article class="blog blog-post" data-blog-path="/blog/${post.slug}">
${crumbsHtml([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }])}
${banner}
<header class="blog-post-head blog-with-art">
<div>${catLink(post.category)}
<h1>${esc(post.title)}</h1>
<p class="blog-dek">${esc(post.excerpt)}</p>
<div class="blog-byline">${avatar(a)}<div><a href="/blog/author/${a.slug}">${esc(a.name)}</a><p><time datetime="${post.datePublished}">${fmtDate(post.datePublished)}</time>${updated}<span aria-hidden="true"> · </span>${post.readMinutes} min read</p></div></div></div>
${art(postScene(post), 'isoblogpost')}
</header>
<figure class="blog-cover"><img src="${post.image}" alt="${esc(post.imageAlt)}" width="1200" height="630" fetchpriority="high" decoding="async" /></figure>
<div class="blog-layout">
${toc.length >= 3 ? `<nav class="blog-toc" aria-label="On this page"><p>On this page</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${inline(h.text)}</a></li>`).join('')}</ol></nav>` : ''}
<div class="blog-body">
${post.html}
</div>
</div>
${ctaHtml(post)}
<section class="blog-author" aria-label="About the author">${avatar(a)}<div><p class="blog-author-name"><a href="/blog/author/${a.slug}">${esc(a.name)}</a></p><p class="blog-author-role">${esc(a.role)}</p><p>${esc(a.bio)} <a href="${esc(config.appUrl)}/">dispatchdeskcrm.com</a></p></div></section>
${related.length ? `<section class="blog-related" aria-labelledby="related-posts"><h2 id="related-posts">Related posts</h2><div class="blog-grid">${related.map((p) => card(p, { heading: 'h3' })).join('\n')}</div></section>` : ''}
</article>`;
}

function pagerHtml(page, pages) {
  if (pages <= 1) return '';
  const href = (n) => (n === 1 ? '/blog' : `/blog/page/${n}`);
  const nums = Array.from({ length: pages }, (_, i) => i + 1).map((n) => (n === page ? `<span aria-current="page">${n}</span>` : `<a href="${href(n)}">${n}</a>`)).join('');
  return `<nav class="blog-pager" aria-label="Blog pages">${page > 1 ? `<a rel="prev" href="${href(page - 1)}">Newer posts</a>` : '<span></span>'}<div>${nums}</div>${page < pages ? `<a rel="next" href="${href(page + 1)}">Older posts</a>` : '<span></span>'}</nav>`;
}

function catNav(active) {
  return `<nav class="blog-cats" aria-label="Blog categories"><a href="/blog"${active ? '' : ' aria-current="page"'}>All posts</a>${CATEGORIES.map((c) => `<a href="/blog/category/${c.slug}"${active === c.slug ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`).join('')}</nav>`;
}

function indexHtml(page, now) {
  const posts = livePosts(now);
  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const slice = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const [lead, ...rest] = page === 1 ? slice : [null, ...slice];
  return `<div class="blog blog-index" data-blog-path="${page === 1 ? '/blog' : `/blog/page/${page}`}">
${crumbsHtml(page === 1 ? [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }] : [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: `Page ${page}`, path: `/blog/page/${page}` }])}
<header class="blog-hero blog-with-art">
<div><p class="blog-eyebrow">DispatchDesk blog</p>
<h1>${page === 1 ? 'Playbooks for truck dispatchers' : `Playbooks for truck dispatchers, page ${page}`}</h1>
<p>How to find carriers worth calling, follow up until they sign, and run a dispatch desk that keeps trucks moving. Written by the team that builds DispatchDesk.</p>
${catNav(null)}</div>
${art('blog', 'isoblogindex')}
</header>
${lead ? card(lead, { lead: true }) : ''}
${rest.length ? `<div class="blog-grid">${rest.map((p) => card(p)).join('\n')}</div>` : ''}
${posts.length ? '' : '<p class="blog-empty">The first posts are on their way.</p>'}
${pagerHtml(page, pages)}
${ctaHtml(null)}
</div>`;
}

function listHtml({ kind, slug, title, intro, posts, crumbs, head = '' }) {
  return `<div class="blog blog-index" data-blog-path="/blog/${kind}/${slug}">
${crumbsHtml(crumbs)}
<header class="blog-hero blog-with-art">
<div>${head}
<h1>${esc(title)}</h1>
<p>${esc(intro)}</p>
${kind === 'category' ? catNav(slug) : ''}</div>
${art(kind === 'category' ? sceneForSlug(slug, 'blog') : 'blog', 'isobloglist')}
</header>
${posts.length ? `<div class="blog-grid">${posts.map((p) => card(p)).join('\n')}</div>` : '<p class="blog-empty">No posts here yet. <a href="/blog">See all posts</a>.</p>'}
${ctaHtml(null)}
</div>`;
}

function notFoundHtml() {
  return `<div class="blog blog-index" data-blog-path="/blog/404">
${crumbsHtml([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Not found', path: '/blog' }])}
<header class="blog-hero"><h1>This post could not be found</h1><p>It may have moved. <a href="/blog">See all posts</a>.</p></header>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Routing, meta and structured data                                   */
/* ------------------------------------------------------------------ */

const PUBLISHER = () => ({ '@type': 'Organization', name: SITE, url: abs('/'), logo: { '@type': 'ImageObject', url: abs('/icons/icon-512.png') } });

function breadcrumbLd(crumbs) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path === '/' ? '/' : c.path) })) };
}

function authorLd(a) {
  return a.type === 'Person'
    ? { '@type': 'Person', name: a.name, url: abs(`/blog/author/${a.slug}`) }
    : { '@type': 'Organization', name: a.name, url: abs(`/blog/author/${a.slug}`) };
}

const blogTitle = (s) => `${s} · ${SITE} Blog`;

/**
 * Everything for one /blog URL: { status, redirect?, meta, html }.
 * meta: { title, description, image, imageType, ogType, noindex, ld, article? }.
 */
export function resolveBlog(rawPath, now = new Date()) {
  const p = String(rawPath || '/blog').split('?')[0];
  if (p.length > 1 && p.endsWith('/')) return { status: 301, redirect: p.replace(/\/+$/, '') };
  const parts = p.split('/').filter(Boolean); // ['blog', ...]
  if (parts[0] !== 'blog') return null;
  const listMeta = (title, description, crumbs, path) => ({
    title, description, image: '/og/og-default.png', imageType: 'image/png', ogType: 'website', noindex: false,
    ld: [breadcrumbLd(crumbs), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: abs(path), description }],
  });

  // /blog and /blog/page/N
  if (parts.length === 1 || (parts[1] === 'page' && parts.length === 3)) {
    const n = parts.length === 1 ? 1 : Number(parts[2]);
    if (parts.length === 3 && (!/^\d+$/.test(parts[2]) || n < 1)) return notFound();
    if (parts.length === 3 && n === 1) return { status: 301, redirect: '/blog' };
    const pages = Math.max(1, Math.ceil(livePosts(now).length / PAGE_SIZE));
    if (n > pages) return notFound();
    const crumbs = n === 1 ? [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }] : [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: `Page ${n}`, path: `/blog/page/${n}` }];
    const title = n === 1 ? blogTitle('Playbooks for truck dispatchers') : blogTitle(`Playbooks for truck dispatchers, page ${n}`);
    const description = 'Practical guides for truck dispatchers: finding carriers in the FMCSA census, calling and following up, onboarding carriers and running the dispatch desk.';
    return { status: 200, meta: listMeta(title, description, crumbs, n === 1 ? '/blog' : `/blog/page/${n}`), html: indexHtml(n, now) };
  }

  if (parts[1] === 'category' && parts.length === 3) {
    const c = CATEGORY_BY_SLUG[parts[2]];
    if (!c) return notFound();
    const posts = livePosts(now).filter((x) => x.category === c.slug);
    const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: c.name, path: `/blog/category/${c.slug}` }];
    const meta = listMeta(blogTitle(c.name), c.intro, crumbs, `/blog/category/${c.slug}`);
    meta.noindex = posts.length === 0;
    return { status: 200, meta, html: listHtml({ kind: 'category', slug: c.slug, title: c.name, intro: c.intro, posts, crumbs, head: '<p class="blog-eyebrow">Category</p>' }) };
  }

  if (parts[1] === 'author' && parts.length === 3) {
    const a = AUTHORS[parts[2]];
    if (!a) return notFound();
    const posts = livePosts(now).filter((x) => x.author === a.slug);
    const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: a.name, path: `/blog/author/${a.slug}` }];
    const meta = listMeta(blogTitle(a.name), `Articles by ${a.name} on finding carriers, following up on time and running a truck dispatch desk.`, crumbs, `/blog/author/${a.slug}`);
    meta.ld.push({ '@context': 'https://schema.org', ...authorLd(a), description: a.bio });
    meta.noindex = posts.length === 0;
    const head = `<div class="blog-author blog-author--head">${avatar(a)}<p class="blog-author-role">${esc(a.role)}</p></div>`;
    return { status: 200, meta, html: listHtml({ kind: 'author', slug: a.slug, title: a.name, intro: a.bio, posts, crumbs, head }) };
  }

  if (parts.length === 2 && parts[1] !== 'page' && parts[1] !== 'category' && parts[1] !== 'author') {
    const post = POSTS.find((x) => x.slug === parts[1]);
    if (!post) {
      // A renamed post answers its old URL with a 301 (follows a chain of renames, a few hops at most).
      let to = REDIRECTS.get(parts[1]);
      for (let i = 0; i < 5 && to && REDIRECTS.has(to) && !POSTS.some((x) => x.slug === to); i += 1) to = REDIRECTS.get(to);
      return to && POSTS.some((x) => x.slug === to) ? { status: 301, redirect: `/blog/${to}` } : notFound();
    }
    const a = AUTHORS[post.author];
    const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }];
    const url = abs(`/blog/${post.slug}`);
    const meta = {
      title: `${post.metaTitle || post.title} · ${SITE}`,
      description: post.metaDescription,
      image: post.ogImage,
      imageType: 'image/jpeg',
      alt: post.imageAlt,
      ogType: 'article',
      noindex: !isLive(post, now),
      article: { published: isoTime(post.datePublished), modified: isoTime(post.dateModified), section: CATEGORY_BY_SLUG[post.category].name, tags: post.tags },
      ld: [
        breadcrumbLd(crumbs),
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.metaDescription,
          image: [abs(post.ogImage)],
          datePublished: isoTime(post.datePublished),
          dateModified: isoTime(post.dateModified),
          author: [authorLd(a)],
          publisher: PUBLISHER(),
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          articleSection: CATEGORY_BY_SLUG[post.category].name,
          keywords: post.tags.join(', '),
          wordCount: post.words,
          inLanguage: 'en-US',
        },
      ],
    };
    return { status: 200, meta, html: postHtml(post, now) };
  }
  return notFound();
}

function notFound() {
  return { status: 404, meta: { title: `Not found · ${SITE} Blog`, description: 'This blog post could not be found.', image: '/og/og-default.png', imageType: 'image/png', ogType: 'website', noindex: true, ld: [] }, html: notFoundHtml() };
}

/** Sitemap rows for the blog: index, pages, live posts, and category and author pages that have posts. */
export function blogSitemapEntries(now = new Date()) {
  const posts = livePosts(now);
  const latest = posts[0]?.dateModified || today(now);
  const rows = [{ path: '/blog', lastmod: posts.reduce((m, p) => (p.dateModified > m ? p.dateModified : m), latest), priority: '0.8' }];
  const pages = Math.ceil(posts.length / PAGE_SIZE);
  for (let n = 2; n <= pages; n += 1) rows.push({ path: `/blog/page/${n}`, lastmod: latest, priority: '0.4' });
  for (const p of posts) rows.push({ path: `/blog/${p.slug}`, lastmod: p.dateModified, priority: '0.7' });
  for (const c of CATEGORIES) {
    const inCat = posts.filter((p) => p.category === c.slug);
    if (inCat.length) rows.push({ path: `/blog/category/${c.slug}`, lastmod: inCat[0].dateModified, priority: '0.5' });
  }
  for (const a of Object.values(AUTHORS)) {
    const by = posts.filter((p) => p.author === a.slug);
    if (by.length) rows.push({ path: `/blog/author/${a.slug}`, lastmod: by[0].dateModified, priority: '0.3' });
  }
  return rows;
}

/** RSS 2.0 feed of live posts. */
export function blogRss(now = new Date()) {
  const posts = livePosts(now).slice(0, 30);
  const x = (s) => esc(s).replace(/'/g, '&apos;');
  const rfc822 = (d) => new Date(`${d}T12:00:00Z`).toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>DispatchDesk Blog</title>
<link>${abs('/blog')}</link>
<atom:link href="${abs('/blog/rss.xml')}" rel="self" type="application/rss+xml" />
<description>Playbooks for truck dispatchers from the team that builds DispatchDesk.</description>
<language>en-us</language>
${posts[0] ? `<lastBuildDate>${rfc822(posts[0].dateModified)}</lastBuildDate>` : ''}
${posts.map((p) => `<item>
<title>${x(p.title)}</title>
<link>${abs(`/blog/${p.slug}`)}</link>
<guid isPermaLink="true">${abs(`/blog/${p.slug}`)}</guid>
<pubDate>${rfc822(p.datePublished)}</pubDate>
<category>${x(CATEGORY_BY_SLUG[p.category].name)}</category>
<description>${x(p.excerpt)}</description>
</item>`).join('\n')}
</channel>
</rss>
`;
}
