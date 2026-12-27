import { start, MAILBOX } from './_salesA.mjs';
const s = await start({ fixtures: MAILBOX });
const { page, main, size, wait, cardOf } = s;
const dlg = page.getByRole('dialog');
const combo = page.getByRole('combobox', { name: 'Call list' });
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
const title = () => main.locator('a[target="_blank"][href*="/app/carriers/"]').first().innerText().catch(() => '');
/** Moves through the session, without calling anyone, until the carrier `name` is on screen. */
const goTo = async (name) => {
  for (let i = 0; i < 12; i++) {
    if ((await title()).includes(name)) return true;
    const later = main.getByRole('button', { name: 'Leave on schedule' });
    if (await later.count()) await later.click(); else await page.keyboard.press('s');
    await wait(900);
  }
  console.log('NOT FOUND', name); return false;
};

await s.go('/app/dialer');
await wait(1000);
await step('01', () => s.snap('01-start', { clip: main, marks: [
  [1, combo],
  [2, main.locator('li').first()],
  [3, [main.getByText('Carriers', { exact: true }), main.getByText('Calls go through').locator('xpath=..')]],
  [4, [main.getByRole('button', { name: 'Google Voice' }), main.getByRole('button', { name: '8x8 Work' }), main.getByRole('button', { name: 'Dialpad app' }), main.getByRole('button', { name: /More/ })]],
  [5, main.getByRole('button', { name: 'Start', exact: true })],
  [6, main.getByText(/^Shortcuts:/)],
  [7, page.getByRole('button', { name: 'Calling setup' })],
] }));

await step('02', async () => {
  await combo.click(); await wait(400);
  await s.snap('02-who-to-work', { clip: main, marks: [[1, combo], [2, page.getByRole('listbox')]] });
  await page.keyboard.press('Escape'); await wait(300);
});

await step('03', async () => {
  await s.pick(combo, /Sequence: New authority outreach/); await wait(1200);
  const sw = main.getByRole('switch', { name: 'Include later steps' });
  await s.snap('03-sequence', { clip: cardOf('Who to work'), pad: 24, marks: [
    [1, combo],
    [2, main.getByText(/due today/).first()],
    [3, sw.locator('xpath=ancestor::label[1]').or(sw)],
  ] });
});

await step('04', async () => {
  await size(1120, 1500);
  await page.getByRole('button', { name: 'Calling setup' }).click(); await wait(900);
  const auto = dlg.getByText('Automation around each call');
  await s.snap('04-calling-setup', { clip: dlg, pad: 20, marks: [
    [1, s.card(dlg.getByText('How calls are placed'))],
    [2, dlg.getByRole('button', { name: /Show example link|Check Twilio/ })],
    [3, s.card(auto)],
    [4, dlg.getByRole('button', { name: 'Save calling settings' })],
  ] });
  await page.keyboard.press('Escape'); await wait(500);
  await size(1120, 860);
});

// Start a session on the sequence (calls, one text, one email).
await size(1400, 1250);
await main.getByRole('button', { name: 'Start', exact: true }).click();
await wait(1500);
await goTo('PECAN HOLLOW');
await wait(800);
const top = main.locator('a[target="_blank"][href*="/app/carriers/"]').first();
const carrierCard = s.card(top);
const callBtn = main.getByRole('button', { name: /^Call \(/ });
await step('05', () => s.snap('05-session', { clip: main, marks: [
  [1, [main.getByText(/^\d+ of \d+$/), main.getByRole('button', { name: 'End session' })]],
  [2, top],
  [3, [main.getByText(/^Step \d+ of \d+/).first(), main.getByRole('button', { name: 'Mark replied' })]],
  [4, callBtn],
  [5, cardOf('Outcome')],
  [6, cardOf('Script')],
  [7, cardOf('History')],
] }));

await step('06', async () => {
  await page.keyboard.press('c'); await wait(2500);
  if (await dlg.count()) { console.log('dialog after C:', (await dlg.innerText()).slice(0, 200)); }
  await s.snap('06-call', { clip: carrierCard, pad: 24, marks: [
    [1, callBtn],
    [2, main.locator('span[role="status"]').first()],
  ] });
});

await step('07', async () => {
  await page.keyboard.press('6'); await wait(400);
  await main.getByLabel('Notes').fill('Darnell is loading in Macon. Call after lunch about the Atlanta lane.');
  await wait(300);
  const oc = cardOf('Outcome');
  await s.snap('07-outcome', { clip: oc, pad: 24, marks: [
    [1, oc.getByRole('button', { name: /No answer/ }).locator('xpath=..')],
    [2, main.getByLabel('Notes')],
    [3, oc.getByText('Next follow-up').locator('xpath=..')],
    [4, oc.getByRole('button', { name: 'Skip' })],
    [5, oc.getByRole('button', { name: /Save and next|Save call/ })],
  ] });
  await page.keyboard.press('Control+Enter'); await wait(2000);
  console.log('after save, on:', await title());
});

await step('08', async () => {
  // A second call, then the dialer stays on the carrier because the next step is an email.
  console.log('now on:', await title());
  await page.keyboard.press('3'); await wait(300);
  await page.keyboard.press('Control+Enter'); await wait(2500);
  console.log('after second save, on:', await title());
  const c = s.card(main.getByText('Send email', { exact: true }));
  await s.snap('08-email-step', { clip: await s.leftOf([carrierCard, c], 0), pad: 24, marks: [
    [1, main.getByText(/^Step \d+ of \d+/).first()],
    [2, [c.getByLabel('To'), c.getByLabel('From')]],
    [3, [c.getByLabel('Subject'), c.getByLabel('Message')]],
    [4, c.getByRole('button', { name: 'Templates' })],
    [5, c.getByRole('button', { name: 'Leave on schedule' })],
    [6, c.getByRole('button', { name: /^Skip/ })],
    [7, c.getByRole('button', { name: 'Send', exact: true })],
  ] });
});

await step('11', async () => {
  await s.snap('11-script-history', { clip: await s.leftOf([cardOf('Script'), cardOf('History')], 0), pad: 24, marks: [
    [1, main.getByRole('combobox', { name: 'Choose script' })],
    [2, cardOf('Script').getByText('Opening').first()],
    [3, cardOf('History')],
  ] });
});

await step('09', async () => {
  await goTo('TRI-RIVER'); await wait(1200);
  const c = s.card(main.getByText('Text message', { exact: true }));
  await s.snap('09-text-step', { clip: c, pad: 24, marks: [
    [1, c.locator('textarea')],
    [2, c.getByRole('button', { name: /Copy and open Google Voice|Open messaging app/ })],
    [3, c.getByRole('button', { name: 'Copy', exact: true })],
    [4, c.getByRole('button', { name: /^Skip/ })],
    [5, c.getByRole('button', { name: 'Log as sent' })],
  ] });
});

await step('12', async () => {
  await main.getByRole('button', { name: 'End session' }).click(); await wait(1200);
  await s.snap('12-finished', { clip: main, marks: [
    [1, main.getByText('Calls logged').locator('xpath=../..')],
    [2, main.getByRole('button', { name: 'New session' })],
    [3, main.getByRole('link', { name: 'Review follow-ups' }).or(main.getByRole('button', { name: 'Review follow-ups' }))],
  ] });
});

await step('10', async () => {
  await main.getByRole('button', { name: 'New session' }).click(); await wait(1000);
  await s.pick(combo, /Sequence: Reefer carriers/); await wait(1200);
  await main.getByRole('button', { name: 'Start', exact: true }).click(); await wait(1500);
  await goTo('PRAIRIE WIND'); await wait(1000);
  const c = s.card(main.getByText('Task', { exact: true }));
  await s.snap('10-task-step', { clip: await s.leftOf([carrierCard, c], 0), pad: 24, marks: [
    [1, c.locator('p').first()],
    [2, c.getByRole('button', { name: /^Skip/ })],
    [3, c.getByRole('button', { name: 'Done' })],
  ] });
});
await s.close();
