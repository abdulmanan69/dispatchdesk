// Screenshots for /help/how-to-check-a-broker-with-fmcsa. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
// FMCSA does not answer for fictional numbers: "Check again" is answered from the saved check (page.route below).
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1120, height: 1500 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const tr = (t) => page.locator('tbody tr', { hasText: t }).first();
const openBroker = async (name) => {
  await s.go('/app/brokers', { wait: 1200 });
  await tr(name).click();
  await page.getByRole('heading', { name: 'Payment history' }).waitFor(); await page.waitForTimeout(1200);
  await hideFloat();
};
await page.route(/\/api\/brokers\/[^/]+\/verify$/, async (route) => {
  if (route.request().method() !== 'POST') return route.fallback();
  const id = route.request().url().split('/').at(-2);
  const j = await (await page.request.get(`http://localhost:${process.argv[2]}/api/brokers/${id}`)).json();
  const now = new Date().toISOString();
  j.vetting.checkedAt = now; if (j.vetting.snapshot) { j.vetting.snapshot.checkedAt = now; j.vetting.snapshot.licensingAsOf = now; }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ broker: j.broker, vetting: j.vetting }) });
});
const cardOf = () => page.locator('main section').filter({ hasText: 'Watch for FMCSA changes' }).first();

await openBroker('Lone Star Freight Brokerage');
let fm = cardOf(); await fm.locator('dl').waitFor(); await page.waitForTimeout(800);
const cb = await s.box(fm); const chk = await s.box(fm.getByText('Checked ', { exact: false }).first());
await s.snap('01-fmcsa-check-card', { clip: { x: cb.x, y: cb.y, w: cb.w, h: chk.y + chk.h + 14 - cb.y }, marks: [
  [1, fm.getByText('No flags found')],
  [2, fm.locator('dl')],
  [3, fm.getByRole('link', { name: /Call back on/ }).or(fm.getByRole('button', { name: /Call back on/ })).first()],
  [4, fm.getByText('Checked ', { exact: false }).first()],
] });

// Check again
await fm.getByRole('button', { name: 'Check again' }).click();
const toast = page.getByText('FMCSA check updated');
await toast.waitFor(); await page.waitForTimeout(300);
const tb = await s.box(toast);
console.log('toast at', JSON.stringify(tb));
const hb = await s.box(page.getByRole('heading', { name: 'Lone Star Freight Brokerage' }));
await page.setViewportSize({ width: 1120, height: 700 }); await page.waitForTimeout(100);
await s.snap('02-check-again', { marks: [
  [1, fm.getByRole('button', { name: 'Check again' })],
  [2, s.card(toast).or(toast).first()],
] });
await page.setViewportSize({ width: 1120, height: 1500 });
await page.waitForTimeout(4500);

// watch switch and private team flag
fm = cardOf();
const sw = fm.getByRole('switch');
const reason = fm.getByPlaceholder('Reason, e.g. late payment on two loads');
await reason.fill('Slow pay');
await page.mouse.move(5, 5); await page.waitForTimeout(200);
const swb = await s.box(sw); const cb2 = await s.box(fm);
await s.snap('04-watch-and-team-flag', { clip: { x: cb2.x, y: swb.y - 60, w: cb2.w, h: cb2.y + cb2.h - (swb.y - 60) }, pad: 0, marks: [
  [1, [sw, fm.getByText('Watch for FMCSA changes (checked about daily)')]],
  [2, reason],
  [3, fm.getByRole('button', { name: 'Mark do not use' })],
] });
await reason.fill('');

// flagged broker
await openBroker('Great Plains Freight Solutions');
fm = cardOf();
console.log('GP card:', (await fm.innerText()).slice(0, 700).replace(/\n/g, ' | '));
const cb3 = await s.box(fm); const st = await s.box(fm.getByText('Registered as a broker'));
await s.snap('03-flags', { clip: { x: cb3.x, y: cb3.y, w: cb3.w, h: st.y + st.h + 40 - cb3.y }, marks: [
  [1, fm.getByText('Review before booking')],
  [2, fm.locator('ul').first()],
] });

// team do-not-use flag
await openBroker('Delta Crossroads Logistics');
fm = cardOf();
console.log('Delta card:', (await fm.innerText()).slice(-500).replace(/\n/g, ' | '));
const banner = fm.getByText('Your team marked this broker do not use').locator('xpath=../..').first();
const bb = await s.box(fm.getByText('Your team marked this broker do not use').locator('xpath=..')); const cb4 = await s.box(fm);
const top4 = (await s.box(fm.getByRole('switch'))).y - 30;
await s.snap('05-do-not-use', { clip: { x: cb4.x, y: top4, w: cb4.w, h: cb4.y + cb4.h - top4 }, pad: 0, marks: [
  [1, fm.getByText('Your team marked this broker do not use')],
  [2, fm.getByRole('button', { name: 'Remove flag' })],
] });

// broker without a number
await openBroker('Harborline Transport Brokers');
fm = cardOf();
await s.snap('06-not-checked', { clip: fm, marks: [
  [1, fm.getByText('Not checked')],
  [2, fm.getByText('Add the broker’s MC or USDOT number', { exact: false })],
] });
await s.close();
