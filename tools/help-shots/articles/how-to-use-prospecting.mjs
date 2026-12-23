import { start, MAILBOX } from './_salesA.mjs';
const s = await start({ fixtures: MAILBOX });
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const row = (name) => main.locator('li').filter({ hasText: name }).first();

await size(1120, 1000);
await s.go('/app/prospecting');
await s.snap('01-todays-calls', { clip: main, marks: [
  [1, page.getByRole('tab', { name: "Today's calls" }).or(page.getByRole('button', { name: "Today's calls" }))],
  [2, [main.getByText('Due today'), main.getByText('Calls logged today').locator('xpath=ancestor::*[contains(@class,"border")][1]')]],
  [3, page.getByRole('combobox', { name: 'Prospect list' })],
  [4, page.locator('label').filter({ hasText: 'Include hot leads' })],
  [5, page.getByRole('link', { name: 'Start dialer' }).or(page.getByRole('button', { name: 'Start dialer' }))],
] });

// The list without hot leads is short enough to show whole.
await page.locator('label').filter({ hasText: 'Include hot leads' }).click();
await wait(900);
await size(1120, 2300);
const list = main.locator('ul.divide-y').first();
const r1 = row('PECAN HOLLOW TRANSPORT');
await s.snap('02-list', { clip: s.card(list), marks: [
  [1, [r1.getByRole('link', { name: 'PECAN HOLLOW TRANSPORT' }), r1.getByText('Overdue')]],
  [2, r1.locator('p').first()],
  [3, r1.getByText(/local \(GA\)/).locator('xpath=..')],
  [4, r1.getByText('(706) 555-0122')],
  [5, r1.getByRole('button', { name: 'Log call' })],
  [6, row('TRI-RIVER CARRIERS LLC').getByRole('button', { name: 'Text', exact: true })],
  [7, row('STONE CREEK CARRIERS INC').getByRole('button', { name: 'Email', exact: true })],
  [8, row('STONE CREEK CARRIERS INC').getByRole('button', { name: /Mark done without/ })],
  [9, row('PRAIRIE WIND LOGISTICS LLC').getByRole('button', { name: 'Mark task done' })],
  [10, row('IRON MESA LOGISTICS LLC').getByRole('button', { name: 'Mark done' })],
] });
await size(1120, 1000);
await page.locator('label').filter({ hasText: 'Include hot leads' }).click();
await wait(900);
const hot = main.locator('li').filter({ hasText: /lead/ }).filter({ hasText: 'Not contacted' }).first();
await hot.scrollIntoViewIfNeeded();
await wait(300);
await s.snap('03-hot-lead', { clip: hot, pad: 24, marks: [
  [1, hot.getByText(/(Hot|High) lead/)],
  [2, hot.getByText(/Not contacted/)],
] });

// Log call
await page.evaluate(() => window.scrollTo(0, 0));
await main.evaluate((el) => el.scrollTo?.(0, 0)).catch(() => {});
await row('BLUEBONNET FREIGHTWAYS').getByRole('button', { name: 'Log call' }).click();
await wait(500);
await dlg.getByRole('button', { name: 'Call back', exact: true }).click();
await dlg.getByLabel('Notes').fill('Rosa is driving until 3. Send the fee in writing first.');
await wait(300);
await s.snap('04-log-call', { clip: dlg, pad: 30, marks: [
  [1, dlg.getByRole('group', { name: 'Outcome' }).or(dlg.locator('fieldset'))],
  [2, dlg.getByLabel('Notes')],
  [3, dlg.getByLabel('Duration (minutes)')],
  [4, dlg.getByLabel('Follow up at').first().locator('xpath=ancestor::div[contains(@class,"space-y")][1]')],
  [5, dlg.getByRole('button', { name: 'Save call' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await wait(400);

// Text
await row('TRI-RIVER CARRIERS LLC').getByRole('button', { name: 'Text', exact: true }).click();
await wait(900);
await s.snap('05-text', { clip: dlg, pad: 30, marks: [
  [1, dlg.getByLabel('Message')],
  [2, dlg.getByRole('button', { name: /template/i }).first()],
  [3, [dlg.getByRole('button', { name: 'Copy', exact: true }), dlg.getByRole('button', { name: 'Open Google Voice' })]],
  [4, dlg.locator('label').filter({ hasText: 'Mark this sequence step done' })],
  [5, dlg.getByRole('button', { name: 'Copy, open Google Voice and log' })],
  [6, dlg.getByRole('button', { name: 'Log only' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await wait(400);

// Email
await row('STONE CREEK CARRIERS INC').getByRole('button', { name: 'Email', exact: true }).click();
await wait(1200);
await size(1120, 1300);
await s.snap('06-email', { clip: dlg, pad: 30, marks: [
  [1, dlg.locator('label').filter({ hasText: 'Mark this follow-up done' })],
] });
await size(1120, 1000);
await page.keyboard.press('Escape');
await wait(500);
if (await dlg.count()) { await dlg.getByRole('button', { name: /Cancel|Close|Discard/ }).first().click().catch(() => {}); await wait(400); }

// Click to call: the log form opens with a timer.
await row('RED RIVER TRANSPORT LLC').getByText('(318) 555-0110').click();
await wait(1500);
await s.calm();
await s.snap('07-click-to-call', { clip: dlg, pad: 30, marks: [
  [1, dlg.getByText('Time since you clicked call').locator('xpath=..')],
  [2, dlg.locator('fieldset')],
  [3, dlg.locator('label').filter({ hasText: 'Use the timer as the call length' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await wait(5000);

// Filter by a prospect list
await s.pick(page.getByRole('combobox', { name: 'Prospect list' }), /Southeast new authorities/);
await wait(900);
await s.snap('08-list-filter', { clip: main, marks: [
  [1, page.getByRole('combobox', { name: 'Prospect list' })],
] });

// Prospect lists tab
await page.getByRole('tab', { name: 'Prospect lists' }).or(page.getByRole('button', { name: 'Prospect lists' })).click();
await wait(600);
await main.getByText('Southeast new authorities').first().click();
await wait(800);
const d = s.card(main.getByRole('link', { name: 'Add from carrier list' }).or(main.getByRole('button', { name: 'Add from carrier list' })));
const li = d.locator('li').first();
await s.snap('09-prospect-lists', { clip: main, marks: [
  [1, page.getByRole('tab', { name: 'Prospect lists' }).or(page.getByRole('button', { name: 'Prospect lists' }))],
  [2, main.getByRole('button', { name: 'New list' })],
  [3, main.locator('li').filter({ hasText: 'Southeast new authorities' }).first()],
  [4, main.getByRole('link', { name: 'Add from carrier list' }).or(main.getByRole('button', { name: 'Add from carrier list' }))],
  [5, li.getByRole('button', { name: 'Log call' })],
  [6, li.getByRole('button', { name: 'Remove from list' })],
] });
await s.close();
