import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { renderMarkdown, inline } from '../src/lib/markdown.js';
import { parseFrontmatter, allPosts, resolveBlog, livePosts, blogRss, blogSitemapEntries, isLive } from '../src/lib/blog.js';
import { renderIndex, sitemapXml } from '../src/lib/seo.js';
import { config } from '../src/config.js';
import { FEATURE_PAGES } from '../src/content/featurePages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE = '<!doctype html><html><head><meta charset="UTF-8" />\n    <!--seo-->\n    <title>x</title>\n    <!--/seo-->\n</head><body><div id="root"></div></body></html>';
const ld = (body) => [...body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap((m) => [].concat(JSON.parse(m[1])));
const DAY = (d) => new Date(`${d}T15:00:00Z`);

describe('blog markdown', () => {
  it('renders headings with ids, lists, quotes and inline formatting', () => {
    const { html, headings, words } = renderMarkdown('Intro **bold** and *soft* and `code`.\n\n## Where it leaks\n\n- one\n- two\n\n1. first\n2. second\n\n> quoted line\n\n### Small part');
    expect(html).toContain('<h2 id="where-it-leaks">Where it leaks</h2>');
    expect(html).toContain('<h3 id="small-part">');
    expect(html).toContain('<ul><li>one</li><li>two</li></ul>');
    expect(html).toContain('<ol><li>first</li><li>second</li></ol>');
    expect(html).toContain('<blockquote><p>quoted line</p></blockquote>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>soft</em>');
    expect(html).toContain('<code>code</code>');
    expect(headings.map((h) => h.id)).toEqual(['where-it-leaks', 'small-part']);
    expect(words).toBeGreaterThan(10);
  });

  it('escapes HTML and keeps external links followed (no nofollow)', () => {
    expect(inline('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    const ext = inline('[SAFER](https://safer.fmcsa.dot.gov/)');
    expect(ext).toBe('<a href="https://safer.fmcsa.dot.gov/" target="_blank" rel="noopener">SAFER</a>');
    expect(ext).not.toContain('nofollow');
    expect(inline('[pricing](/pricing)')).toBe('<a href="/pricing">pricing</a>');
    expect(inline('[bad](javascript:alert(1))')).not.toContain('href');
  });

  it('keeps parentheses inside link targets and prints backslash-escaped characters as text', () => {
    expect(inline('[dictionary](https://x.gov/f?filename=Dictionary(Rev08)2026.pdf) here'))
      .toBe('<a href="https://x.gov/f?filename=Dictionary(Rev08)2026.pdf" target="_blank" rel="noopener">dictionary</a> here');
    expect(inline('**Building materials\\*:** 8,213')).toBe('<strong>Building materials*:</strong> 8,213');
    expect(inline('\\* Fewer than 100')).toBe('* Fewer than 100');
    expect(inline('+19.7%* and *soft*')).toBe('+19.7%* and <em>soft</em>');
  });

  it('renders tables with header cells, alignment and inline formatting, and scrolls them on narrow screens', () => {
    const { html, words } = renderMarkdown('Before.\n\n| Rank | State | New |\n|---:|---|---:|\n| 1 | **Texas** | 9,353 |\n| 2 | A \\| B | 7,517 |\n\nAfter.');
    expect(html).toContain('<div class="table-wrap"><table>');
    expect(html).toContain('<thead><tr><th scope="col" class="ta-right">Rank</th><th scope="col">State</th><th scope="col" class="ta-right">New</th></tr></thead>');
    expect(html).toContain('<tr><td class="ta-right">1</td><td><strong>Texas</strong></td><td class="ta-right">9,353</td></tr>');
    expect(html).toContain('<td>A | B</td>');
    expect(html).toMatch(/<p>Before\.<\/p>\n<div class="table-wrap">[\s\S]*<\/table><\/div>\n<p>After\.<\/p>/);
    expect(words).toBeGreaterThan(8);
    // A lone pipe line with no separator row stays a paragraph.
    expect(renderMarkdown('| not a table |').html).toBe('<p>| not a table |</p>');
  });

  it('parses frontmatter values and lists', () => {
    const { data, body } = parseFrontmatter('---\ntitle: A title, with a comma\ntags: [one, two words]\n---\nBody');
    expect(data).toEqual({ title: 'A title, with a comma', tags: ['one', 'two words'] });
    expect(body).toBe('Body');
  });
});

describe('blog posts in the repo', () => {
  const posts = allPosts();

  it('every post is complete, unique and has its cover images', () => {
    expect(posts.length).toBeGreaterThan(0);
    const titles = new Set();
    for (const p of posts) {
      expect(titles.has(p.title)).toBe(false);
      titles.add(p.title);
      expect(`${p.metaTitle || p.title} · DispatchDesk`.length).toBeLessThanOrEqual(70);
      expect(p.metaDescription.length).toBeGreaterThanOrEqual(110);
      expect(p.metaDescription.length).toBeLessThanOrEqual(165);
      expect(p.html).not.toMatch(/<h1/);
      // At least two links into the product (feature, pricing or signup pages), counting the call-to-action box.
      const own = (p.html.match(/href="\/(features|pricing|register|blog)[^"]*"/g) || []).length + p.features.length;
      expect(own).toBeGreaterThanOrEqual(2);
      for (const ext of ['webp', 'jpg']) {
        expect(fs.existsSync(path.resolve(__dirname, `../../client/public/img/blog/${p.slug}.${ext}`))).toBe(true);
      }
    }
  });

  it('no post title repeats another page title on the site', () => {
    const site = new Set(FEATURE_PAGES.map((f) => `${f.seoTitle} · DispatchDesk`));
    for (const p of posts) expect(site.has(`${p.metaTitle || p.title} · DispatchDesk`)).toBe(false);
  });

  it('the launch post is live', () => {
    expect(livePosts().some((p) => p.slug === 'carrier-follow-up-system')).toBe(true);
  });
});

describe('blog pages', () => {
  const post = allPosts().find((p) => p.slug === 'carrier-follow-up-system');

  it('a post page has one H1, byline, dates, CTA, Article and breadcrumb data', () => {
    const r = resolveBlog(`/blog/${post.slug}`, DAY('2026-12-05'));
    expect(r.status).toBe(200);
    expect(r.html.match(/<h1/g)).toHaveLength(1);
    expect(r.html).toContain('href="/blog/author/dispatchdesk-team"');
    expect(r.html).toContain(`datetime="${post.datePublished}"`);
    expect(r.html).toContain('href="/register"');
    const { body } = renderIndex(TEMPLATE, `/blog/${post.slug}`, DAY('2026-12-05'));
    expect(body).toContain(`<link rel="canonical" href="${config.appUrl}/blog/${post.slug}" />`);
    expect(body).toContain('<meta property="og:type" content="article" />');
    expect(body).toContain(`<meta property="og:image" content="${config.appUrl}/img/blog/${post.slug}.jpg" />`);
    expect(body).toContain('application/rss+xml');
    const types = ld(body).map((d) => d['@type']);
    expect(types).toEqual(['BreadcrumbList', 'BlogPosting']);
    const article = ld(body)[1];
    expect(article).toMatchObject({ headline: post.title, datePublished: `${post.datePublished}T12:00:00+00:00`, dateModified: `${post.dateModified}T12:00:00+00:00` });
    expect(article.publisher.name).toBe('DispatchDesk');
    expect(ld(body)[0].itemListElement.map((i) => i.name)).toEqual(['Home', 'Blog', post.title]);
  });

  it('drafts and scheduled posts answer with noindex and a banner, and go live on their date', () => {
    const scheduled = { ...post, slug: 'future-post', status: 'published', datePublished: '2027-03-01', dateModified: '2027-03-01' };
    expect(isLive(scheduled, DAY('2027-02-28'))).toBe(false);
    expect(isLive(scheduled, DAY('2027-03-01'))).toBe(true);
    const draft = allPosts().find((p) => p.status === 'draft');
    if (draft) {
      const { body } = renderIndex(TEMPLATE, `/blog/${draft.slug}`);
      expect(body).toContain('noindex');
      expect(ld(body)).toEqual([]);
      expect(resolveBlog(`/blog/${draft.slug}`).html).toContain('blog-banner');
      expect(resolveBlog('/blog').html).not.toContain(`/blog/${draft.slug}"`);
      expect(sitemapXml(new Date())).not.toContain(`/blog/${draft.slug}<`);
      expect(blogRss()).not.toContain(`/blog/${draft.slug}<`);
    }
  });

  it('index, categories, authors, pagination, redirects and 404s', () => {
    const idx = resolveBlog('/blog');
    expect(idx.status).toBe(200);
    expect(idx.html.match(/<h1/g)).toHaveLength(1);
    expect(idx.html).toContain(`href="/blog/${post.slug}"`);
    expect(resolveBlog('/blog/page/1')).toEqual({ status: 301, redirect: '/blog' });
    expect(resolveBlog(`/blog/${post.slug}/`)).toEqual({ status: 301, redirect: `/blog/${post.slug}` });
    expect(resolveBlog('/blog/page/99').status).toBe(404);
    expect(resolveBlog('/blog/no-such-post').status).toBe(404);
    expect(resolveBlog('/blog/category/nope').status).toBe(404);
    const cat = resolveBlog(`/blog/category/${post.category}`);
    expect(cat.status).toBe(200);
    expect(cat.meta.noindex).toBe(false);
    expect(cat.html).toContain(`/blog/${post.slug}`);
    expect(resolveBlog('/blog/author/dispatchdesk-team').status).toBe(200);
    const { body, status } = renderIndex(TEMPLATE, '/blog/no-such-post');
    expect(status).toBe(404);
    expect(body).toContain('noindex');
  });

  it('sitemap and feed list live posts', () => {
    const xml = sitemapXml(new Date());
    expect(xml).toContain(`<loc>${config.appUrl}/blog</loc>`);
    expect(xml).toContain(`<loc>${config.appUrl}/blog/${post.slug}</loc>`);
    expect(blogSitemapEntries().find((r) => r.path === `/blog/${post.slug}`).lastmod).toBe(post.dateModified);
    const rss = blogRss();
    expect(rss).toContain('<rss version="2.0"');
    expect(rss).toContain(`<link>${config.appUrl}/blog/${post.slug}</link>`);
  });
});
