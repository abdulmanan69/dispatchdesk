import { open } from '../lib.mjs';
import { MAILBOX, row, dialog, field, tall, hideDock, apiCall } from './_salesb.mjs';
const port = Number(process.argv[2]);
const s = await open({ port, out: process.argv[3], fixtures: MAILBOX });
const { page, ctx } = s;
// Safety: a link may be created, but never with "email it" turned on.
await page.route('**/api/onboarding-links', (route) => {
  const r = route.request();
  if (r.method() === 'POST' && JSON.parse(r.postData() || '{}').sendEmail) return route.abort();
  return route.fallback();
});

await s.go('/app/opportunities');
await hideDock(page);
// Start clean: turn off links left open by an earlier run.
const car = (await apiCall(page, 'GET', '/api/carriers?q=BLUEBONNET&pageSize=5')).items[0];
for (const l of (await apiCall(page, 'GET', `/api/onboarding-links?carrierId=${car.id}`)).items) {
  if (l.status === 'pending' || l.status === 'viewed') await apiCall(page, 'POST', `/api/onboarding-links/${l.id}/revoke`);
}
await row(page, 'BLUEBONNET').click();
const od = dialog(page, 'BLUEBONNET FREIGHTWAYS');
await od.getByText('Contact history').waitFor();
await s.snap('01-send-agreement-button', { clip: od.getByRole('button', { name: 'Send agreement to sign' }).locator('xpath=ancestor::div[contains(@class,"rounded-md")][1]'), pad: 28, marks: [
  [1, od.getByRole('button', { name: 'Send agreement to sign' })],
] });
await od.getByRole('button', { name: 'Send agreement to sign' }).click();
const ad = dialog(page, 'Send agreement to BLUEBONNET FREIGHTWAYS');
await ad.getByLabel('Agreement title').waitFor();
await tall(page, 1500, async () => {
  await ad.getByText('Email it from my mailbox').click();
  await page.waitForTimeout(300);
  const agreement = ad.locator('textarea').first();
  await s.snap('02-agreement-text', { clip: { ...(await s.box(ad)), h: (await s.box(ad.getByText('Insert:'))).y + 60 - (await s.box(ad)).y }, marks: [
    [1, ad.getByText('This is a template, not legal advice').locator('xpath=ancestor::p[1]')],
    [2, field(ad, 'Agreement title')],
    [3, agreement],
    [4, ad.getByText('Insert:').locator('xpath=..')],
  ] });
  const b = await s.box(ad); const top = (await s.box(ad.getByLabel('Dispatch fee (%)'))).y - 44;
  await s.snap('03-agreement-options', { clip: { x: b.x, y: top, w: b.w, h: b.y + b.h - top }, marks: [
    [1, field(ad, 'Dispatch fee (%)')],
    [2, field(ad, 'Link works for')],
    [3, ad.locator('fieldset').first()],
    [4, ad.getByText('Ask for permission to call and text').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')],
    [5, ad.getByText('Email it from my mailbox').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]')],
    [6, ad.getByRole('button', { name: 'Create link' })],
  ] });
  await ad.getByText('Email it from my mailbox').click(); // off again: nothing is emailed
});
await ad.getByRole('button', { name: 'Create link' }).click();
const rd = dialog(page, 'Agreement link ready');
await rd.getByRole('button', { name: 'Copy', exact: true }).waitFor();
const link = (await rd.locator('code').innerText()).trim();
await s.snap('04-link-ready', { clip: rd, marks: [
  [1, rd.locator('code').locator('xpath=..')],
  [2, rd.getByRole('link', { name: 'Text message' })],
  [3, rd.getByRole('button', { name: 'Copy message' })],
  [4, rd.getByRole('link', { name: 'Open the page' })],
  [5, rd.getByRole('button', { name: 'Done' })],
] });
await rd.getByRole('button', { name: 'Done' }).click();

// What the carrier sees: the same link, opened on the local copy.
const cp = await ctx.newPage();
await cp.setViewportSize({ width: 760, height: 1180 });
await cp.goto(`http://localhost:${port}${new URL(link).pathname}`, { waitUntil: 'networkidle' });
await cp.getByText('Sign electronically').waitFor();
// lib.snap uses the first page, so take the carrier pictures by pointing box lookups at absolute rectangles.
const rect = async (loc) => { const b = await loc.first().boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
async function carrierSnap(name, c, marks) {
  const pad = 16;
  const area = { x: Math.max(0, c.x - pad), y: Math.max(0, c.y - pad), width: c.w + 2 * pad, height: c.h + 2 * pad };
  const out = [];
  for (const [n, loc] of marks) {
    const bs = await Promise.all([].concat(loc).map(rect));
    const x0 = Math.min(...bs.map((r) => r.x)), y0 = Math.min(...bs.map((r) => r.y));
    const b = { x: x0, y: y0, w: Math.max(...bs.map((r) => r.x + r.w)) - x0, h: Math.max(...bs.map((r) => r.y + r.h)) - y0 }; out.push({ n, x: (b.x - area.x) * 2, y: (b.y - area.y) * 2, w: b.w * 2, h: b.h * 2 }); }
  const fs = await import('node:fs'); const path = await import('node:path');
  await cp.screenshot({ path: path.join(process.argv[3], `${name}.png`), clip: area, animations: 'disabled', caret: 'hide' });
  fs.writeFileSync(path.join(process.argv[3], `${name}.json`), JSON.stringify({ dpr: 2, dim: 0.3, maxw: 1280, marks: out }, null, 1));
  console.log('snap', name, `${Math.round(area.width)}x${Math.round(area.height)}`, 'carrier page');
}
const cmain = cp.locator('main');
await cp.getByText('I agree to use electronic records and signatures').click();
await cp.waitForTimeout(600);
const top = await rect(cmain); const consentBox = await rect(cp.getByText('Sign electronically').locator('xpath=ancestor::section[1]'));
await carrierSnap('05-carrier-agreement', { x: top.x, y: 0, w: top.w, h: consentBox.y + consentBox.h }, [
  [1, cp.locator('ol[aria-label="Progress"]')],
  [2, cp.getByLabel('Agreement text').locator('xpath=ancestor::section[1]')],
  [3, cp.getByText('Sign electronically').locator('xpath=ancestor::section[1]')],
]);
await cp.setViewportSize({ width: 760, height: 2000 });
await cp.waitForTimeout(400);
await cp.getByLabel('Full name').fill('Rosa Delgado');
await cp.getByLabel('Title').fill('Owner');
await cp.getByLabel('Email').fill('rosa@bluebonnetfreight.test');
await cp.getByText('I have read the agreement above').click();
await cp.getByLabel('Phone number for calls and texts').fill('(254) 555-0131');
await cp.waitForTimeout(400);
const details = cp.getByText('Your details').locator('xpath=ancestor::fieldset[1]');
const dB = await rect(details); const btn = await rect(cp.getByRole('button', { name: 'Sign agreement' }));
await carrierSnap('06-carrier-sign', { x: dB.x, y: dB.y, w: dB.w, h: btn.y + btn.h + 30 - dB.y }, [
  [1, [cp.getByLabel('Full name').locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]'), cp.getByLabel('Email').locator('xpath=ancestor::div[contains(@class,"grid")][1]')]],
  [2, cp.getByRole('group', { name: 'How to sign' })],
  [3, cp.getByText('I have read the agreement above').locator('xpath=ancestor::label[1]')],
  [4, cp.getByText('Calls and texts').first().locator('xpath=ancestor::fieldset[1]')],
  [5, cp.getByRole('button', { name: 'Sign agreement' })],
]);
// The Documents step, without signing for real: the sign request is answered here with a "signed" copy of the page data.
const view = await (await cp.request.get(`http://localhost:${port}/api/public/onboarding/${new URL(link).pathname.split('/').pop()}`)).json();
await cp.route('**/api/public/onboarding/*/sign', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...view, state: 'signed', signedAt: new Date().toISOString(), signerName: 'Rosa Delgado' }) }));
await cp.getByRole('button', { name: 'Sign agreement' }).click();
await cp.getByRole('heading', { name: 'Upload your documents' }).waitFor();
await cp.waitForTimeout(400);
const fin = await rect(cp.getByRole('button', { name: /Finish/ })); const m2 = await rect(cmain);
await carrierSnap('07-carrier-documents', { x: m2.x, y: 60, w: m2.w, h: fin.y + fin.h + 40 - 60 }, [
  [1, cp.getByText('Agreement signed').first()],
  [2, cp.getByRole('heading', { name: 'Upload your documents' }).locator('xpath=ancestor::section[1]')],
  [3, cp.getByRole('button', { name: /Finish/ })],
]);
await cp.close();

// Back in the app: the link's status on the opportunity.
await s.go('/app/opportunities');
await hideDock(page);
await row(page, 'BLUEBONNET').click();
await od.getByText('Agreement links').waitFor();
const panel = od.getByText('Agreement links').locator('xpath=ancestor::section[1]');
await s.snap('08-link-status', { clip: panel, pad: 28, marks: [
  [1, panel.locator('li').first().locator('xpath=./div[1]')],
  [2, panel.getByRole('button', { name: 'Turn off' }).first()],
] });
await page.keyboard.press('Escape');

// A signed agreement on a customer's Documents tab.
await s.go('/app/customers');
await hideDock(page);
await row(page, 'RED RIVER').click();
await page.getByRole('tab', { name: /Documents/ }).click();
const dp = page.getByRole('heading', { name: 'Dispatch agreement' }).locator('xpath=ancestor::section[1]');
await dp.getByText('Signed').first().waitFor();
await s.snap('09-signed-record', { clip: dp, pad: 28, marks: [
  [1, dp.getByText('Signed', { exact: true }).first()],
  [2, dp.getByRole('link', { name: 'View record' }).first()],
  [3, dp.getByRole('button', { name: 'Send agreement' })],
] });
await s.close();
