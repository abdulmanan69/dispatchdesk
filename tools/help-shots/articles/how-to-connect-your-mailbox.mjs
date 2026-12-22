// How to connect your mailbox. No real provider is contacted: the script opens the dialogs, types a fictional
// address, leaves the password empty and never clicks Test connection, Connect mailbox, Send test or a sign-in tile.
import { start } from './_outreach-lib.mjs';
const s = await start();
const { page, content, fit, blur, section, dialog, tall } = s;
const box = (addr) => section(page.getByText(addr, { exact: true }));

await s.go('/app/email?tab=mailboxes');
await page.getByText('maya@northline-dispatch.test', { exact: true }).first().waitFor();
await fit();
const cb = await s.box(content);
await s.snap('01-mailboxes-tab', { clip: { ...cb, h: 720 }, marks: [
  [1, s.tab('Mailboxes')],
  [2, page.getByRole('button', { name: 'Connect mailbox' })],
  [3, page.getByRole('button', { name: /Continue with Google/ })],
  [4, page.getByRole('button', { name: /Continue with Microsoft/ })],
  [5, page.getByRole('button', { name: /Other provider/ })],
] });

await tall(1000);
await page.getByRole('button', { name: 'Connect mailbox' }).click();
const dlg = dialog();
await dlg.getByText('Connect with an app password or SMTP').waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('02-connect-a-mailbox', { clip: dlg, marks: [
  [1, dlg.getByText('Sign in with your provider').locator('xpath=..')],
  [2, dlg.getByText('Connect with an app password or SMTP').locator('xpath=..')],
] });

await dlg.getByRole('button', { name: /Gmail \(app password\)/ }).click();
await dlg.getByRole('heading', { name: 'Connect Gmail (app password)' }).waitFor();
await tall(1250);
await dlg.getByPlaceholder('you@company.com').fill('maya@northline-dispatch.test');
await dlg.getByPlaceholder('Defaults to your name').fill('Maya Brooks');
await blur(); await page.waitForTimeout(300);
await s.snap('03-app-password-form', { clip: dlg, marks: [
  [1, dlg.locator('ol')],
  [2, dlg.getByRole('link', { name: /Official instructions/ })],
  [3, dlg.getByPlaceholder('you@company.com')],
  [4, dlg.locator('input[type="password"]')],
  [5, [dlg.getByPlaceholder('Defaults to your name'), dlg.getByText('Label', { exact: true }).locator('xpath=ancestor::div[1]')]],
  [6, dlg.getByRole('button', { name: 'All providers' })],
] });

await dlg.getByRole('button', { name: 'Server and sending settings' }).click();
await page.waitForTimeout(300); await blur();
await s.snap('04-server-and-sending-settings', { clip: dlg, marks: [
  [1, dlg.getByRole('button', { name: 'Server and sending settings' }).locator('xpath=..')],
  [2, dlg.getByText('Detect replies and bounces').locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]')],
  [3, dlg.getByRole('button', { name: 'Test connection' })],
  [4, dlg.getByRole('button', { name: 'Connect mailbox' })],
] });
await page.keyboard.press('Escape');
await dlg.waitFor({ state: 'detached' });

await fit();
const card = box('maya@northline-dispatch.test');
await s.snap('05-mailbox-card', { clip: card, pad: 24, marks: [
  [1, card.getByText('Connected', { exact: true })],
  [2, card.locator('dl')],
  [3, card.getByRole('button', { name: 'Settings' }).locator('xpath=..')],
  [4, card.getByRole('switch').locator('xpath=ancestor::label[1]')],
  [5, card.getByRole('button', { name: 'Send test' })],
  [6, card.getByRole('button', { name: 'Limits' })],
  [7, card.getByRole('button', { name: 'Disconnect' })],
] });

await card.getByRole('button', { name: 'Limits' }).click();
const lim = dialog();
await lim.getByText('Cooldown between sends (seconds)').waitFor();
await page.waitForTimeout(300); await blur();
await s.snap('06-sending-limits', { clip: lim, marks: [
  [1, lim.getByText('Label', { exact: true }).locator('xpath=ancestor::div[1]')],
  [2, lim.getByText('Daily limit', { exact: true }).locator('xpath=ancestor::div[1]')],
  [3, lim.getByText('Cooldown between sends (seconds)').locator('xpath=ancestor::div[1]')],
  [4, lim.getByRole('button', { name: 'Save' })],
] });
await page.keyboard.press('Escape');
await lim.waitFor({ state: 'detached' });

const g = box('maya.brooks@northline-mail.test');
await s.snap('07-google-one-click-mailbox', { clip: g, pad: 24, marks: [
  [1, g.getByText(/^One-to-one email only/)],
  [2, g.getByRole('button', { name: 'Why' }).locator('xpath=..')],
] });
await s.close();
