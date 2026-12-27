// Help article "How to change your password and manage sessions".
//   node tools/help-shots/articles/how-to-secure-your-account.mjs <port> <raw dir>
// The password boxes hold made-up test values that are masked and never submitted. A second browser signs in first,
// so the list has another session. Fixtures: Google sign-in is shown as available (production has it, the local demo
// has no keys) and the local IP addresses are replaced by documentation addresses.
import { open } from '../lib.mjs';
import { card } from './account-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const fakeIp = (j) => { let n = 20; const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if ('ip' in v) v.ip = `203.0.113.${n++}`; Object.values(v).forEach(walk); } }; walk(j); return j; };
const fixtures = {
  // The demo user is signed in from many capture runs: show this device and two others, like a real account.
  '/api/auth/sessions': (j) => { if (Array.isArray(j?.items)) j.items = [...j.items.filter((x) => x.current), ...j.items.filter((x) => !x.current).slice(0, 2)]; return fakeIp(j); },
  '/api/auth/google/status': (j) => ({ ...j, linked: false, hasPassword: true, available: true }),
};
const other = await open({ port, out, viewport: { width: 900, height: 700 } });
const s = await open({ port, out, viewport: { width: 1400, height: 760 }, fixtures });
const { page } = s;
await s.go('/app/settings');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const tab = page.getByRole('tab', { name: 'Security', exact: true });
await s.snap('01-open-security', { clip: { x: 0, y: 0, w: 1400, h: 330 }, pad: 0, marks: [
  [1, page.getByRole('button', { name: /Maya Brooks/ }).last()],
  [2, tab],
] });
await tab.click();
await page.setViewportSize({ width: 1400, height: 1300 });
await page.waitForTimeout(800);
const pw = card(page, 'Change password');
const f = (label) => pw.locator('label').filter({ hasText: new RegExp('^' + label + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
await f('Current password').locator('input').fill('demo-old-value-1');
await f('New password').locator('input').fill('demo-new-value-2');
await f('Confirm new password').locator('input').fill('demo-new-value-2');
await page.waitForTimeout(300);
await s.snap('02-change-password', { clip: pw, pad: 18, marks: [
  [1, f('Current password')],
  [2, f('New password')],
  [3, pw.locator('#password-rules')],
  [4, f('Confirm new password')],
  [5, pw.getByRole('button', { name: 'Update password' })],
] });
const g = card(page, 'Google sign-in');
await s.snap('03-google-sign-in', { clip: g, pad: 18, marks: [
  [null, g.getByText('No Google account linked')],
] });
const ses = card(page, 'Active sessions');
await s.snap('04-active-sessions', { clip: ses, pad: 18, marks: [
  [1, ses.getByText('This device')],
  [2, ses.locator('li').nth(1)],
  [3, ses.getByRole('button', { name: 'Sign out this session' }).first()],
  [4, ses.getByRole('button', { name: 'Sign out other sessions' })],
] });
await s.close();
await other.close();
