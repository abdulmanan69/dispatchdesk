import { open } from '../lib.mjs';
import { dialog, field, openCustomer } from './_salesb.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
await openCustomer(s);
// 1200 px wide, not 1120: with a factoring company picked the left column is wider than a 1120 px window leaves
// room for, and the right column would be cut off.
await page.setViewportSize({ width: 1200, height: 2300 }); await page.waitForTimeout(400);
const card = s.card(page.getByText('Rates, terms and rules', { exact: true }));
const fill = async (label, v) => { const el = card.getByLabel(label, { exact: true }); await el.fill(v); await page.keyboard.press('Escape'); await el.blur(); await page.waitForTimeout(120); };
await fill('Dispatch fee (%)', '8');
await fill('Home base', 'Shreveport, LA');
await fill('Minimum rate per loaded mile ($)', '2.25');
await fill('Cost per mile ($)', '1.65');
await fill('Max deadhead (miles)', '120');
await fill('Max weight (lbs)', '44000');
await fill('Trailer length (ft)', '53');
await fill('Avoid states', 'NY, NJ');
await fill('Home time days', 'Sat,Sun');
await fill('Min haul (mi)', '200');
await fill('Max haul (mi)', '900');
if (!(await card.getByLabel('TWIC card').isChecked())) await card.getByText('TWIC card').click();
await fill('Notes', 'Darnell prefers drop and hook. No Friday afternoon pickups.');
await card.getByText('Rates, terms and rules').click(); await page.waitForTimeout(300);
await card.getByRole('button', { name: 'Save terms and rules' }).click();
await page.getByText('Customer updated').first().waitFor();
await page.waitForTimeout(4500); // let the toast go away
const rules = card.locator('fieldset').first();
const head = page.locator('main');
const hb = await s.box(head); const cb = await s.box(card); const fb = await s.box(rules);
await s.snap('01-open-customer', { clip: { x: hb.x, y: hb.y, w: hb.w, h: fb.y - hb.y - 8 }, marks: [
  [1, page.getByRole('tab', { name: 'Overview' })],
  [2, card.getByText('Rates, terms and rules', { exact: true })],
  [3, field(card, 'Status')],
  [4, field(card, 'Dispatch fee (%)')],
  [5, field(card, 'Home base')],
] });
await s.snap('02-carrier-rules', { clip: rules, pad: 20, marks: [
  [1, [field(card, 'Minimum rate per loaded mile ($)'), field(card, 'Cost per mile ($)')]],
  [2, field(card, 'Max deadhead (miles)')],
  [3, field(card, 'Max weight (lbs)')],
  [4, field(card, 'Trailer length (ft)')],
  [5, field(card, 'Avoid states')],
  [6, field(card, 'Home time days')],
  [7, [field(card, 'Min haul (mi)'), field(card, 'Max haul (mi)')]],
  [8, [card.getByText('Hazmat'), card.getByText('Team drivers')]],
] });
const nb = await s.box(field(card, 'Notes')); const sb = await s.box(card.getByRole('button', { name: 'Save terms and rules' }));
await s.snap('03-save', { clip: { x: cb.x, y: nb.y - 10, w: cb.w, h: sb.y + sb.h + 24 - nb.y }, marks: [
  [1, field(card, 'Notes')],
  [2, card.getByRole('button', { name: 'Save terms and rules' })],
] });
const chips = card.locator('div.flex.flex-wrap.gap-1').first();
await s.snap('04-rule-chips', { clip: { x: cb.x, y: cb.y, w: cb.w, h: (await s.box(field(card, 'Status'))).y - cb.y }, marks: [[1, chips]] });
// Preferred lanes
const lanes = s.card(page.getByText('Preferred lanes', { exact: true }));
await s.snap('05-preferred-lanes', { clip: lanes, marks: [
  [1, lanes.getByRole('button', { name: 'Add lane' })],
  [2, lanes.locator('li').first()],
  [3, [lanes.getByRole('button', { name: 'Edit lane' }).first(), lanes.getByRole('button', { name: 'Remove lane' }).first()]],
] });
await page.setViewportSize({ width: 1200, height: 860 });
await lanes.getByRole('button', { name: 'Add lane' }).click();
const ld = dialog(page, 'Add lane');
await ld.getByLabel('Origin').fill('Shreveport, LA');
await ld.getByLabel('Destination').fill('Houston, TX');
await ld.getByLabel('Notes').fill('Likes a Monday start');
await s.snap('06-add-lane', { clip: ld, pad: 30, marks: [
  [1, [field(ld, 'Origin'), field(ld, 'Destination')]],
  [2, field(ld, 'Notes')],
  [3, ld.getByRole('button', { name: 'Save' })],
] });
await ld.getByRole('button', { name: 'Cancel' }).click();
await s.close();
