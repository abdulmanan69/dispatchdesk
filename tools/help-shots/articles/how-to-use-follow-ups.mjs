import { start } from './_salesA.mjs';
const s = await start();
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
const tab = (n) => main.getByRole('tab', { name: n }).or(main.getByRole('button', { name: n }));
const row = (name) => main.locator('li').filter({ hasText: name }).first();
const layout = main.getByRole('radiogroup', { name: 'Layout' });

await size(1400, 1000);
await s.go('/app/follow-ups');
await wait(900);
await step('01', () => s.snap('01-page', { clip: main, marks: [
  [1, [tab(/^Overdue/).first(), tab(/^Done/).first()]],
  [2, layout],
  [3, [main.getByLabel('Search follow-ups'), main.getByRole('combobox', { name: 'Priority' })]],
  [4, main.locator('li').first()],
  [5, main.getByRole('button', { name: 'New follow-up' }).first()],
] }));

await step('02', async () => {
  const r = row('RED RIVER TRANSPORT LLC');
  await s.snap('02-row', { clip: r, pad: 30, marks: [
    [1, r.getByRole('checkbox')],
    [2, await s.leftOf(r.getByText('RED RIVER TRANSPORT LLC'), 6)],
    [3, r.getByText(/Weekly check-in/).first()],
    [4, r.getByRole('button', { name: 'Call', exact: true }).or(r.getByRole('link', { name: 'Call', exact: true }))],
    [5, [r.getByRole('button', { name: 'Email with a template' }), r.getByRole('button', { name: /^Text/ })]],
    [6, r.getByRole('button', { name: 'Done', exact: true })],
    [7, r.getByRole('button', { name: 'Snooze' })],
    [8, r.getByRole('button', { name: 'More actions' })],
  ] });
});

await step('03', async () => {
  await size(1400, 1200);
  await page.keyboard.press('n'); await wait(600);
  const card = s.cardOf('New follow-up');
  const pick = card.getByLabel('Carrier');
  await pick.fill('gulf'); await wait(1200);
  await page.getByRole('option').first().click().catch(async () => { await card.getByText(/GULF BREEZE/).first().click(); });
  await wait(400);
  await card.getByRole('radio', { name: 'Call' }).click().catch(() => {});
  await card.getByRole('button', { name: 'Tomorrow 9:00' }).click(); await wait(300);
  await s.pick(card.getByLabel('Remind me'), '15 min before').catch((e) => console.log('remind', e.message.split('\n')[0]));
  await card.getByRole('radio', { name: 'High' }).click().catch(() => {});
  await card.getByLabel('Title').fill('Call back about the reefer lanes');
  await card.getByLabel('Note').fill('Andre asked for a call after his Mobile delivery.');
  await wait(300);
  await s.snap('03-new-follow-up', { clip: card, pad: 24, marks: [
    [1, pick.or(card.getByText('GULF BREEZE TRANSPORT LLC')).first()],
    [2, card.getByRole('radiogroup', { name: 'Type' })],
    [3, card.getByRole('button', { name: 'In 1 hour' }).locator('xpath=..')],
    [4, [card.getByLabel('Repeat'), card.getByLabel('Remind me')]],
    [5, card.getByRole('radiogroup', { name: 'Priority' })],
    [6, [card.getByLabel('Title'), card.getByLabel('Note')]],
    [7, card.getByRole('button', { name: 'Schedule follow-up' })],
  ] });
  await card.getByRole('button', { name: 'Schedule follow-up' }).click(); await wait(5500);
  if (await main.getByRole('button', { name: 'Hide' }).count()) { await main.getByRole('button', { name: 'Hide' }).click(); await wait(300); }
  await size(1400, 1000);
});

await step('04', async () => {
  const r = row('IRON MESA LOGISTICS LLC');
  await r.getByRole('button', { name: 'Done', exact: true }).click(); await wait(600);
  await dlg.getByRole('button', { name: 'Sent info' }).or(dlg.getByText('Sent info')).first().click();
  await dlg.getByLabel('Note').fill('New W-9 saved in their documents.');
  await wait(300);
  await s.snap('04-complete', { clip: dlg, pad: 30, marks: [
    [1, dlg.getByText('Reached, interested').locator('xpath=..')],
    [2, dlg.getByLabel('Note')],
    [3, dlg.getByRole('button', { name: 'Mark done' })],
  ] });
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(400);
});

await step('05', async () => {
  const r = row('LONE OAK FREIGHT LLC');
  await r.getByRole('button', { name: 'Snooze' }).click(); await wait(500);
  const menu = page.locator('div.w-48').filter({ hasText: 'Next Monday 9:00' }).last();
  await s.snap('05-snooze', { clip: await s.leftOf([r, menu], 0), pad: 30, marks: [
    [1, r.getByRole('button', { name: 'Snooze' })],
    [2, menu],
  ] });
  await page.keyboard.press('Escape'); await wait(300);
  await page.mouse.click(5, 5); await wait(300);
});

await step('06', async () => {
  const r = row('LONE OAK FREIGHT LLC');
  await r.getByRole('button', { name: 'More actions' }).click(); await wait(500);
  const menu = page.locator('div.w-44').filter({ hasText: 'Reschedule' }).last();
  const resch = menu.getByText('Reschedule', { exact: true });
  await s.snap('06-more', { clip: await s.leftOf([r, menu], 0), pad: 30, marks: [
    [1, r.getByRole('button', { name: 'More actions' })],
    [2, menu],
  ] });
  await resch.click(); await wait(600);
  await dlg.getByRole('button', { name: 'Tomorrow 9:00' }).click(); await wait(300);
  await s.snap('07-reschedule', { clip: dlg, pad: 30, marks: [
    [1, dlg.getByRole('button', { name: 'In 1 hour' }).locator('xpath=..')],
    [2, dlg.getByLabel('Date and time').first().locator('xpath=ancestor::div[1]')],
    [3, dlg.getByRole('button', { name: 'Save' })],
  ] });
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(400);
});

await step('08', async () => {
  for (const n of ['RIVERBEND REEFER LLC', 'IRON MESA LOGISTICS LLC']) await row(n).getByRole('checkbox').click();
  await wait(400);
  const bar = main.getByText('2 selected').locator('xpath=..');
  await s.snap('08-bulk', { clip: main, marks: [
    [1, [row('RIVERBEND REEFER LLC').getByRole('checkbox'), row('IRON MESA LOGISTICS LLC').getByRole('checkbox')]],
    [2, bar],
    [3, main.getByRole('checkbox', { name: 'Select all' })],
  ] });
  await main.getByRole('button', { name: 'Clear selection' }).click(); await wait(300);
});

await step('09', async () => {
  await tab(/^Overdue/).first().click(); await wait(800);
  const r = main.locator('li').first();
  await s.snap('09-overdue', { clip: main, marks: [
    [1, tab(/^Overdue/).first()],
    [2, r],
  ] });
});

await step('10', async () => {
  await tab(/^Today/).first().click(); await wait(500);
  await layout.getByRole('radio', { name: 'Week' }).click(); await wait(900);
  await s.snap('10-week', { clip: main, marks: [
    [1, layout],
    [2, [main.getByRole('button', { name: 'Previous week' }), main.getByRole('button', { name: 'This week' })]],
  ] });
  await layout.getByRole('radio', { name: 'List' }).click(); await wait(500);
});

await step('11', async () => {
  await tab(/^Done/).first().click(); await wait(800);
  await s.snap('11-done', { clip: main, marks: [
    [1, tab(/^Done/).first()],
    [2, main.locator('li').first()],
  ] });
});
await s.close();
