// Writes the real width and height of each screenshot into a help content file.
//   node tools/help-shots/sizes.mjs server/src/content/help/leadsA.js
// It rewrites every  img('<slug>', '<file>.jpg', <w>, <h>,  call to match the JPEG under client/public/img/help/.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..');
const file = path.resolve(process.argv[2]);
function jpegSize(f) {
  const b = fs.readFileSync(f); let i = 2;
  while (i < b.length) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`no size in ${f}`);
}
let n = 0, bad = 0;
const src = fs.readFileSync(file, 'utf8').replace(/img\('([^']+)',\s*'([^']+)',\s*\d+,\s*\d+,/g, (all, slug, name) => {
  const f = path.join(ROOT, 'client/public/img/help', slug, name);
  if (!fs.existsSync(f)) { console.log('MISSING FILE', slug, name); bad++; return all; }
  const { w, h } = jpegSize(f); n++;
  return `img('${slug}', '${name}', ${w}, ${h},`;
});
fs.writeFileSync(file, src);
console.log(`${n} sizes written${bad ? `, ${bad} missing files` : ''}`);
if (bad) process.exitCode = 1;
