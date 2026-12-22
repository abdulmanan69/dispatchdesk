// How to detect replies and bounces. Nothing is saved or tested: the script opens the dialogs and takes pictures.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, content, fit, blur, section, dialog, tall } = s;
const box = (addr) => section(page.getByText(addr, { exact: true }));

await s.go('/app/email?tab=mailboxes');
await page.getByText('maya@northline-dispatch.test', { exact: true }).first().waitFor();
await tall(1250);
await page.getByRole('button', { name: 'Connect mailbox' }).click();
const dlg = dialog();
await dlg.getByRole('button', { name: /Gmail \(app password\)/ }).click();
await dlg.getByRole('heading', { name: 'Connect Gmail (app password)' }).waitFor();
await dlg.getByPlaceholder('you@company.com').fill('maya@northline-dispatch.test');
await dlg.getByRole('switch').click();
await page.waitForTimeout(300); await blur();
const imapBox = dlg.getByText('Detect replies and bounces').locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]');
await s.snap('01-turn-on-when-connecting', { clip: dlg, marks: [
  [1, dlg.getByRole('switch').locator('xpath=ancestor::label[1]')],
  [2, imapBox.getByPlaceholder('imap.example.com')],
  [3, imapBox.getByRole('combobox')],
] });
await page.keyboard.press('Escape');
await dlg.waitFor({ state: 'detached' });

await fit();
const z = box('loads@northline-dispatch.test');
const m = box('maya@northline-dispatch.test');
const cb = await s.box(content);
const zb = await s.box(z);
await s.snap('02-mailbox-cards', { clip: { x: cb.x, y: zb.y - 8, w: cb.w, h: zb.h + 16 }, marks: [
  [1, z.getByRole('button', { name: 'Set up' }).locator('xpath=..')],
  [2, m.getByRole('button', { name: 'Settings' }).locator('xpath=..')],
] });

await z.getByRole('button', { name: 'Set up' }).click();
const rb = dialog();
await rb.getByRole('heading', { name: 'Replies and bounces' }).waitFor();
await rb.getByRole('switch').click();
await page.waitForTimeout(300); await blur();
await s.snap('03-replies-and-bounces-settings', { clip: rb, marks: [
  [1, rb.getByRole('switch').locator('xpath=ancestor::label[1]')],
  [2, rb.getByPlaceholder('imap.example.com')],
  [3, rb.getByRole('combobox')],
  [4, rb.getByRole('button', { name: 'Test connection' })],
  [5, rb.getByRole('button', { name: 'Save' })],
] });
await page.keyboard.press('Escape');
await rb.waitFor({ state: 'detached' });

await m.getByRole('button', { name: 'Settings' }).click();
const st = dialog();
await st.getByText('Last checked').waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('04-detection-status', { clip: st, marks: [
  [1, st.locator('dl')],
] });
await page.keyboard.press('Escape');
await st.waitFor({ state: 'detached' });

await s.go('/app/email?tab=replies');
await page.locator('tbody tr').first().waitFor();
await fit();
await s.snap('05-replies-tab', { clip: content, marks: [
  [1, s.tab('Replies')],
  [2, page.locator('tbody tr').first().locator('td').nth(4)],
] });

await s.go('/app/email?tab=sent');
await page.locator('tbody tr').first().waitFor();
await page.locator('tbody tr').filter({ hasText: 'dale@highfreight.test' }).first().click();
const bv = dialog();
await bv.locator('pre').waitFor();
await page.waitForTimeout(300);
await s.snap('06-bounced-email', { clip: bv, marks: [
  [1, bv.getByText('Bounced', { exact: true }).first()],
  [2, bv.locator('dl dd').filter({ hasText: '550 5.1.1' })],
] });
await page.keyboard.press('Escape');
await bv.waitFor({ state: 'detached' });

await page.locator('tbody tr').filter({ hasText: 'Rate confirmation for Dallas' }).first().click();
const mv = dialog();
await mv.getByRole('button', { name: 'Mark replied' }).waitFor();
await page.waitForTimeout(300);
await s.snap('07-mark-replied', { clip: mv, marks: [
  [1, mv.getByRole('button', { name: 'Mark replied' })],
] });
await page.keyboard.press('Escape');

await s.go('/app/email?tab=mailboxes');
const g = box('maya.brooks@northline-mail.test');
await g.waitFor();
await fit();
await g.getByRole('button', { name: 'Why' }).click();
const why = dialog();
await why.getByText(/Google sign-in connections can only send mail/).waitFor();
await page.waitForTimeout(300);
await s.snap('08-google-one-click-cannot-detect', { clip: why, marks: [
  [1, why.getByText(/Google sign-in connections can only send mail/)],
] });
await s.close();
