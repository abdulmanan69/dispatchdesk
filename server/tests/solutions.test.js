import { describe, it, expect } from 'vitest';
import { SOLUTION_PAGES } from '../src/content/solutionPages.js';
import { FEATURE_PAGES, FEATURE_BY_SLUG } from '../src/content/featurePages.js';
import { solutionPageHtml, solutionCrumbs } from '../src/content/solutionHtml.js';
import { renderIndex, sitemapXml } from '../src/lib/seo.js';
import { config } from '../src/config.js';

const TEMPLATE = '<!doctype html><html><head><meta charset="UTF-8" />\n    <!--seo-->\n    <title>x</title>\n    <!--/seo-->\n</head><body><div id="root"></div></body></html>';
const ld = (body) => [...body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap((m) => [].concat(JSON.parse(m[1])));
const BLOG_SLUGS = new Set(['carrier-follow-up-system', 'how-to-find-carriers-fmcsa-census', 'truck-dispatcher-crm', 'carrier-follow-up-sequence', 'power-dialer-for-dispatchers',
  'how-to-start-a-truck-dispatching-business', 'load-board-vs-crm', 'rate-per-mile-check-a-load', 'carrier-onboarding-checklist',
  'how-to-get-clients-as-a-truck-dispatcher', 'how-to-find-owner-operators-to-dispatch', 'truck-dispatcher-business-plan']);

describe('solution pages', () => {
  const slugs = new Set(SOLUTION_PAGES.map((p) => p.slug));

  it('every page is complete, unique and links only to pages that exist', () => {
    expect(SOLUTION_PAGES.length).toBe(10);
    const titles = new Set(FEATURE_PAGES.map((f) => f.seoTitle));
    for (const p of SOLUTION_PAGES) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(titles.has(p.seoTitle), p.slug).toBe(false);
      titles.add(p.seoTitle);
      expect(`${p.seoTitle} · DispatchDesk`.length, p.slug).toBeLessThanOrEqual(70);
      expect(p.description.length, p.slug).toBeGreaterThanOrEqual(120);
      expect(p.description.length, p.slug).toBeLessThanOrEqual(165);
      expect(p.outcomes.length).toBeGreaterThanOrEqual(3);
      expect(p.sections.length).toBeGreaterThanOrEqual(2);
      expect(p.faq.length).toBeGreaterThanOrEqual(3);
      if (p.parent) expect(slugs.has(p.parent), p.slug).toBe(true);
      for (const f of p.features) expect(FEATURE_BY_SLUG[f], `${p.slug} -> ${f}`).toBeTruthy();
      for (const r of p.related || []) expect(slugs.has(r), `${p.slug} -> ${r}`).toBe(true);
      for (const g of p.guides || []) expect(BLOG_SLUGS.has(g), `${p.slug} -> ${g}`).toBe(true);
      // No route clash with an existing top-level page.
      expect(['features', 'pricing', 'blog', 'app', 'login', 'register', 'training', 'community', 'marketplace', 'help']).not.toContain(p.slug);
    }
  });

  it('pages get their title, canonical, breadcrumbs, FAQ data and crawler text; all are in the sitemap', () => {
    const xml = sitemapXml(new Date());
    for (const p of SOLUTION_PAGES) {
      const { body, status } = renderIndex(TEMPLATE, `/${p.slug}`);
      expect(status).toBe(200);
      expect(body).toContain(`<link rel="canonical" href="${config.appUrl}/${p.slug}" />`);
      const types = ld(body).map((d) => d['@type']);
      expect(types).toEqual(['BreadcrumbList', 'FAQPage']);
      const crumbs = ld(body)[0].itemListElement.map((i) => i.name);
      expect(crumbs).toEqual(solutionCrumbs(p.slug).map((c) => c.name));
      expect(crumbs.length).toBe(p.parent ? 3 : 2);
      expect(ld(body)[1].mainEntity).toHaveLength(p.faq.length);
      const html = solutionPageHtml(p.slug, { appUrl: config.appUrl });
      expect(html.match(/<h1>/g)).toHaveLength(1);
      expect(html).toContain('/register');
      expect(xml).toContain(`<loc>${config.appUrl}/${p.slug}</loc>`);
    }
  });

  it('guide links appear only for live posts', () => {
    const p = SOLUTION_PAGES.find((x) => (x.guides || []).length);
    const slug = p.guides[0];
    expect(solutionPageHtml(p.slug, { posts: new Map() })).not.toContain(`/blog/${slug}"`);
    expect(solutionPageHtml(p.slug, { posts: new Map([[slug, { slug, title: 'A guide' }]]) })).toContain(`/blog/${slug}"`);
  });

  it('feature pages link to their solution page and carry FAQ data where they have questions', () => {
    for (const f of FEATURE_PAGES) expect(slugs.has(f.cluster), f.slug).toBe(true);
    const types = ld(renderIndex(TEMPLATE, '/features/power-dialer').body).map((d) => d['@type']);
    expect(types).toEqual(['BreadcrumbList', 'FAQPage']);
    expect(ld(renderIndex(TEMPLATE, '/features/market-map').body).map((d) => d['@type'])).toEqual(['BreadcrumbList']);
  });
});
