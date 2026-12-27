// Help article "How to use Sequences" (defined in server/src/content/helpArticles.js).
//   node tools/help-shots/articles/how-to-use-sequences.mjs <port> <raw out dir> <copy.db>
// Nothing is sent and nobody is called: Dial, Start, Enroll and the mailbox sign-in tiles are only marked or
// opened, never used to place a call or to connect a real mailbox.
import { start, MAILBOX } from './_salesA.mjs';
const s = await start({ fixtures: MAILBOX, dock: true });
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); process.exitCode = 1; } };
const tab = (n) => main.getByRole('tab', { name: n }).or(main.getByRole('button', { name: n }));
const hideDock = () => page.addStyleTag({ content: 'div.fixed:has(> [data-tour=dock]){display:none!important}' });
// The Running tab and the call panel have real Skip buttons, so go() must not click "Skip" (quiet: false).
const go = (url) => s.go(url, { quiet: false });
const SEQ = 'New authority outreach';

// 01. All sequences
await size(1280, 500);
await go('/app/sequences?tab=all');
await hideDock();
const cardEl = main.locator('div.rounded-xl').filter({ hasText: SEQ }).first();
await step('01', () => s.snap('01-sequences-page', { clip: main, marks: [
  [null, tab(/^All sequences/).first()],
  [1, main.getByRole('link', { name: 'New sequence' }).or(main.getByRole('button', { name: 'New sequence' }))],
  [2, cardEl.getByRole('link', { name: 'Start' }).or(cardEl.getByRole('button', { name: 'Start' }))],
] }));

// 11 and 12. The Running tab, the Dial order list and the call panel.
await step('11', async () => {
  await size(1440, 900);
  await go('/app/sequences');
  const combo = main.getByRole('combobox', { name: 'Sequence' });
  if (!/New authority/.test(await combo.innerText())) { await s.pick(combo, new RegExp(SEQ)); await wait(1200); }
  const rowOf = (re) => main.locator('tbody tr').filter({ hasText: re }).first();
  const callRow = main.locator('tbody tr').filter({ has: page.getByRole('button', { name: 'Log', exact: true }) }).first();
  const doneRow = main.locator('tbody tr').filter({ has: page.getByRole('button', { name: 'Done', exact: true }) }).first();
  const openRow = main.locator('tbody tr').filter({ has: page.getByRole('link', { name: 'Open', exact: true }).or(page.getByRole('button', { name: 'Open', exact: true })) }).first();
  console.log('rows:', (await main.locator('tbody tr').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').slice(0, 90)).join(' || '));
  await s.snap('11-running', { marks: [
    [1, tab(/^Running/).first()],
    [2, combo],
    [3, [callRow.getByRole('button', { name: 'Log', exact: true }), callRow.getByRole('button', { name: /Dial/ })]],
    [4, callRow.getByRole('button', { name: 'Skip', exact: true })],
    [5, doneRow.getByRole('button', { name: 'Done', exact: true })],
    [6, openRow.getByRole('link', { name: 'Open', exact: true }).or(openRow.getByRole('button', { name: 'Open', exact: true }))],
    [7, main.getByRole('link', { name: /Start due today/ }).or(main.getByRole('button', { name: /Start due today/ }))],
    [8, page.locator('[data-tour="dial-order"]')],
    [9, page.locator('[data-tour="dock"]').getByRole('button').first()],
  ] });
  // Open the call panel with the call button in the corner (no call starts).
  await page.locator('[data-tour="dock"]').getByRole('button').first().click(); await wait(600);
  const panel = page.locator('section[aria-label="Call panel"]');
  await panel.getByRole('button', { name: 'Voicemail', exact: true }).click();
  await panel.getByLabel('Note').fill('Left a voicemail about Tennessee lanes.');
  await wait(300);
  await page.evaluate(() => document.activeElement?.blur());
  const b = await s.box(panel);
  await s.snap('12-call-panel', { clip: { x: b.x - 250, y: b.y - 20, w: b.w + 260, h: b.h + 70 }, pad: 0, marks: [
    [1, panel.locator('header')],
    [2, panel.getByRole('button', { name: 'Talk track' })],
    [3, panel.getByText('Disposition', { exact: true }).first().locator('xpath=..')],
    [4, panel.getByLabel('Note')],
    [5, panel.getByRole('button', { name: 'Dial', exact: true })],
    [6, panel.getByRole('button', { name: 'Log', exact: true })],
    [7, panel.getByRole('button', { name: 'Skip step' })],
  ] });
  await page.evaluate(() => { try { localStorage.setItem('dd:call-panel', 'closed'); } catch { /* ignore */ } });
});

// 02, 03. The editor
await size(1120, 1700);
await go('/app/sequences?tab=all');
await hideDock();
await main.getByRole('link', { name: SEQ }).click(); await wait(1200);
await hideDock();
const settings = s.cardOf('Settings');
await step('02', () => s.snap('02-settings', { clip: settings, pad: 20, marks: [
  [1, settings.getByLabel('Name')],
  [2, settings.locator('label').filter({ hasText: 'Respect business hours' })],
  [3, [settings.getByLabel('Window start (local hour)'), settings.getByLabel('Window end (local hour)')]],
  [4, settings.locator('label').filter({ hasText: 'Skip weekends' })],
  [5, settings.getByLabel('Max emails per day')],
] }));
const stepsCard = s.cardOf('Steps');
const li = stepsCard.locator('li.rounded-md');
await step('03', async () => {
  const b = await s.box(stepsCard); const b2 = await s.box(li.nth(1));
  await s.snap('03-steps', { clip: { x: b.x, y: b.y, w: b.w, h: b2.y + b2.h - b.y + 8 }, pad: 20, marks: [
    [1, [li.nth(0).getByLabel('Day'), li.nth(0).getByLabel('Type')]],
    [2, li.nth(1).getByLabel('Written by')],
    [3, [li.nth(1).getByLabel('Subject'), li.nth(1).getByLabel('Body')]],
    [4, stepsCard.getByRole('button', { name: 'Add step' })],
  ] });
});

// 10. Enrollments
await step('10', async () => {
  await size(1120, 680);
  await tab(/^Enrollments/).first().click(); await wait(900);
  const r = main.locator('ul.divide-y > li').first();
  await s.snap('10-enrollments', { clip: main, marks: [
    [1, tab(/^Enrollments/).first()],
    [2, main.getByRole('button', { name: 'Enroll carriers' })],
    [3, [r.getByRole('button', { name: 'Step done' }), r.getByRole('button', { name: 'Stop' })]],
    [4, main.getByRole('link', { name: 'Start', exact: true }).or(main.getByRole('button', { name: 'Start', exact: true }))],
  ] });
});

// 04, 05. Connect a mailbox (the dialogs only: nothing is connected)
await step('04', async () => {
  await size(1120, 1000);
  await go('/app/email?tab=mailboxes'); await hideDock();
  await main.getByRole('button', { name: 'Connect mailbox' }).first().click();
  await dlg.getByText('Connect with an app password or SMTP').waitFor(); await wait(300);
  await page.evaluate(() => document.activeElement?.blur());
  await s.snap('04-connect-mailbox', { clip: dlg, pad: 24, marks: [
    [1, dlg.getByText('Sign in with your provider').locator('xpath=..')],
    [2, dlg.getByText('Connect with an app password or SMTP').locator('xpath=..')],
  ] });
  await dlg.getByRole('button', { name: /Gmail \(app password\)/ }).click();
  await dlg.getByRole('heading', { name: 'Connect Gmail (app password)' }).waitFor();
  await size(1120, 1250);
  const sw = dlg.getByRole('switch', { name: 'Detect replies and bounces' });
  if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click();
  await wait(400); await page.evaluate(() => document.activeElement?.blur());
  await s.snap('05-detect-replies', { clip: dlg, pad: 24, marks: [
    [1, dlg.getByText('Detect replies and bounces').locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]')],
  ] });
  await page.keyboard.press('Escape'); await wait(500);
});

// 06, 07. Enroll from the carrier list (the Enroll button is marked, not clicked)
await step('06', async () => {
  await size(1280, 740);
  await go('/app/carriers'); await hideDock(); await wait(600);
  await s.pick(main.getByRole('combobox', { name: 'Stage' }).first(), 'All Leads'); await wait(1200);
  const boxes = [];
  for (const n of ['SAWGRASS EXPRESS LLC', 'LONE OAK FREIGHT LLC', 'DELTA PINE HAULERS LLC']) { const cb = page.locator('tbody tr').filter({ hasText: n }).getByRole('checkbox'); await cb.scrollIntoViewIfNeeded(); await cb.click(); boxes.push(cb); }
  const bulk = page.getByRole('region', { name: 'Bulk actions' });
  await s.pick(bulk.getByRole('combobox', { name: 'Bulk action' }), 'Enroll in sequence'); await wait(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await s.snap('06-enroll-from-carrier-list', { clip: main, marks: [
    [1, boxes],
    [2, bulk.getByRole('combobox', { name: 'Bulk action' })],
    [3, bulk.getByRole('button', { name: 'Apply' })],
  ] });
  await bulk.getByRole('button', { name: 'Apply' }).click(); await wait(700);
  await s.pick(dlg.getByLabel('Sequence'), new RegExp(SEQ)); await wait(300);
  await s.snap('07-choose-sequence', { clip: dlg, pad: 30, marks: [
    [1, dlg.getByLabel('Sequence')],
    [2, dlg.getByRole('button', { name: 'Enroll', exact: true })],
  ] });
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(300);
});

// 08. Power dialer start screen with the sequence chosen
await step('08', async () => {
  await size(1280, 900);
  await s.go('/app/dialer'); await hideDock(); await wait(800);
  const combo = page.getByRole('combobox', { name: 'Call list' });
  await s.pick(combo, new RegExp('Sequence: ' + SEQ)); await wait(1200);
  await s.snap('08-power-dialer', { clip: main, marks: [
    [1, combo],
    [2, main.getByRole('button', { name: 'Start', exact: true })],
  ] });
});

// 09. Prospecting, Today's calls
await step('09', async () => {
  await size(1280, 900);
  await s.go('/app/prospecting'); await hideDock(); await wait(600);
  const row = (name) => main.locator('li').filter({ hasText: name }).first();
  await s.snap('09-todays-calls', { clip: main, marks: [
    [1, tab("Today's calls").first()],
    [2, row('PECAN HOLLOW TRANSPORT').getByRole('button', { name: 'Log call' })],
    [3, main.getByRole('link', { name: 'Start dialer' }).or(main.getByRole('button', { name: 'Start dialer' }))],
  ] });
});
await s.close();
