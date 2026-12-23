// Screenshots for /help/how-to-post-trucks. Demo workspace maya.03 (fictional trucks, brokers and an app-password
// mailbox). Reload ideas come from assets/reload-ideas-dallas.json: the workspace's own loads summed by the server's
// summary function, with fictional FMCSA counts, so the demo never asks FMCSA.
//   node tools/help-shots/articles/how-to-post-trucks.mjs <port> "<raw dir>"
// Nothing is sent or queued: the send request is blocked and the preview is closed with Back.
import fs from 'node:fs';
import { open } from '../lib.mjs';

const reload = fs.readFileSync(new URL('./assets/reload-ideas-dallas.json', import.meta.url), 'utf8');
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.03@northline-dispatch.test', viewport: { width: 1440, height: 900 } });
const W = 1440;
const { page } = s;
await page.route(/\/api\/truck-posts\/send$/, (r) => r.abort());
await page.route(/\/api\/truck-posts\/reload-ideas/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: reload }));

const btn = (name, root = page) => root.getByRole('button', { name, exact: true });
const cardOf = (title) => page.locator('section', { has: page.getByRole('heading', { name: title }) }).first();
const field = (root, label) => root.getByText(label, { exact: true }).first().locator('xpath=ancestor::div[contains(concat(" ", @class, " "), " space-y-1 ")][1]');

await page.setViewportSize({ width: W, height: 3000 });
await s.go('/app/truck-posts');
const trucks = cardOf('Trucks');
await trucks.getByRole('button', { name: /RED RIVER TRANSPORT LLC/ }).click();
const details = cardOf(/^What the email says about/);
await details.getByText('Empty in').waitFor();
const message = cardOf('Message');
const brokers = cardOf('Brokers');
await brokers.locator('tbody tr').first().waitFor();
await page.waitForTimeout(800);
// the floating AI / Map shortcut would cover the bottom card: hide it for the pictures
await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (getComputedStyle(el).position === 'fixed' && /^\s*AI\s*Map\s*$/.test(el.textContent || '')) el.style.display = 'none'; } });

// 01 Pick a truck
const hb = await s.box(page.getByRole('heading', { name: 'Post trucks', exact: true })); const db = await s.box(details);
await s.snap('01-pick-a-truck', { clip: { x: hb.x - 16, y: hb.y - 16, w: W - hb.x, h: db.y + db.h - hb.y + 32 }, pad: 0, marks: [
  [1, trucks.getByRole('button', { name: /RED RIVER TRANSPORT LLC/ })],
  [2, trucks.getByText(/available$/)],
  [3, trucks.getByRole('button', { name: /MAGNOLIA LINE FREIGHT INC/ }).locator('span', { hasText: 'Loaded' }).last()],
  [4, details.locator('header')],
] });

// 02 What the email says
await field(details, 'Target rate').locator('input').fill('$2.60/mi');
await field(details, 'Trailer and endorsements').locator('input').fill('53 ft dry van, air ride, TWIC');
await page.waitForTimeout(300);
await s.snap('02-truck-details', { clip: details, marks: [
  [1, [field(details, 'Empty in'), field(details, 'Available')]],
  [2, [field(details, 'Equipment'), field(details, 'Target rate')]],
  [3, field(details, 'Preferred lanes')],
  [4, field(details, 'Trailer and endorsements')],
] });

// 03 The message
await s.snap('03-message', { clip: message, marks: [
  [1, message.getByRole('textbox').first()],
  [2, message.getByRole('textbox').nth(1)],
  [3, message.getByRole('group', { name: 'Insert a field' })],
  [4, btn('Default', message)],
  [5, btn('Templates', message)],
] });

// 04 Pick brokers
const row = (name) => brokers.locator('tbody tr', { hasText: name });
for (const n of ['Lone Star Freight Brokerage', 'Peachtree Logistics Group']) await row(n).getByRole('checkbox').check();
await page.waitForTimeout(300);
await s.snap('04-brokers', { clip: brokers, marks: [
  [1, brokers.getByRole('textbox', { name: 'Search brokers' }).locator('xpath=..')],
  [2, [row('Lone Star Freight Brokerage').getByRole('checkbox'), row('Peachtree Logistics Group').getByRole('checkbox')]],
  [3, row('Peachtree Logistics Group').locator('td').nth(2)],
  [4, row('Lone Star Freight Brokerage').getByText(/^Got this truck/)],
  [5, brokers.getByText(/selected · up to/)],
  [6, btn('Preview', brokers)],
] });

// 05 Filters in use: a lane
await brokers.getByRole('textbox', { name: 'Lane, like TX-GA' }).fill('TX-GA');
await page.waitForTimeout(900);
await s.snap('05-broker-filters', { clip: brokers, marks: [
  [1, brokers.getByRole('textbox', { name: 'Search brokers' })],
  [2, brokers.getByRole('combobox', { name: 'State' })],
  [3, brokers.getByRole('textbox', { name: 'Lane, like TX-GA' })],
  [4, brokers.getByRole('combobox', { name: 'Last load' })],
] });
await brokers.getByRole('textbox', { name: 'Lane, like TX-GA' }).fill('');
await page.waitForTimeout(900);

// 06 Preview
await page.setViewportSize({ width: W, height: 1700 });
await btn('Preview', brokers).click();
const pv = page.getByRole('dialog', { name: /^Preview:/ });
await pv.locator('article').first().waitFor();
await page.waitForTimeout(500);
await s.snap('06-preview', { clip: pv, marks: [
  [1, pv.getByText(/^From /)],
  [2, pv.locator('article').nth(1)],
  [3, pv.locator('article').first().getByText(/^Got this truck/)],
  [4, pv.getByText('Also send to brokers that got this truck in the last 12 hours')],
  [5, btn('Queue emails', pv)],
] });
await btn('Back', pv).click();
await pv.waitFor({ state: 'detached' });

// 07 Reload ideas and 08 Recent posts
await page.setViewportSize({ width: W, height: 3000 });
await page.waitForTimeout(400);
const ideas = cardOf(/^Reload ideas out of/);
await ideas.getByText(/^Brokers that gave you loads/).waitFor();
await s.snap('07-reload-ideas', { clip: ideas, marks: [
  [1, ideas.locator('section').nth(0)],
  [2, ideas.locator('section').nth(0).getByRole('button', { name: 'Email' }).first().locator('xpath=..')],
  [3, ideas.locator('section').nth(1)],
  [4, ideas.locator('section').nth(2)],
] });
const recent = cardOf('Recent posts');
await s.snap('08-recent-posts', { clip: recent, marks: [
  [1, recent.locator('li').first()],
  [2, recent.getByText(/: Replied$/)],
] });
await s.close();
