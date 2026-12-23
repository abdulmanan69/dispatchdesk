import { start } from './_salesA.mjs';
const s = await start({ scripts: false });
const { page, main, size, wait } = s;
const dlg = page.getByRole('dialog');
const step = async (name, fn) => { try { await fn(); } catch (e) { console.log('FAILED', name, String(e.message).split('\n')[0]); } };
const tab = (n) => main.getByRole('tab', { name: n }).or(main.getByRole('button', { name: n, exact: true }));
const nav = main.getByRole('navigation', { name: 'Scripts' });

await size(1120, 900);
await s.go('/app/call-scripts');
await wait(800);
await step('01', () => s.snap('01-empty', { clip: main, marks: [
  [1, main.getByRole('button', { name: 'Add starter scripts' }).first()],
  [2, main.getByRole('button', { name: 'New script' })],
] }));
await main.getByRole('button', { name: 'Add starter scripts' }).first().click();
await wait(1500);
console.log('toast:', (await s.toast().innerText().catch(() => '')).trim().slice(-80));
await wait(5000);
await size(1120, 1300);
await nav.getByText('Cold call: owner-operator intro').click();
await wait(600);
await step('02', () => s.snap('02-library', { clip: main, marks: [
  [1, nav],
  [2, nav.getByText('Cold call: owner-operator intro')],
  [3, [tab('Edit'), tab('Preview')]],
] }));
await step('03', () => s.snap('03-edit', { clip: main, marks: [
  [1, main.getByLabel('Name')],
  [2, main.getByLabel('Category')],
  [3, main.getByRole('button', { name: '{{company}}' }).locator('xpath=..')],
  [4, main.locator('textarea[aria-label="Script"]')],
  [5, main.getByRole('button', { name: 'Save script' })],
] }));
await step('04', async () => {
  await tab('Preview').click(); await wait(600);
  await s.snap('04-preview', { clip: main, marks: [
    [1, tab('Preview')],
    [2, main.getByText(/Ferrowyn Transport LLC/).first()],
  ] });
  await tab('Edit').click(); await wait(400);
});
await step('05', async () => {
  await main.getByRole('button', { name: 'New script' }).click(); await wait(500);
  await main.getByLabel('Name').fill('Reefer lane check-in');
  await s.pick(main.getByLabel('Category'), /Follow/).catch((e) => console.log('category pick', e.message.split('\n')[0]));
  const ta = main.locator('textarea[aria-label="Script"]');
  await ta.fill('## Opening\nHi , this is {{my_first_name}} from Northline Dispatch.\n\n## Ask\n- Which reefer lanes do you run most weeks?\n- Is the truck in {{city}} this week?\n\n## Close\nI will text you my number: {{my_phone}}.');
  await ta.evaluate((el) => el.setSelectionRange(14, 14));
  await main.getByRole('button', { name: '{{first_name}}' }).click();
  await wait(400);
  await s.snap('05-new-script', { clip: main, marks: [
    [1, main.getByRole('button', { name: 'New script' })],
    [2, main.getByRole('button', { name: '{{first_name}}' })],
    [3, ta],
    [4, main.getByText('Unsaved changes')],
    [5, main.getByRole('button', { name: 'Save script' })],
  ] });
  await main.getByRole('button', { name: 'Save script' }).click(); await wait(5500);
});
await step('06', async () => {
  await size(1120, 900);
  await main.getByRole('button', { name: 'Delete' }).click(); await wait(600);
  await s.snap('06-duplicate-delete', { marks: [
    [1, main.getByRole('button', { name: 'Duplicate' })],
    [2, main.getByRole('button', { name: 'Delete' })],
    [3, dlg.getByRole('button', { name: /Delete/ })],
  ] });
  console.log('confirm:', (await dlg.innerText()).replace(/\n/g, ' | '));
  await dlg.getByRole('button', { name: 'Cancel' }).click(); await wait(400);
});
await step('07', async () => {
  await size(1120, 1250);
  await s.go('/app/dialer'); await wait(800);
  await s.pick(page.getByRole('combobox', { name: 'Call list' }), /Sequence: New authority outreach/); await wait(1000);
  await main.getByRole('button', { name: 'Start', exact: true }).click(); await wait(1500);
  const pickS = main.getByRole('combobox', { name: 'Choose script' });
  await s.pick(pickS, 'Cold call: owner-operator intro'); await wait(600);
  const c = s.cardOf('Script');
  await s.snap('07-in-dialer', { clip: c, pad: 24, marks: [
    [1, pickS],
    [2, c.getByText(/PECAN HOLLOW|Darnell/).first()],
  ] });
});
await s.close();
