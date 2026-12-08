#!/usr/bin/env node
/**
 * Send a Markdown post to the DispatchDesk blog API (docs/BLOG_API.md): create it, or update it when the slug exists.
 *
 *   node tools/blog-post.mjs <post.md> [--publish] [--date YYYY-MM-DD] [--cover] [--base https://dispatchdeskcrm.com]
 *
 * The file has the same frontmatter as server/src/content/blog/posts/*.md; the slug is the file name.
 * --publish     publish it (today, or on --date; a future date schedules it). Without it the post is saved as a draft
 *               unless the file says status: published.
 * --cover       make a cover with tools/blog-covers.py and upload it (needs Python with Pillow).
 * --cover-dir D upload your own cover instead: D/<slug>.webp and D/<slug>.jpg, 1200x630, each under 900 KB.
 * The key comes from DD_BLOG_KEY or the file ~/.dispatchdesk/blog-api-key. It is never printed.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const file = args.find((a, i) => !a.startsWith('--') && !['--date', '--base', '--cover-dir'].includes(args[i - 1]));
if (!file) { console.error('Usage: node tools/blog-post.mjs <post.md> [--publish] [--date YYYY-MM-DD] [--cover | --cover-dir DIR] [--base URL]'); process.exit(2); }

const base = (opt('--base') || process.env.DD_BASE_URL || 'https://dispatchdeskcrm.com').replace(/\/+$/, '');
const keyFile = path.join(os.homedir(), '.dispatchdesk', 'blog-api-key');
const key = (process.env.DD_BLOG_KEY || (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8') : '')).trim();
if (!key.startsWith('ddb_')) { console.error(`No blog API key. Create one in Admin > Blog and save it to ${keyFile} (or set DD_BLOG_KEY).`); process.exit(2); }

// Frontmatter: one "key: value" per line, [a, b] for lists.
const raw = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const m = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
if (!m) { console.error('The file needs a --- frontmatter block.'); process.exit(2); }
const fm = {};
for (const line of m[1].split('\n')) {
  const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line.trim());
  if (!kv) continue;
  const v = kv[2].trim();
  fm[kv[1]] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean) : v;
}
const slug = path.basename(file).replace(/\.md$/, '');
const fields = {
  slug, title: fm.title, metaTitle: fm.metaTitle || '', metaDescription: fm.metaDescription, excerpt: fm.excerpt, body: raw.slice(m[0].length),
  category: fm.category, tags: fm.tags || [], features: fm.features || [], author: fm.author || 'dispatchdesk-team',
  ...(fm.status ? { status: fm.status === 'published' ? 'published' : 'draft' } : {}), // no status line: an update keeps the current one
  imageAlt: fm.imageAlt || '', reviewNotes: fm.reviewNotes || '',
  ...(fm.datePublished ? { datePublished: fm.datePublished } : {}), ...(fm.dateModified ? { dateModified: fm.dateModified } : {}),
};

async function call(method, p, body) {
  const res = await fetch(`${base}/api/blog-admin${p}`, {
    method, headers: { Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 404) throw new Error(`${method} ${p}: ${res.status} ${data.error || JSON.stringify(data)}`);
  return { status: res.status, data };
}

const warnings = [];
const existing = await call('GET', `/posts/${slug}`);
let out;
if (existing.status === 404) {
  out = await call('POST', '/posts', fields);
  console.log(`Created ${slug} (${out.data.post.status})`);
} else {
  const { slug: _s, ...patch } = fields;
  out = await call('PATCH', `/posts/${slug}`, patch);
  console.log(`Updated ${slug} (${out.data.post.status})`);
}
warnings.push(...(out.data.warnings || []));

if (flag('--cover') || opt('--cover-dir')) {
  // Made in a temp folder: the post lives in the database, so its cover does not belong in the repo.
  // --cover-dir <dir> uploads a cover you made yourself: <dir>/<slug>.webp and <dir>/<slug>.jpg, 1200x630.
  let dir = opt('--cover-dir');
  if (!dir) {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-cover-'));
    execFileSync('python', [path.join(ROOT, 'tools', 'blog-covers.py'), '--title', slug, fields.category, fields.title, dir], { stdio: 'ignore' });
  }
  const b64 = (ext) => fs.readFileSync(path.join(dir, `${slug}.${ext}`)).toString('base64');
  const cov = await call('PUT', `/posts/${slug}/cover`, { webp: b64('webp'), jpeg: b64('jpg') });
  warnings.push(...(cov.data.warnings || []));
  console.log('Cover uploaded');
}

if (flag('--publish')) {
  const pub = await call('POST', `/posts/${slug}/publish`, opt('--date') ? { date: opt('--date') } : {});
  out = pub;
  warnings.push(...(pub.data.warnings || []));
  console.log(pub.data.post.scheduled ? `Scheduled for ${pub.data.post.datePublished}` : 'Published');
}

const post = out.data.post;
console.log(`${post.live ? 'Live' : post.scheduled ? 'Scheduled' : 'Draft'}: ${post.url}`);
for (const w of [...new Set(warnings)]) console.log(`Note: ${w}`);
