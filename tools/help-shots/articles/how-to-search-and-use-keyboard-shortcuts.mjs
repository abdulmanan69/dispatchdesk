// Screenshots for /help/how-to-search-and-use-keyboard-shortcuts.
//   node tools/help-shots/articles/how-to-search-and-use-keyboard-shortcuts.mjs <port> "<raw dir>"
// Read-only: it types in search boxes, opens the jump menu and opens one carrier. Nothing is saved.
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, viewport: { width: 1120, height: 860 }, fixtures: { '/api/billing/me': (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; } } });
const { page } = s;
const hideDock = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const main = page.locator('main');

// 01 the search box in the top bar
await s.go('/app');
await hideDock();
const search = page.getByPlaceholder('Search carriers, MC or DOT');
await search.fill('trucking');
await page.waitForTimeout(300);
await s.snap('01-top-search', { clip: { x: 256, y: 0, w: 864, h: 200 }, pad: 0, marks: [
  [1, page.locator('[data-tour="search"]')],
  [2, page.locator('[data-tour="palette"]')],
] });

// 02 Enter opens the Carrier list with the matches
await search.press('Enter');
await page.waitForURL(/\/app\/carriers\?q=/);
await page.waitForTimeout(1500);
await hideDock();
const rows = main.locator('tbody tr');
console.log('rows', await rows.count(), page.url());
const lastRow = rows.nth(Math.min(5, (await rows.count()) - 1));
const lb = await s.box(lastRow);
await s.snap('02-search-results', { clip: { x: 256, y: 56, w: 864, h: lb.y + lb.h - 56 + 8 }, pad: 0, marks: [
  [1, main.getByPlaceholder(/Search/).first()],
  [2, rows.first()],
] });

// 03 the jump menu, empty
await page.setViewportSize({ width: 1120, height: 1150 });
await page.waitForTimeout(300);
await page.keyboard.press('Control+k');
await page.waitForTimeout(500);
const pal = page.getByRole('dialog', { name: 'Command palette' });
const group = (name) => pal.getByText(name, { exact: true });
const opts = pal.getByRole('option');
const foot = pal.locator('div.border-t').last();
await s.snap('03-jump-menu', { clip: pal, pad: 30, marks: [
  [1, pal.getByRole('combobox')],
  [2, [group('Actions'), opts.nth(6)]],
  [3, [group('Go to'), opts.last()]],
  [4, foot],
] });

// 04 the jump menu with a search
await pal.getByRole('combobox').fill('freight');
await page.waitForTimeout(1500);
console.log('groups', await pal.locator('li > div.text-xs').allTextContents());
const firstOf = (name) => group(name).locator('xpath=..');
const marks4 = [[1, pal.getByRole('combobox')]];
let n = 2;
for (const g of ['Carriers', 'Loads', 'Brokers']) if (await group(g).count()) marks4.push([n++, firstOf(g)]);
await s.snap('04-jump-search', { clip: pal, pad: 30, marks: marks4 });
await page.keyboard.press('Escape');

// 05 Power dialer: the shortcut line on the start screen
await s.go('/app/dialer');
await hideDock();
await page.waitForTimeout(800);
const session = s.card(page.getByRole('heading', { name: 'Session', exact: true }));
await s.snap('05-dialer-shortcuts', { clip: session, marks: [[1, session.getByText(/^Shortcuts:/)]] });

// 06 carrier page: Previous / Next (the [ and ] keys)
await s.go('/app/carriers');
await hideDock();
await page.waitForTimeout(800);
await main.locator('tbody tr').nth(1).locator('td').nth(1).click().catch((e) => console.log('row click failed', e.message.split('\n')[0]));
await page.waitForTimeout(1500);
console.log('carrier url', page.url());
await hideDock();
const prev = main.getByRole('button', { name: 'Previous' }), next = main.getByRole('button', { name: /^Next/ });
await s.snap('06-previous-next', { clip: { x: 256, y: 56, w: 864, h: 250 }, pad: 0, marks: [[1, prev], [2, next]] });
const before = page.url();
await page.keyboard.press(']');
await page.waitForTimeout(800);
console.log('] moved:', page.url() !== before);

// Follow-ups: no picture. A check of which "/" wins there: the page search or the jump menu.
await s.go('/app/follow-ups');
await hideDock();
await page.waitForTimeout(800);
const hint = main.getByText(/^Shortcuts:/);
await hint.scrollIntoViewIfNeeded();
const fsearch = main.locator('kbd', { hasText: '/' }).first().locator('xpath=..');
await page.evaluate(() => window.scrollTo(0, 0));
await page.locator('body').click({ position: { x: 600, y: 70 } });
await page.keyboard.press('/');
await page.waitForTimeout(600);
console.log('after "/" on Follow-ups: jump menu open =', await pal.count(), '| focus =', await page.evaluate(() => document.activeElement?.placeholder || document.activeElement?.tagName));
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.locator('body').click({ position: { x: 600, y: 70 } });
await s.close();
