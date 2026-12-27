import { start } from './_salesA.mjs';
const s = await start();
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
const NAMES = ['SAWGRASS EXPRESS LLC', 'LONE OAK FREIGHT LLC', 'DELTA PINE HAULERS LLC'];
const tab = (n) => main.getByRole('tab', { name: n }).or(main.getByRole('button', { name: n }));

await size(1280, 780);
await s.go('/app/carriers');
await wait(800);
await s.pick(main.getByRole('combobox', { name: 'Stage' }).first(), 'All Leads');
await wait(1200);
const boxes = [];
for (const n of NAMES) { const cb = page.locator('tbody tr').filter({ hasText: n }).getByRole('checkbox'); await cb.scrollIntoViewIfNeeded(); await cb.click(); boxes.push(cb); }
const bulk = page.getByRole('region', { name: 'Bulk actions' });
await s.pick(bulk.getByRole('combobox', { name: 'Bulk action' }), 'Enroll in sequence');
await wait(300);
await page.evaluate(() => window.scrollTo(0, 0));
await step('01', () => s.snap('01-carrier-list', { clip: main, marks: [
  [1, main.getByRole('combobox', { name: 'Stage' }).first()],
  [2, boxes],
  [3, bulk.getByRole('combobox', { name: 'Bulk action' })],
  [4, bulk.getByRole('button', { name: 'Apply' })],
] }));
await size(1120, 860);
await step('02', async () => {
  await bulk.getByRole('button', { name: 'Apply' }).click(); await wait(700);
  await s.pick(dlg.getByLabel('Sequence'), /New authority outreach/); await wait(300);
  await s.snap('02-choose-sequence', { clip: dlg, pad: 30, marks: [
    [1, dlg.getByLabel('Sequence')],
    [2, dlg.getByRole('button', { name: 'Enroll', exact: true })],
  ] });
  await dlg.getByRole('button', { name: 'Enroll', exact: true }).click(); await wait(1200);
  console.log('toast:', (await s.toast().innerText().catch(() => '')).replace(/\s+/g, ' ').trim());
  await s.snap('03-enrolled', { clip: s.toast(), pad: 40, marks: [
    [1, s.toast()],
    [2, s.toast().getByRole('button', { name: 'Start dialer' }).or(s.toast().getByRole('link', { name: 'Start dialer' }))],
  ] });
  await wait(5500);
});
await step('04', async () => {
  await size(1120, 1180);
  await s.go('/app/carriers'); await wait(600);
  await page.locator('tbody tr').filter({ hasText: 'HIGH PLAINS ROUTE CO' }).getByText('HIGH PLAINS ROUTE CO').click(); await wait(1500);
  console.log('url', page.url().replace(/^https?:\/\/[^/]+/, ''));
  const more = main.getByRole('button', { name: 'More' });
  await more.click(); await wait(400);
  const item = page.getByRole('menuitem', { name: 'Enroll in sequence' }).or(page.getByRole('button', { name: 'Enroll in sequence' }));
  await s.snap('04-carrier-page', { clip: main, marks: [[1, more], [2, item]] });
  await page.keyboard.press('Escape'); await wait(300);
});
await step('05', async () => {
  await tab(/^Sequences/).first().click(); await wait(700);
  await s.snap('05-sequences-tab', { clip: main, marks: [
    [1, tab(/^Sequences/).first()],
    [2, main.getByRole('button', { name: /^Enroll/ }).first()],
  ] });
});
await step('06', async () => {
  await size(1120, 860);
  // The Running tab has real Skip buttons: open the All sequences tab and do not let go() click Skip.
await s.go('/app/sequences?tab=all', { quiet: false }); await wait(600);
  await main.getByText('Reefer carriers: AI follow-up').first().click(); await wait(1200);
  await tab(/^Enrollments/).first().click(); await wait(800);
  const open = main.getByRole('button', { name: 'Enroll carriers' });
  await open.click(); await wait(500);
  const find = dlg.getByLabel('Find a carrier');
  for (const q of ['riverbend', 'delta pine']) {
    await find.fill(q); await wait(1200);
    await page.getByRole('option').first().click().catch(async () => { await dlg.getByText(new RegExp(q, 'i')).first().click(); });
    await wait(400);
  }
  await s.snap('06-from-the-sequence', { marks: [
    [1, tab(/^Enrollments/).first()],
    [2, open],
    [3, find],
    [4, dlg.getByRole('list', { name: 'Carriers to enroll' })],
    [5, dlg.getByRole('button', { name: /^Enroll \d/ })],
  ] });
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(300);
});
await step('07', async () => {
  await size(1120, 1400);
  await s.go('/app/lead-generator'); await wait(1000);
  let f = page.getByLabel('Enroll in sequence');
  if (!(await f.count())) { await main.getByRole('button', { name: /New generator|New lead generator|Create/ }).first().click(); await wait(800); }
  f = page.getByLabel('Enroll in sequence').first();
  await f.scrollIntoViewIfNeeded();
  await s.pick(f, /New authority outreach/); await wait(300);
  const holder = (await dlg.count()) ? dlg : main;
  await s.snap('07-lead-generator', { clip: await s.leftOf([holder.getByLabel('Leads per run'), holder.getByLabel('Add to prospect list'), f], 0), pad: 18, marks: [[1, f]] });
});
await s.close();
