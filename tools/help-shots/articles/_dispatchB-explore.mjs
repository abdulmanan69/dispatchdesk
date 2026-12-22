// Scratch look at the fleet page (not an article).
import { openFleet, seed } from './_dispatchB-common.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
seed(out);
const s = await openFleet({ port, out });
const { page } = s;
page.on('requestfailed', (r) => { if (!/openfreemap/.test(r.url())) console.log('FAILED', r.url().slice(0, 120)); });
await s.go('/app/fleet'); await s.settle(3500);
await s.snap('x1');
console.log((await page.locator('main button').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 60)).join(' | '));
console.log('pins', await page.locator('.fleet-pin').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label'))));
await s.pin('RED RIVER').click(); await s.settle(2500);
await s.snap('x2');
console.log((await page.locator('main button').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 60)).join(' | '));
await s.close();
