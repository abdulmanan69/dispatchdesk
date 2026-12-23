import { start } from './_salesA.mjs';
const s = await start();
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
const row = (name) => main.locator('li').filter({ hasText: name }).first();
const out = (n) => dlg.getByRole('button', { name: n, exact: true });
const hint = (re) => dlg.getByText(re).first();

await size(1120, 1000);
await s.go('/app/prospecting');
await row('BLUEBONNET FREIGHTWAYS').getByRole('button', { name: 'Log call' }).click();
await wait(600);
await step('01', () => s.snap('01-outcomes', { clip: dlg, pad: 30, marks: [
  [1, [out('No answer'), out('Voicemail')]],
  [2, [out('Interested'), out('Not interested')]],
  [3, [out('Call back'), out('Follow up')]],
  [4, out('Converted')],
  [5, [out('Wrong number'), out('Do not call')]],
] }));
await step('02', async () => {
  await out('No answer').click(); await wait(400);
  await s.snap('02-no-answer', { clip: dlg, pad: 30, marks: [
    [1, out('No answer')],
    [2, hint(/Schedules a call-back/)],
    [3, dlg.getByLabel('Follow up at').first().locator('xpath=ancestor::div[contains(@class,"space-y")][1]')],
    [4, dlg.locator('label').filter({ hasText: 'Schedule an automatic follow-up' })],
  ] });
});
await step('03', async () => {
  await out('Not interested').click(); await wait(400);
  await s.snap('03-not-interested', { clip: dlg, pad: 30, marks: [
    [1, out('Not interested')],
    [2, hint(/Stops sequences/)],
    [3, dlg.locator('label').filter({ hasText: 'Also move the carrier to Archived' })],
  ] });
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(400);
});
await step('04', async () => {
  await row('SAWGRASS EXPRESS LLC').getByRole('button', { name: 'Log call' }).click(); await wait(600);
  await out('Interested').click();
  await dlg.getByLabel('Notes').fill('Two trucks, wants Georgia to Florida lanes. Send the agreement.');
  await wait(300);
  await s.snap('04-interested', { clip: dlg, pad: 30, marks: [
    [1, out('Interested')],
    [2, hint(/Moves the carrier to Opportunities/)],
    [3, dlg.locator('label').filter({ hasText: 'Schedule an automatic follow-up' })],
    [4, dlg.getByRole('button', { name: 'Save call' })],
  ] });
  await dlg.getByRole('button', { name: 'Save call' }).click(); await wait(1200);
  console.log('toast:', (await s.toast().innerText().catch(() => '')).replace(/\s+/g, ' ').trim());
  await s.snap('05-saved', { marks: [[1, s.toast()]] });
  await wait(5000);
});
await step('06', async () => {
  await size(1400, 1250);
  await s.go('/app/dialer'); await wait(800);
  await s.pick(page.getByRole('combobox', { name: 'Call list' }), /Sequence: New authority outreach/); await wait(1000);
  await main.getByRole('button', { name: 'Start', exact: true }).click(); await wait(1500);
  await page.keyboard.press('0'); await wait(400);
  const oc = s.cardOf('Outcome');
  await s.snap('06-dialer-keys', { clip: oc, pad: 24, marks: [
    [1, oc.getByRole('button', { name: /No answer/ }).locator('xpath=..')],
    [2, oc.getByText(/Turns on do-not-call/)],
    [3, oc.getByRole('button', { name: /Save and next|Save call/ })],
  ] });
});
await s.close();
