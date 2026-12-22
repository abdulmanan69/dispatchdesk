import { HELP_GROUPS, HELP_ARTICLES, HELP_BY_SLUG, helpCrumbs, helpNeighbors } from './helpArticles.js';

/**
 * Text of /help and /help/<slug> written into the HTML for crawlers that do not run JavaScript.
 * React replaces it with the full page when the app starts.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** **bold** and [label](/path) in already-escaped text. */
const rich = (s, appUrl) => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (m, label, path) => `<a href="${esc(appUrl)}${path}">${label}</a>`);

function crumbsHtml(crumbs, appUrl) {
  const items = crumbs.map((c, i) => (i === crumbs.length - 1
    ? `<li aria-current="page">${esc(c.name)}</li>`
    : `<li><a href="${esc(appUrl)}${esc(c.path)}">${esc(c.name)}</a></li>`));
  return `<nav aria-label="Breadcrumb"><ol>${items.join('')}</ol></nav>`;
}

export function helpHubHtml({ appName = 'DispatchDesk', appUrl = '' } = {}) {
  const groups = HELP_GROUPS.map((g) => {
    const list = HELP_ARTICLES.filter((a) => a.group === g.key);
    if (!list.length) return '';
    return `<h2 id="${g.key}">${esc(g.label)}</h2>\n<ul>${list.map((a) => `<li><a href="${esc(appUrl)}/help/${a.slug}">${esc(a.title)}</a>: ${esc(a.description)}</li>`).join('')}</ul>`;
  }).filter(Boolean).join('\n');
  return `<main class="mx-auto max-w-3xl px-4 py-14" data-ssr="help">
${crumbsHtml([{ name: 'Home', path: '/' }, { name: 'Help Center', path: '/help' }], appUrl)}
<h1>${esc(appName)} Help Center</h1>
<p>Step-by-step guides for every part of ${esc(appName)}, with screenshots.</p>
${groups}
</main>`;
}

export function helpArticleHtml(slug, { appUrl = '' } = {}) {
  const a = HELP_BY_SLUG[slug];
  if (!a) return null;
  const block = (b) => {
    if (b.p) return `<p>${rich(b.p, appUrl)}</p>`;
    if (b.note) return `<p><strong>Note:</strong> ${rich(b.note, appUrl)}</p>`;
    if (b.ol) return `<ol>${b.ol.map((x) => `<li>${rich(x, appUrl)}</li>`).join('')}</ol>`;
    if (b.ul) return `<ul>${b.ul.map((x) => `<li>${rich(x, appUrl)}</li>`).join('')}</ul>`;
    if (b.img) return `<img src="${esc(b.img.src)}" alt="${esc(b.img.alt)}" width="${b.img.w}" height="${b.img.h}" loading="lazy" />`;
    return '';
  };
  const steps = a.steps.map((s, i) => `<h2>Step ${i + 1}: ${esc(s.title)}</h2>\n${s.body.map(block).join('\n')}`).join('\n');
  const related = (a.related || []).map((r) => HELP_BY_SLUG[r]).filter(Boolean);
  const { prev, next } = helpNeighbors(slug);
  const link = (x) => `<a href="${esc(appUrl)}/help/${x.slug}">${esc(x.title)}</a>`;
  return `<main class="mx-auto max-w-3xl px-4 py-14" data-ssr="help-article">
${crumbsHtml(helpCrumbs(slug), appUrl)}
<h1>${esc(a.title)}</h1>
<p>${rich(a.intro, appUrl)}</p>
${steps}
${a.goodToKnow?.length ? `<h2>Good to know</h2>\n<ul>${a.goodToKnow.map((x) => `<li>${rich(x, appUrl)}</li>`).join('')}</ul>` : ''}
${related.length ? `<h2>Related articles</h2>\n<ul>${related.map((r) => `<li>${link(r)}</li>`).join('')}</ul>` : ''}
${prev || next ? `<p>${prev ? `Previous: ${link(prev)}` : ''}${prev && next ? ' · ' : ''}${next ? `Next: ${link(next)}` : ''}</p>` : ''}
<p><a href="${esc(appUrl)}/help">All help articles</a></p>
</main>`;
}
