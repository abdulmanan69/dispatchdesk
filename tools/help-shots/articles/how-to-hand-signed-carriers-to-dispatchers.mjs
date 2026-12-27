// Help article "How to hand signed carriers to a dispatcher": screenshots from the batch demo copy.
// Run grow-demo-reset.mjs on the copy first: this script really moves a fictional carrier to Customer as the
// salesperson and really assigns it to a dispatcher as the owner.
//   node tools/help-shots/articles/how-to-hand-signed-carriers-to-dispatchers.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, cardOf } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const CARRIER = 'HARVEST MOON TRANSPORT';
const VP = { width: 1280, height: 900 };
const openCarrier = async (s, name) => {
  const r = await s.page.request.get(`/api/carriers?scope=team&pageSize=100`);
  const hit = (await r.json()).items.find((c) => c.companyName === name);
  if (!hit) throw new Error(`carrier not found: ${name}`);
  await s.go(`/app/carriers/${hit.id}`, { wait: 1200 }); await hideFab(s.page);
};

// 1. The salesperson signs the carrier: moving it to Customer sends it to the To assign list.
{
  const s = await open({ port, out, email: 'marcus.hill@northline-dispatch.test', viewport: VP });
  const { page } = s; const card = cardOf(page);
  await openCarrier(s, CARRIER);
  const bar = page.getByRole('navigation', { name: 'Pipeline stage' });
  const bb = await s.box(bar); // the stage bar sits under the header card
  await s.snap('01-move-to-customer', { clip: { x: 240, y: 0, w: 1040, h: Math.round(bb.y + bb.h + 24) }, pad: 0, marks: [
    [1, bar.getByRole('button', { name: 'Customer' })],
  ] });
  await bar.getByRole('button', { name: 'Customer' }).click();
  await page.getByText('Waiting for a dispatcher').first().waitFor();
  await page.waitForTimeout(800); await s.calm();
  const pipe = card('Pipeline');
  await pipe.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await s.snap('02-waiting-for-a-dispatcher', { clip: pipe, pad: 24, marks: [
    [1, pipe.getByText('Signed by')],
    [2, pipe.getByText('Waiting for a dispatcher').locator('..')],
  ] });
  // A signed carrier that nobody dispatches yet shows the Hand to dispatch button (not clicked here).
  await openCarrier(s, 'COPPER RIDGE HAULING LLC');
  const pipe2 = card('Pipeline');
  await pipe2.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await s.snap('03-hand-to-dispatch', { clip: pipe2, pad: 24, marks: [
    [1, pipe2.getByRole('button', { name: 'Hand to dispatch' })],
  ] });
  await s.close();
}

// 2. The owner (or a manager) picks a dispatcher.
{
  const s = await open({ port, out, email: 'maya.17@northline-dispatch.test', viewport: VP });
  const { page } = s; const card = cardOf(page);
  await page.getByRole('button', { name: /^Notifications/ }).click(); await page.waitForTimeout(700);
  await s.snap('04-notification', { clip: { x: 640, y: 0, w: 640, h: 330 }, pad: 0, marks: [
    [1, page.getByRole('button', { name: /^Notifications/ })],
    [2, page.getByText(`${CARRIER} needs a dispatcher`).first()],
  ] });
  await page.keyboard.press('Escape');
  await s.go('/app/team'); await hideFab(page);
  await s.snap('05-banner', { clip: { x: 240, y: 0, w: 1040, h: 330 }, pad: 0, marks: [
    [1, page.getByRole('button', { name: /waiting for a dispatcher/ })],
    [2, page.getByRole('tab', { name: /To assign/ })],
  ] });
  await page.getByRole('button', { name: /waiting for a dispatcher/ }).click(); await page.waitForTimeout(900);
  await page.setViewportSize({ width: 1280, height: 1300 }); await page.waitForTimeout(300);
  const wait = card('Waiting for a dispatcher');
  const row = wait.locator('li').filter({ hasText: CARRIER });
  await s.pick(row.getByRole('combobox'), 'Sam Ortiz');
  await s.snap('06-pick-a-dispatcher', { clip: wait, marks: [
    [1, row.locator('div').first()],
    [2, row.getByRole('combobox')],
    [3, row.getByRole('button', { name: 'Assign' })],
  ] });
  await row.getByRole('button', { name: 'Assign' }).click();
  await page.getByText('Carrier assigned').waitFor(); await page.waitForTimeout(700);
  const done = card('Handed over in the last 30 days');
  await s.snap('07-handed-over', { clip: done, marks: [
    [1, done.locator('li').filter({ hasText: CARRIER })],
  ] });
  await s.calm();
  await page.getByRole('tab', { name: 'Settings' }).click(); await page.waitForTimeout(800);
  const set = card('Team settings');
  await set.getByRole('combobox').click(); await page.waitForTimeout(300);
  await s.snap('09-handoff-mode', { clip: { x: 240, y: (await set.boundingBox()).y - 16, w: 560, h: 330 }, pad: 0, marks: [
    [1, set.getByRole('combobox')],
    [2, page.getByRole('option', { name: 'The next dispatcher in turn' })],
  ] });
  await page.keyboard.press('Escape');
  await s.close();
}

// 3. The dispatcher has the carrier.
{
  const s = await open({ port, out, email: 'sam.ortiz@northline-dispatch.test', viewport: VP });
  const { page } = s; const card = cardOf(page);
  await page.getByRole('button', { name: /^Notifications/ }).click(); await page.waitForTimeout(700);
  await page.getByText(`New carrier for you: ${CARRIER}`).first().click();
  await page.waitForURL(/\/app\/carriers\/[a-z0-9]+/); await page.waitForTimeout(1200); await s.calm(); await hideFab(page);
  const pipe = card('Pipeline');
  await pipe.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await s.snap('08-dispatcher-has-it', { clip: pipe, pad: 24, marks: [
    [1, pipe.getByRole('combobox').first()],
    [2, pipe.getByText(/for dispatch/)],
  ] });
  await s.close();
}
