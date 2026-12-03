import { SOLUTION_BY_SLUG } from './solutionPages.js';
import { FEATURE_BY_SLUG } from './featurePages.js';

/**
 * Solution pages (/<slug>, data in solutionPages.js): breadcrumb trail and the page text written into the HTML for
 * crawlers that do not run JavaScript. React replaces it with the full page when the app starts.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Escaped text with [label](/path) site links turned into anchors. */
const rich = (s, u) => esc(s).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, label, path) => `<a href="${u}${path}">${label}</a>`);

/** [{ name, path }] from Home to the page, through its parent (the pillar) when it has one. */
export function solutionCrumbs(slug) {
  const p = SOLUTION_BY_SLUG[slug];
  if (!p) return null;
  const parent = p.parent && SOLUTION_BY_SLUG[p.parent];
  return [{ name: 'Home', path: '/' }, ...(parent ? [{ name: parent.label, path: `/${parent.slug}` }] : []), { name: p.label, path: `/${p.slug}` }];
}

/** schema.org FAQPage for a list of { q, a }. */
export const faqLd = (faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/**
 * The page HTML. `posts`: live blog posts by slug ({ slug, title }), so guide links appear only once a post is live.
 */
export function solutionPageHtml(slug, { appUrl = '', posts = new Map() } = {}) {
  const p = SOLUTION_BY_SLUG[slug];
  if (!p) return null;
  const u = esc(appUrl);
  const crumbs = solutionCrumbs(slug);
  const li = (arr) => arr.map((x) => `<li>${rich(x, u)}</li>`).join('');
  const features = p.features.map((f) => FEATURE_BY_SLUG[f]).filter(Boolean);
  const guides = (p.guides || []).map((g) => posts.get(g)).filter(Boolean);
  const related = (p.related || []).map((r) => SOLUTION_BY_SLUG[r]).filter(Boolean);
  return `<main class="mx-auto max-w-3xl px-4 py-14" data-ssr="solution">
<nav aria-label="Breadcrumb"><ol>${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${u}${c.path === '/' ? '/' : esc(c.path)}">${esc(c.name)}</a></li>`)).join('')}</ol></nav>
<p>${esc(p.eyebrow)}</p>
<h1>${esc(p.h1)}</h1>
<p>${esc(p.intro)}</p>
<p><a href="${u}/register">Start a 14-day free trial</a></p>
<ul>${p.outcomes.map((o) => `<li><strong>${esc(o.title)}.</strong> ${esc(o.text)}</li>`).join('')}</ul>
${p.sections.map((s) => `<h2>${esc(s.heading)}</h2>\n${(s.paragraphs || []).map((t) => `<p>${rich(t, u)}</p>`).join('\n')}${s.bullets?.length ? `\n<ul>${li(s.bullets)}</ul>` : ''}`).join('\n')}
<h2>Features</h2>
<ul>${features.map((f) => `<li><a href="${u}/features/${f.slug}">${esc(f.title)}</a>: ${esc(f.text)}</li>`).join('')}</ul>
${guides.length ? `<h2>Guides</h2>\n<ul>${guides.map((g) => `<li><a href="${u}/blog/${esc(g.slug)}">${esc(g.title)}</a></li>`).join('')}</ul>` : ''}
<h2>Questions</h2>
${p.faq.map((f) => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`).join('\n')}
${related.length ? `<h2>Related</h2>\n<ul>${related.map((r) => `<li><a href="${u}/${r.slug}">${esc(r.label)}</a></li>`).join('')}</ul>` : ''}
</main>`;
}
