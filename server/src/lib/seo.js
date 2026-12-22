import { config } from '../config.js';
import { FEATURE_PAGES, FEATURE_BY_SLUG, breadcrumbsFor } from '../content/featurePages.js';
import { SOLUTION_PAGES, SOLUTION_BY_SLUG } from '../content/solutionPages.js';
import { solutionCrumbs, faqLd } from '../content/solutionHtml.js';
import { HELP_ARTICLES, HELP_BY_SLUG, helpCrumbs, helpImages } from '../content/helpArticles.js';
import { resolveBlog, blogSitemapEntries } from './blog.js';

/**
 * Server-side SEO for the single-page app: per-route <title>, description, canonical URL, Open Graph and
 * Twitter tags are written into index.html before it is sent, so link previews (WhatsApp, iMessage, SMS apps,
 * Facebook, Slack, LinkedIn) and search engines see them without running JavaScript.
 * Private areas (/app, driver links, invites, auth tokens) are marked noindex.
 */
const SITE = 'DispatchDesk';
const DEFAULT_DESC = 'The CRM and dispatch desk for truck dispatchers: generate carrier leads from the FMCSA census, call with Google Voice or your phone service, run sequences and follow-ups, and plan every truck’s next trip on a live map. 14-day free trial, no card needed.';
const IMG = { default: '/og/og-default.png', track: '/og/og-track.png', load: '/og/og-load.png', invite: '/og/og-invite.png' };

const PAGES = [
  { match: /^\/$/, title: `${SITE} · CRM and dispatch desk for truck dispatchers`, description: DEFAULT_DESC, sitemap: { path: '/', priority: '1.0' }, home: true },
  { match: /^\/features\/?$/, title: `Features · ${SITE}`, description: 'Lead generator from FMCSA data, power dialer with Google Voice and 8x8, sequences with call, email and text steps, follow-ups, fleet map with live driver links, market data and a Chrome extension.', sitemap: { path: '/features', priority: '0.9' } },
  ...FEATURE_PAGES.map((f) => ({ match: new RegExp(`^/features/${f.slug}/?$`), title: `${f.seoTitle} · ${SITE}`, description: f.description, sitemap: { path: `/features/${f.slug}`, priority: '0.8' } })),
  ...SOLUTION_PAGES.map((p) => ({ match: new RegExp(`^/${p.slug}/?$`), title: `${p.seoTitle} · ${SITE}`, description: p.description, sitemap: { path: `/${p.slug}`, priority: p.parent ? '0.8' : '0.9' }, solution: p.slug })),
  // Help Center: the hub and one page per article (server/src/content/helpArticles.js). The first screenshot is the share image.
  { match: /^\/help\/?$/, title: `Help Center | ${SITE} Help`, description: 'Step-by-step guides for every part of DispatchDesk, with screenshots: leads, calling, sequences, dispatch, email, billing and team setup.', sitemap: { path: '/help', priority: '0.7' }, helpHub: true },
  ...HELP_ARTICLES.map((a) => {
    const first = helpImages(a)[0];
    return { match: new RegExp(`^/help/${a.slug}/?$`), title: `${a.title} | ${SITE} Help`, description: a.description, ogType: 'article', sitemap: { path: `/help/${a.slug}`, priority: '0.6', lastmod: a.updated }, help: a.slug,
      ...(first ? { image: first.src, imageType: 'image/jpeg', imageWidth: first.w, imageHeight: first.h, alt: first.alt } : {}) };
  }),
  { match: /^\/pricing\/?$/, title: `Pricing · ${SITE}`, description: 'Try every Pro feature free for 14 days, no card needed. Then choose a plan for higher limits, scheduled lead generation, the advanced AI dispatcher or a team.', sitemap: { path: '/pricing', priority: '0.9' } },
  { match: /^\/training\/?$/, title: `Dispatch training · ${SITE}`, description: 'Practical courses for new and growing truck dispatchers: finding carriers, booking loads, negotiating rates and running the desk.', sitemap: { path: '/training', priority: '0.7' } },
  { match: /^\/marketplace\/?$/, title: `Marketplace · ${SITE}`, description: 'Services, trucks and dispatch offers listed by the DispatchDesk community.', sitemap: { path: '/marketplace', priority: '0.6' } },
  { match: /^\/marketplace\/.+/, title: `Marketplace listing · ${SITE}`, description: 'A listing on the DispatchDesk marketplace.' },
  { match: /^\/community\/?$/, title: `Community · ${SITE}`, description: 'Questions, tips and wins from truck dispatchers using DispatchDesk.', sitemap: { path: '/community', priority: '0.6' } },
  { match: /^\/community\/.+/, title: `Community post · ${SITE}`, description: 'A discussion in the DispatchDesk dispatcher community.' },
  { match: /^\/u\/.+/, title: `Dispatcher profile · ${SITE}`, description: 'A dispatcher on DispatchDesk.', noindex: true },
  { match: /^\/login\/?$/, title: `Log in · ${SITE}`, description: 'Log in to your DispatchDesk account.' },
  { match: /^\/register\/?$/, title: `Create your account · ${SITE}`, description: 'Create a DispatchDesk account and try every Pro feature free for 14 days. No card needed.', sitemap: { path: '/register', priority: '0.8' } },
  { match: /^\/terms\/?$/, title: `Terms of service · ${SITE}`, description: 'The terms for using DispatchDesk.', sitemap: { path: '/terms', priority: '0.2' } },
  { match: /^\/privacy\/?$/, title: `Privacy policy · ${SITE}`, description: 'How DispatchDesk handles your data.', sitemap: { path: '/privacy', priority: '0.2' } },
  { match: /^\/refunds\/?$/, title: `Refund policy · ${SITE}`, description: 'When and how DispatchDesk refunds plan payments.', sitemap: { path: '/refunds', priority: '0.2' } },
  { match: /^\/track\/.+/, title: `Trip check-in link · ${SITE}`, description: 'From your dispatcher. Open this on the phone in your truck to share your location and check in at pickup and delivery. Works on one phone, and you can stop anytime.', image: IMG.track, noindex: true, alt: 'Trip check-in link: share your location from the phone in your truck' },
  { match: /^\/t\/.+/, title: `Load tracking · ${SITE}`, description: 'Live status and estimated arrival for one load, shared by the dispatcher.', image: IMG.load, noindex: true, alt: 'Load tracking link' },
  { match: /^\/onboard\/.+/, title: `Carrier onboarding · ${SITE}`, description: 'Review and sign your dispatch agreement and send your carrier documents.', noindex: true },
  { match: /^\/portal\/.+/, title: `Carrier portal · ${SITE}`, description: 'Statements and documents from your dispatcher.', noindex: true },
  { match: /^\/carrier\/?$/, title: `Carrier profile · ${SITE}`, description: 'Keep your W-9, insurance and authority in one place and share them with the dispatchers you choose. Sign in with your USDOT number.', noindex: true },
  { match: /^\/invite\/.+/, title: `You are invited to a dispatch team · ${SITE}`, description: 'Join your team on DispatchDesk: shared pipeline, call queue, team board and leaderboard.', image: IMG.invite, noindex: true, alt: 'Invitation to a DispatchDesk team' },
  { match: /^\/(forgot-password|reset-password|verify-email|unsubscribe)\/?/, title: SITE, description: DEFAULT_DESC, noindex: true },
  { match: /^\/app(\/|$)/, title: SITE, description: DEFAULT_DESC, noindex: true },
];

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function metaFor(pathname, now = new Date()) {
  if (pathname === '/blog' || pathname.startsWith('/blog/')) {
    const b = resolveBlog(pathname, now);
    if (b) return { ...b.meta, status: b.status === 301 ? 200 : b.status, blog: true };
  }
  const page = PAGES.find((p) => p.match.test(pathname));
  if (!page) return { title: `Page not found · ${SITE}`, description: DEFAULT_DESC, image: IMG.default, noindex: true, status: 404 };
  return { image: IMG.default, ...page };
}

const abs = (p) => `${config.appUrl}${p === '/' ? '/' : p}`;

/**
 * schema.org data. Home page: WebSite (the site name Google shows next to results), the app and the organization.
 * Other public pages: a BreadcrumbList, which Google shows as "dispatchdeskcrm.com › Features › Power dialer".
 */
export function structuredData(pathname, m) {
  if (m.noindex) return [];
  if (m.ld) return m.ld;
  if (m.home) {
    return [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, url: abs('/') },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: SITE,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, Chrome',
        url: abs('/'),
        description: DEFAULT_DESC,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: '14-day free trial, no card needed' },
      },
      { '@context': 'https://schema.org', '@type': 'Organization', name: SITE, url: abs('/'), logo: abs('/icons/icon-512.png') },
    ];
  }
  const crumbList = (crumbs) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
  });
  if (m.helpHub) return [crumbList([{ name: 'Home', path: '/' }, { name: 'Help Center', path: '/help' }])];
  if (m.help) {
    const a = HELP_BY_SLUG[m.help];
    const org = { '@type': 'Organization', name: SITE, url: abs('/'), logo: { '@type': 'ImageObject', url: abs('/icons/icon-512.png') } };
    return [crumbList(helpCrumbs(a.slug)), {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: a.title,
      description: a.description,
      image: helpImages(a).map((i) => abs(i.src)),
      datePublished: a.published,
      dateModified: a.updated,
      author: org,
      publisher: org,
      mainEntityOfPage: { '@type': 'WebPage', '@id': abs(`/help/${a.slug}`) },
      inLanguage: 'en-US',
    }];
  }
  const crumbs = m.solution ? solutionCrumbs(m.solution) : breadcrumbsFor(pathname);
  if (!crumbs) return [];
  const out = [{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
  }];
  // Questions shown on the page: solution pages and the feature pages that have them.
  const feature = /^\/features\/([a-z0-9-]+)\/?$/.exec(pathname);
  const faq = m.solution ? SOLUTION_BY_SLUG[m.solution]?.faq : feature ? FEATURE_BY_SLUG[feature[1]]?.faq : null;
  if (faq?.length) out.push(faqLd(faq));
  return out;
}

const ldTag = (data) => `<script type="application/ld+json">${JSON.stringify(data.length === 1 ? data[0] : data).replace(/</g, '\\u003c')}</script>`;

/** The <head> block for one request path. */
export function headTags(pathname, now = new Date()) {
  const m = metaFor(pathname, now);
  const url = `${config.appUrl}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`;
  const img = `${config.appUrl}${m.image}`;
  const tags = [
    `<title>${escAttr(m.title)}</title>`,
    `<meta name="description" content="${escAttr(m.description)}" />`,
    m.noindex ? '<meta name="robots" content="noindex, nofollow" />' : `<link rel="canonical" href="${escAttr(url)}" />`,
    `<meta property="og:site_name" content="${SITE}" />`,
    `<meta property="og:type" content="${m.ogType || 'website'}" />`,
    ...(m.article ? [
      `<meta property="article:published_time" content="${m.article.published}" />`,
      `<meta property="article:modified_time" content="${m.article.modified}" />`,
      `<meta property="article:section" content="${escAttr(m.article.section)}" />`,
      ...m.article.tags.map((t) => `<meta property="article:tag" content="${escAttr(t)}" />`),
    ] : []),
    ...(m.blog ? [`<link rel="alternate" type="application/rss+xml" title="DispatchDesk Blog" href="${config.appUrl}/blog/rss.xml" />`] : []),
    `<meta property="og:title" content="${escAttr(m.title)}" />`,
    `<meta property="og:description" content="${escAttr(m.description)}" />`,
    // Driver/invite links carry a secret token: never echo it into previews; point og:url at the site instead.
    `<meta property="og:url" content="${escAttr(m.noindex && /^\/(track|invite|t|portal|onboard)\//.test(pathname) ? `${config.appUrl}/` : url)}" />`,
    `<meta property="og:image" content="${escAttr(img)}" />`,
    `<meta property="og:image:type" content="${m.imageType || 'image/png'}" />`,
    `<meta property="og:image:width" content="${m.imageWidth || 1200}" />`,
    `<meta property="og:image:height" content="${m.imageHeight || 630}" />`,
    `<meta property="og:image:alt" content="${escAttr(m.alt || 'DispatchDesk: find carriers, call them, keep trucks moving')}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escAttr(m.title)}" />`,
    `<meta name="twitter:description" content="${escAttr(m.description)}" />`,
    `<meta name="twitter:image" content="${escAttr(img)}" />`,
  ];
  const ld = structuredData(pathname, m);
  if (ld.length) tags.push(ldTag(ld));
  return { html: tags.join('\n    '), status: m.status || 200 };
}

const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;

/** Render index.html for a path (cached per path pattern result; the HTML is small). */
const cache = new Map();
export function renderIndex(template, pathname, now = new Date()) {
  // Blog pages change with the date (scheduled posts go live on their day), so they are not cached.
  if (pathname === '/blog' || pathname.startsWith('/blog/')) {
    const { html, status } = headTags(pathname, now);
    return { body: SEO_BLOCK.test(template) ? template.replace(SEO_BLOCK, html) : template.replace('</head>', `    ${html}\n  </head>`), status };
  }
  const key =pathname.startsWith('/track/') ? '/track/*' : pathname.startsWith('/t/') ? '/t/*' : pathname.startsWith('/portal/') ? '/portal/*' : pathname.startsWith('/onboard/') ? '/onboard/*' : pathname.startsWith('/invite/') ? '/invite/*' : pathname.startsWith('/app') ? '/app/*' : pathname;
  const hit = cache.get(key);
  if (hit) return hit;
  const { html, status } = headTags(key.endsWith('/*') ? key.replace('*', 'x') : pathname);
  const out = { body: SEO_BLOCK.test(template) ? template.replace(SEO_BLOCK, html) : template.replace('</head>', `    ${html}\n  </head>`), status };
  if (cache.size > 500) cache.clear();
  cache.set(key, out);
  return out;
}

export function robotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /app',
    'Disallow: /api',
    'Disallow: /track',
    'Disallow: /invite',
    'Disallow: /t/',
    'Disallow: /portal',
    'Disallow: /onboard',
    'Disallow: /reset-password',
    'Disallow: /verify-email',
    'Disallow: /unsubscribe',
    '',
    `Sitemap: ${config.appUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(lastmod = new Date(), features = { marketplace: true, trainingProgram: true }, now = new Date()) {
  const day = lastmod.toISOString().slice(0, 10);
  const off = new Set([...(features.marketplace ? [] : ['/marketplace']), ...(features.trainingProgram ? [] : ['/training'])]);
  const row = (p, d, pr) => `  <url><loc>${config.appUrl}${p}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`;
  const urls = PAGES.filter((p) => p.sitemap && !off.has(p.sitemap.path)).map((p) => row(p.sitemap.path, p.sitemap.lastmod || day, p.sitemap.priority));
  // Blog: live posts appear on their publish date (the sitemap is built per request).
  for (const b of blogSitemapEntries(now)) urls.push(row(b.path, b.lastmod, b.priority));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function webManifest() {
  return {
    name: SITE,
    short_name: SITE,
    description: 'CRM and dispatch desk for truck dispatchers',
    start_url: '/app',
    scope: '/',
    display: 'standalone',
    background_color: '#0b0f14',
    theme_color: '#0f766e',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
