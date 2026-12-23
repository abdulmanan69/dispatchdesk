// Help article: How to update a carrier's details from FMCSA. Demo data: _leadsB-seed.mjs (fictional hero carrier).
// FMCSA is never asked: the lookup and the save are answered here with fictional data, and the demo database is not changed.
import { openB, HERO } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3], viewport: { width: 1120, height: 1500 } });
const { page, ctx } = s;
const main = page.locator('main');
const id = await s.carrierId(HERO.name);
const CHANGES = {
  email: { from: 'ramon@mesquiteflats.test', to: 'dispatch@mesquiteflats.test' },
  fleetSize: { from: 4, to: 5 },
  drivers: { from: 4, to: 6 },
  classification: { from: null, to: 'Authorized For Hire' },
  carrierOperation: { from: null, to: 'Interstate' },
};
let applied = null;
await ctx.route(new RegExp(`/api/carriers/${id}/enrich$`), async (route) => {
  const body = route.request().postDataJSON() || {};
  const base = { carrier: {}, sources: ['fmcsa_census', 'fmcsa_licensing'], extra: { cargo: ['General Freight', 'Building Materials'] }, retrievedAt: new Date().toISOString() };
  if (body.dryRun) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...base, changes: CHANGES, dryRun: true }) });
  applied = Object.fromEntries(Object.entries(CHANGES).filter(([k]) => (body.fields || []).includes(k)));
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...base, changes: applied }) });
});
await ctx.route(new RegExp(`/api/carriers/${id}$`), async (route) => {
  if (route.request().method() !== 'GET' || !applied) return route.fallback();
  const res = await route.fetch(); const json = await res.json();
  for (const [k, v] of Object.entries(applied)) json.carrier[k] = v.to;
  json.carrier.verifiedAt = new Date().toISOString();
  return route.fulfill({ response: res, json });
});
const cardOf = (title) => main.locator('section').filter({ has: page.locator(`xpath=./header/h2[normalize-space()="${title}"]`) }).first();
await s.go(`/app/carriers/${id}`);
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const company = cardOf('Company');
const item = (k) => company.getByText(k, { exact: true }).locator('xpath=..');

// 01 where the button is
await s.snap('01-enrich-button', { clip: company, marks: [
  [1, company.getByRole('button', { name: 'Enrich from FMCSA' })],
  [2, [item('Classification'), item('Carrier operation')]],
] });

// 02 the comparison
await company.getByRole('button', { name: 'Enrich from FMCSA' }).click();
const dlg = page.getByRole('dialog', { name: 'Enrich from FMCSA' });
await dlg.getByRole('table').waitFor();
await dlg.getByRole('checkbox', { name: 'Apply Email' }).uncheck();
await page.waitForTimeout(300);
await s.snap('02-compare', { clip: dlg, marks: [
  [1, dlg.getByText(/^Source:/)],
  [2, dlg.getByRole('table')],
  [3, dlg.getByRole('checkbox', { name: 'Apply Email' })],
  [4, dlg.getByRole('button', { name: /^Apply \d+ changes?$/ })],
] });

// 03 after applying
await dlg.getByRole('button', { name: /^Apply \d+ changes?$/ }).click();
const toast = page.getByText('Updated 4 fields from FMCSA');
await toast.waitFor(); await page.waitForTimeout(600);
const cb = await company.boundingBox(); const tb = await toast.boundingBox();
await page.evaluate(() => {}); 
await s.snap('03-updated', { clip: company, marks: [
  [1, [item('Classification'), item('Carrier operation')]],
  [2, company.getByText(/FMCSA checked/)],
] });
const contact = cardOf('Contact');
await s.snap('04-trucks-drivers', { clip: { x: (await contact.boundingBox()).x, y: (await contact.getByText('Company', { exact: true }).boundingBox()).y - 10, w: (await contact.boundingBox()).width, h: 210 }, pad: 6, marks: [
  [1, [contact.getByText('Trucks', { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]'), contact.getByText('Drivers', { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]')]],
] });
await s.close();
