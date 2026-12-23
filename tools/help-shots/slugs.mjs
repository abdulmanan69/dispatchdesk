// Writes server/src/content/help/slugs.js: the slugs of the help articles that exist right now.
// Run it after adding articles:  node tools/help-shots/slugs.mjs
// The app's "?" links and the feature pages use this short list, so they never link to a guide that is not published.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const { HELP_ARTICLES } = await import('file:///' + path.join(ROOT, 'server/src/content/helpArticles.js').replace(/\\/g, '/'));
const slugs = HELP_ARTICLES.map((a) => a.slug).sort();
fs.writeFileSync(path.join(ROOT, 'server/src/content/help/slugs.js'),
  `/** Slugs of the published help articles. Written by tools/help-shots/slugs.mjs; a test checks it matches the articles. */\nexport const HELP_SLUGS = new Set([\n${slugs.map((s) => `  '${s}',`).join('\n')}\n]);\n`);
console.log(slugs.length, 'slugs written');
