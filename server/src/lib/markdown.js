/**
 * Small Markdown renderer for the blog's own posts (trusted files in the repo, not user input).
 * Supports: ## and ### headings (with ids for anchors), paragraphs, one-level - and 1. lists, > blockquotes,
 * --- rules, **bold**, *italic*, `code`, [links](url), ![images](src "optional title"), \* backslash escapes and
 * | tables | with a |---:| separator row (colons set the alignment).
 * Everything else is escaped as text. Raw HTML is never passed through.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const slugify = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const SAFE_URL = /^(https?:\/\/|\/|#|mailto:)/i;
// A link target has no spaces and may hold balanced parentheses one level deep, like ...Dictionary(Rev08)2026.pdf
const TARGET = String.raw`((?:[^()\s]|\([^()\s]*\))+)`;
const IMAGE_RE = new RegExp(String.raw`!\[([^\]]*)\]\(${TARGET}(?:\s+"([^"]*)")?\)`, 'g');
const LINK_RE = new RegExp(String.raw`\[([^\]]+)\]\(${TARGET}\)`, 'g');

/** Inline formatting on already-split text. External links get target/rel for safety but stay followed (no nofollow). */
export function inline(text, { appUrl = '' } = {}) {
  const tokens = [];
  const keep = (html) => `\u0000${tokens.push(html) - 1}\u0000`;
  let s = String(text);
  s = s.replace(/`([^`]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`));
  s = s.replace(/\\([\\`*_{}[\]()#+\-.!|<>~])/g, (_, c) => keep(esc(c))); // \* prints a plain *
  s = s.replace(IMAGE_RE, (_, alt, src, title) => (SAFE_URL.test(src)
    ? keep(`<img src="${esc(src)}" alt="${esc(alt)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async" />`)
    : esc(alt)));
  s = s.replace(LINK_RE, (_, label, href) => {
    if (!SAFE_URL.test(href)) return label;
    const external = /^https?:\/\//i.test(href) && !(appUrl && href.startsWith(appUrl));
    return keep(`<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>`) + label + keep('</a>');
  });
  s = esc(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?=[^*\w]|$)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
}

// Tables: a | row | line, then a |---|:---:|---:| separator, then more | row | lines.
const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_SEP = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/;
/** The cells of one table line; \| inside a cell is a literal pipe. */
const cells = (row) => row.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

/**
 * Markdown to HTML. Returns { html, headings: [{ level, text, id }], words }.
 */
export function renderMarkdown(src, opts = {}) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const usedIds = new Set();
  let para = [];
  let list = null; // { type: 'ul'|'ol', items: [] }
  let quote = [];
  let words = 0;

  const count = (t) => { words += String(t).split(/\s+/).filter(Boolean).length; };
  const flushPara = () => { if (para.length) { const t = para.join(' '); count(t); out.push(`<p>${inline(t, opts)}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.type}>${list.items.map((i) => { count(i); return `<li>${inline(i, opts)}</li>`; }).join('')}</${list.type}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { const t = quote.join(' '); count(t); out.push(`<blockquote><p>${inline(t, opts)}</p></blockquote>`); quote = []; } };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };
  const cell = (tag, text, align) => { count(text); return `<${tag}${tag === 'th' ? ' scope="col"' : ''}${align ? ` class="ta-${align}"` : ''}>${inline(text, opts)}</${tag}>`; };

  for (let n = 0; n < lines.length; n++) {
    const raw = lines[n];
    const line = raw.trimEnd();
    if (!line.trim()) { flushAll(); continue; }
    let m;
    if (TABLE_ROW.test(line) && TABLE_SEP.test((lines[n + 1] || '').trim())) {
      flushAll();
      const head = cells(line);
      const align = cells(lines[n + 1]).map((c) => (/^:-+:$/.test(c) ? 'center' : /-:$/.test(c) ? 'right' : ''));
      const rows = [];
      for (n += 2; n < lines.length && TABLE_ROW.test(lines[n].trimEnd()); n++) rows.push(cells(lines[n]));
      n--;
      out.push(`<div class="table-wrap"><table>\n<thead><tr>${head.map((t, j) => cell('th', t, align[j])).join('')}</tr></thead>\n<tbody>\n${rows.map((r) => `<tr>${head.map((_, j) => cell('td', r[j] ?? '', align[j])).join('')}</tr>`).join('\n')}\n</tbody></table></div>`);
      continue;
    }
    if ((m = /^(#{2,3})\s+(.+)$/.exec(line))) {
      flushAll();
      const level = m[1].length;
      const text = m[2].trim();
      let id = slugify(text) || `section-${headings.length + 1}`;
      while (usedIds.has(id)) id += '-2';
      usedIds.add(id);
      headings.push({ level, text, id });
      count(text);
      out.push(`<h${level} id="${id}">${inline(text, opts)}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) { flushAll(); out.push('<hr />'); continue; }
    if ((m = /^>\s?(.*)$/.exec(line))) { flushPara(); flushList(); quote.push(m[1]); continue; }
    if ((m = /^[-*]\s+(.+)$/.exec(line))) {
      flushPara(); flushQuote();
      if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; }
      list.items.push(m[1]);
      continue;
    }
    if ((m = /^\d+[.)]\s+(.+)$/.exec(line))) {
      flushPara(); flushQuote();
      if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; }
      list.items.push(m[1]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue; }
    flushList(); flushQuote();
    para.push(line.trim());
  }
  flushAll();
  return { html: out.join('\n'), headings, words };
}
