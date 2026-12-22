// Help Center: How to choose lead filters and playbooks. Nothing here reads FMCSA (no preview, no search is run).
import { open } from '../lib.mjs';
import { guard, tall } from './_leadsA.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await guard(ctx);
await tall(page, 2800);
await s.go('/app/lead-generator');
await page.getByRole('button', { name: 'New generator' }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await page.waitForTimeout(400);
const fs = (t) => dlg.locator('fieldset').filter({ has: page.locator('legend', { hasText: t }) }).first();
const playbooks = fs('Start from a playbook');
await playbooks.getByRole('button', { name: /Owner-operators by equipment/ }).click();
await page.waitForTimeout(200);
const eqBox = playbooks.getByRole('group', { name: 'Equipment' }).locator('xpath=..');
await eqBox.getByRole('button', { name: 'Reefer', exact: true }).click();
await s.snap('01-playbooks', { clip: playbooks, pad: 20, marks: [
  [1, playbooks.locator('div.grid').first()],
  [2, playbooks.getByRole('button', { name: /Owner-operators by equipment/ })],
  [3, eqBox],
] });

const sel = (n) => dlg.getByRole('combobox', { name: n });
const top = await s.box(dlg);
for (const st of ['TX', 'OK']) await fs('States').getByRole('button', { name: st, exact: true }).click();
await fs('Cargo hauled').getByRole('button', { name: 'Refrigerated food' }).click();
await fs('Cargo hauled').getByRole('button', { name: 'Fresh produce' }).click();
const checks = dlg.getByText('Has a phone number').locator('xpath=ancestor::div[contains(@class,"flex-wrap")][1]');
const a = await s.box(fs('States')); const b = await s.box(checks);
await s.snap('02-main-filters', { clip: { x: top.x, y: a.y - 16, w: top.w, h: b.y + b.h + 16 - (a.y - 16) }, pad: 0, marks: [
  [1, fs('States')],
  [2, fs('Cargo hauled')],
  [3, [sel('Fleet from'), sel('Fleet up to')]],
  [4, [sel('Authority older than'), sel('Authority newer than')]],
  [5, checks],
] });

// More filters: open every group
const more = fs('More filters');
const group = (title) => more.locator('section').filter({ has: page.getByRole('button', { name: new RegExp(`^${title}`) }) }).first();
for (const t of ['Location', 'Operation', 'Size and equipment', 'Authority and safety', 'Contact quality', 'Authenticity', 'Insurer']) {
  const btn = group(t).getByRole('button', { name: new RegExp(`^${t}`) });
  if ((await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
}
await group('Location').getByRole('textbox', { name: 'ZIP prefixes' }).fill('750, 752, 761');
await s.pick(group('Operation').getByRole('combobox', { name: 'Hazmat' }), 'No hazmat');
await group('Size and equipment').getByRole('spinbutton', { name: 'Drivers max' }).fill('4');
await group('Size and equipment').getByRole('spinbutton', { name: 'Miles per truck max' }).fill('60000');
await group('Authority and safety').getByRole('spinbutton', { name: 'MC age from (days)' }).fill('90');
await group('Authority and safety').getByRole('spinbutton', { name: 'MC age up to (days)' }).fill('365');
await s.pick(group('Authority and safety').getByRole('combobox', { name: 'MCS-150 updated within' }), '12 months');
await group('Contact quality').getByLabel('Has a cell phone or an email').check();
await s.pick(group('Contact quality').getByRole('combobox', { name: 'Email type' }), /Leave out company email/);
await group('Insurer').getByRole('combobox', { name: 'Insurer name' }).or(group('Insurer').getByRole('textbox', { name: 'Insurer name' })).first().fill('Progressive');
await group('Insurer').getByRole('button', { name: 'Add', exact: true }).click();
await more.locator('legend').first().click();
await page.waitForTimeout(300);
const pair = async (name, l, r, marks) => {
  const x = await s.box(group(l)); const y = r ? await s.box(group(r)) : x;
  const y0 = Math.min(x.y, y.y) - 16; const y1 = Math.max(x.y + x.h, y.y + y.h) + 16;
  await s.snap(name, { clip: { x: top.x, y: y0, w: top.w, h: y1 - y0 }, pad: 0, marks });
};
const G = group;
await pair('03-location-and-operation', 'Location', 'Operation', [
  [1, G('Location').getByRole('textbox', { name: 'ZIP prefixes' })],
  [2, G('Location').getByRole('textbox', { name: 'Counties' })],
  [3, [G('Operation').getByText('Interstate only'), G('Operation').getByText('For-hire only (authorized for hire)')]],
  [4, G('Operation').getByRole('combobox', { name: 'Hazmat' })],
]);
await pair('04-size-and-authority', 'Size and equipment', 'Authority and safety', [
  [1, [G('Size and equipment').getByRole('spinbutton', { name: 'Drivers min' }), G('Size and equipment').getByRole('spinbutton', { name: 'Drivers max' })]],
  [2, G('Size and equipment').getByRole('spinbutton', { name: 'CDL drivers min' })],
  [3, G('Size and equipment').getByRole('spinbutton', { name: 'Miles per truck max' })],
  [4, G('Size and equipment').getByRole('group', { name: 'Equipment' })],
  [5, [G('Authority and safety').getByRole('spinbutton', { name: 'MC age from (days)' }), G('Authority and safety').getByRole('spinbutton', { name: 'MC age up to (days)' })]],
  [6, G('Authority and safety').getByRole('combobox', { name: 'MCS-150 updated within' })],
  [7, [G('Authority and safety').getByText('Leave out Unsatisfactory safety ratings'), G('Authority and safety').getByText('Leave out Conditional safety ratings')]],
]);
await pair('05-contact-and-authenticity', 'Contact quality', 'Authenticity', [
  [1, [G('Contact quality').getByText('Has a cell phone', { exact: true }), G('Contact quality').getByText('Has a cell phone or an email')]],
  [2, G('Contact quality').getByText('Leave out shared contacts')],
  [3, G('Contact quality').getByRole('combobox', { name: 'Email type' })],
  [4, G('Authenticity').getByText(/^Leave out shared addresses/)],
  [5, G('Authenticity').getByText(/^Leave out carriers linked/)],
]);
await pair('06-insurer', 'Insurer', null, [
  [1, G('Insurer').getByRole('combobox', { name: 'Insurer rule' })],
  [2, [G('Insurer').getByPlaceholder('Type or pick an insurer'), G('Insurer').getByRole('button', { name: 'Add', exact: true })]],
  [3, G('Insurer').getByRole('list', { name: 'Insurers' })],
]);
await s.close();
