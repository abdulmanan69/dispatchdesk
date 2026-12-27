import { start, MAILBOX } from './_salesA.mjs';
const s = await start({ fixtures: MAILBOX });
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
// AI answers do not load on the local server: the preview shows a fictional answer written for the picture.
await page.route('**/api/sequences/*/steps/*/ai-preview', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({
  subject: 'Reefer loads out of Lafayette',
  body: 'Hi Remy,\n\nThis is Maya with Northline Dispatch. I saw that Bayou State Carriers runs four reefers out of Lafayette. We find and negotiate loads for small reefer fleets and handle the broker paperwork, so your drivers keep moving.\n\nWould a 10 minute call this week work for you? I can walk you through how we work.\n\nBest,\nMaya Brooks\nNorthline Dispatch',
  flagged: [],
}) }));

await size(1120, 1100);
// The Running tab has real Skip buttons: open the All sequences tab and do not let go() click Skip.
await s.go('/app/sequences?tab=all', { quiet: false });
await wait(600);
await main.getByText('Reefer carriers: AI follow-up').first().click();
await wait(1200);
console.log('url', page.url().replace(/^https?:\/\/[^/]+/, ''));
const steps = main.locator('ol.space-y-3 > li');
const s2 = steps.nth(1), s4 = steps.nth(3);
await s2.scrollIntoViewIfNeeded();
await step('01', () => s.snap('01-ai-step', { clip: s2, pad: 24, marks: [
  [1, s2.getByLabel('Type')],
  [2, s2.getByLabel('Written by')],
  [3, s2.getByLabel('What should this email say')],
  [4, s2.getByRole('button', { name: 'Preview for a carrier' })],
  [5, s2.getByLabel('Fallback template')],
] }));
await step('02', async () => {
  await s2.getByLabel('Written by').click(); await wait(400);
  await s.snap('02-written-by', { clip: s2, pad: 24, marks: [
    [1, s2.getByLabel('Written by')],
    [2, page.getByRole('listbox')],
  ] });
  await page.keyboard.press('Escape'); await wait(300);
});
await step('03', async () => {
  await s2.getByRole('button', { name: 'Preview for a carrier' }).click(); await wait(600);
  const pick = dlg.getByLabel('Carrier');
  await pick.fill('bayou'); await wait(1200);
  await page.getByRole('option', { name: /BAYOU STATE/ }).first().click().catch(async () => { await dlg.getByText(/BAYOU STATE CARRIERS/).first().click(); });
  await wait(400);
  await dlg.getByRole('button', { name: 'Write preview' }).click(); await wait(900);
  await s.snap('03-preview', { clip: dlg, pad: 30, marks: [
    [1, dlg.getByText('Nothing is sent.').locator('xpath=..')],
    [2, dlg.getByText('Subject:').locator('xpath=..')],
    [3, dlg.locator('pre')],
    [4, dlg.getByRole('button', { name: 'Write again' })],
  ] });
  await dlg.getByRole('button', { name: 'Close' }).first().click(); await wait(400);
});
await step('04', async () => {
  await s4.scrollIntoViewIfNeeded(); await wait(300);
  await s.snap('04-ai-sends', { clip: s4, pad: 24, marks: [
    [1, s4.getByLabel('Written by')],
    [2, s4.getByLabel('What should this email say')],
    [3, [s4.getByLabel('Fallback subject'), s4.getByLabel('Fallback body')]],
  ] });
});
await step('05', async () => {
  const save = main.getByRole('button', { name: 'Save changes' });
  await save.scrollIntoViewIfNeeded(); await wait(300);
  await s.snap('05-save', { clip: main, marks: [[1, save]] });
});
await step('06', async () => {
  await size(1440, 900);
  await s.go('/app/email?tab=review'); await wait(900);
  await s.snap('06-needs-approval', { clip: await s.leftOf([main.getByRole('tab', { name: /Needs approval/ }).or(main.getByRole('button', { name: /Needs approval/ })), s.card(main.getByText('Nothing here is sent until you approve it.'))], 0), pad: 28, marks: [
    [1, main.getByRole('tab', { name: /Needs approval/ }).or(main.getByRole('button', { name: /Needs approval/ }))],
    [2, main.locator('tbody tr').first()],
    [3, main.getByRole('button', { name: 'Review' }).first()],
    [4, main.getByRole('button', { name: /Approve selected/ })],
  ] });
});
await step('07', async () => {
  await main.getByRole('button', { name: 'Review' }).first().click(); await wait(800);
  await s.snap('07-review', { clip: dlg, pad: 30, marks: [
    [1, [dlg.getByLabel('Subject'), dlg.getByLabel('Message')]],
    [2, dlg.getByRole('button', { name: 'Reject' })],
    [3, dlg.getByRole('button', { name: /Approve/ })],
  ] });
});
await s.close();
