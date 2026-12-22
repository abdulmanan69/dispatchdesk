import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELP_ARTICLES, HELP_BY_SLUG, HELP_GROUP_BY_KEY, helpImages, helpCrumbs, helpNeighbors } from '../src/content/helpArticles.js';
import { FEATURE_BY_SLUG } from '../src/content/featurePages.js';
import { helpHubHtml, helpArticleHtml } from '../src/content/helpHtml.js';
import { renderIndex, sitemapXml } from '../src/lib/seo.js';
import { config } from '../src/config.js';

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/public');
const TEMPLATE = '<!doctype html><html><head><meta charset="UTF-8" />\n    <!--seo-->\n    <title>x</title>\n    <!--/seo-->\n</head><body><div id="root"></div></body></html>';
const ld = (body) => [...body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap((m) => [].concat(JSON.parse(m[1])));
const texts = (a) => [a.intro, ...a.goodToKnow, ...a.steps.flatMap((s) => s.body.flatMap((b) => [b.p, b.note, ...(b.ol || []), ...(b.ul || [])]))].filter(Boolean);

/** Width and height from a JPEG's frame header. */
function jpegSize(file) {
  const b = fs.readFileSync(file);
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`no size in ${file}`);
}

describe('help center', () => {
  it('every article is complete, unique and links only to pages that exist', () => {
    const titles = new Set();
    for (const a of HELP_ARTICLES) {
      expect(a.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(HELP_BY_SLUG[a.slug]).toBe(a);
      expect(HELP_GROUP_BY_KEY[a.group], a.slug).toBeTruthy();
      expect(a.title, a.slug).toMatch(/^How to /);
      expect(titles.has(a.title), a.slug).toBe(false);
      titles.add(a.title);
      expect(a.description.length, a.slug).toBeGreaterThanOrEqual(110);
      expect(a.description.length, a.slug).toBeLessThanOrEqual(165);
      expect(a.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.updated >= a.published, a.slug).toBe(true);
      expect(a.steps.length, a.slug).toBeGreaterThanOrEqual(2);
      expect(helpImages(a).length, a.slug).toBeGreaterThanOrEqual(1);
      if (a.feature) expect(FEATURE_BY_SLUG[a.feature], `${a.slug} -> ${a.feature}`).toBeTruthy();
      for (const r of a.related || []) expect(HELP_BY_SLUG[r], `${a.slug} -> ${r}`).toBeTruthy();
      for (const t of texts(a)) {
        expect(t, a.slug).not.toMatch(/[\u2013\u2014]/); // no long dashes
        for (const [, to] of t.matchAll(/\]\((\/[^)\s]*)\)/g)) {
          if (to.startsWith('/help/')) expect(HELP_BY_SLUG[to.slice(6)], `${a.slug} -> ${to}`).toBeTruthy();
        }
      }
    }
  });

  it('every screenshot is a file of the stated size, small enough to load fast, with real alt text', () => {
    for (const a of HELP_ARTICLES) {
      const seen = new Set();
      for (const img of helpImages(a)) {
        expect(img.src.startsWith(`/img/help/${a.slug}/`), img.src).toBe(true);
        expect(seen.has(img.src), img.src).toBe(false);
        seen.add(img.src);
        const file = path.join(PUBLIC, img.src);
        expect(fs.existsSync(file), img.src).toBe(true);
        expect(jpegSize(file), img.src).toEqual({ w: img.w, h: img.h });
        expect(img.w, img.src).toBeLessThanOrEqual(1280);
        expect(fs.statSync(file).size, img.src).toBeLessThan(260 * 1024);
        expect(img.alt.length, img.src).toBeGreaterThanOrEqual(25);
      }
    }
  });

  it('articles get their title, description, canonical, share image, page data and crawler text; all are in the sitemap', () => {
    const xml = sitemapXml(new Date());
    for (const a of HELP_ARTICLES) {
      const { body, status } = renderIndex(TEMPLATE, `/help/${a.slug}`);
      const first = helpImages(a)[0];
      expect(status).toBe(200);
      expect(body).toContain(`<title>${a.title} | DispatchDesk Help</title>`);
      expect(body).toContain(`<link rel="canonical" href="${config.appUrl}/help/${a.slug}" />`);
      expect(body).toContain(`<meta property="og:image" content="${config.appUrl}${first.src}" />`);
      expect(body).not.toContain('noindex');
      const data = ld(body);
      expect(data.map((d) => d['@type'])).toEqual(['BreadcrumbList', 'TechArticle']);
      expect(data[0].itemListElement.map((x) => x.name)).toEqual(['Help Center', HELP_GROUP_BY_KEY[a.group].label, a.title]);
      expect(data[1].headline).toBe(a.title);
      expect(data[1].image.length).toBe(helpImages(a).length);
      expect(xml).toContain(`<loc>${config.appUrl}/help/${a.slug}</loc>`);

      const html = helpArticleHtml(a.slug, { appUrl: config.appUrl });
      expect(html.match(/<h1[ >]/g).length, a.slug).toBe(1);
      expect(html).toContain(a.title);
      for (const s of a.steps) expect(html, s.title).toContain(s.title);
      expect(html.match(/<img /g).length).toBe(helpImages(a).length);
      expect(html).not.toContain('**');
      expect(helpCrumbs(a.slug).at(-1)).toEqual({ name: a.title, path: `/help/${a.slug}` });
    }
  });

  it('the hub has its own title, canonical and breadcrumb data, lists every article and is in the sitemap', () => {
    const { body, status } = renderIndex(TEMPLATE, '/help');
    expect(status).toBe(200);
    expect(body).toContain('<title>Help Center | DispatchDesk Help</title>');
    expect(body).toContain(`<link rel="canonical" href="${config.appUrl}/help" />`);
    expect(ld(body).map((d) => d['@type'])).toContain('BreadcrumbList');
    expect(sitemapXml(new Date())).toContain(`<loc>${config.appUrl}/help</loc>`);
    const html = helpHubHtml({ appName: 'DispatchDesk', appUrl: config.appUrl });
    expect(html.match(/<h1[ >]/g).length).toBe(1);
    for (const a of HELP_ARTICLES) expect(html).toContain(`/help/${a.slug}`);
  });

  it('an unknown help address is a 404 that search engines skip', () => {
    const { body, status } = renderIndex(TEMPLATE, '/help/no-such-article');
    expect(status).toBe(404);
    expect(body).toContain('noindex');
  });

  it('previous and next stay inside the article group', () => {
    for (const a of HELP_ARTICLES) {
      const { prev, next } = helpNeighbors(a.slug);
      for (const n of [prev, next]) if (n) expect(n.group).toBe(a.group);
    }
  });
});
