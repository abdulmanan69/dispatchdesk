// Help article "How to set up your account in Settings".
//   node tools/help-shots/articles/how-to-use-settings.mjs <port> <raw dir>
// Nothing is saved: the profile and signature fields are filled for the picture only. Fixtures stand in for what the
// local demo lacks or shows differently from production: Google sign-in keys, the platform AI, and the local IP
// address of the session (replaced by a documentation address).
import { open } from '../lib.mjs';
import { rect, card } from './account-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const fakeIp = (j) => { let n = 20; const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if ('ip' in v) v.ip = `203.0.113.${n++}`; Object.values(v).forEach(walk); } }; walk(j); return j; };
export const fixtures = {
  '/api/auth/sessions': fakeIp,
  '/api/auth/google/status': (j) => ({ ...j, linked: false, hasPassword: true, available: true }),
  '/api/ai-settings': (j) => ({ ...j, platform: { ...j.platform, available: true } }),
};
const s = await open({ port, out, viewport: { width: 1400, height: 760 }, fixtures });
const { page } = s;
const main = page.locator('main');
const tab = (name) => page.getByRole('tab', { name, exact: true });
const nav = page.getByRole('navigation').getByRole('link', { name: 'Settings', exact: true });
const openTab = async (name, h = 1500) => { await page.setViewportSize({ width: 1400, height: h }); await tab(name).click(); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(600); };

await s.go('/app/settings');
await page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
await nav.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await s.snap('01-open-settings', { marks: [
  [1, nav],
  [2, page.getByRole('tablist')],
] });

// Profile
await page.setViewportSize({ width: 1400, height: 1500 });
const prof = card(page, 'Profile');
const fld = (c, label) => c.locator('label').filter({ hasText: new RegExp('^' + label + '( \\*)?$') }).locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
const fillIfEmpty = async (loc, v) => { if (!(await loc.inputValue())) await loc.fill(v); };
await fillIfEmpty(fld(prof, 'Phone').locator('input'), '(615) 555-0142');
await fillIfEmpty(fld(prof, 'Company name').locator('input'), 'Northline Dispatch');
await fillIfEmpty(fld(prof, 'Bio').locator('textarea'), 'Dispatcher for owner-operators and small fleets in the Southeast.');
await page.waitForTimeout(300);
await s.snap('02-profile', { clip: await rect(s, card(page, 'Photo'), prof), pad: 18, marks: [
  [1, card(page, 'Photo').getByRole('button', { name: 'Upload' })],
  [2, [fld(prof, 'Full name'), fld(prof, 'Phone')]],
  [3, fld(prof, 'Company name')],
  [4, fld(prof, 'Time zone')],
  [5, fld(prof, 'Bio')],
  [6, prof.getByRole('button', { name: 'Save profile' })],
] });
const brand = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Invoice branding' }) }).first();
await s.snap('03-invoice-branding', { clip: brand, pad: 18, marks: [
  [1, brand.getByRole('button', { name: /Upload logo|Replace logo/ })],
] });

await openTab('Security');
await s.snap('04-security', { clip: await rect(s, card(page, 'Change password'), card(page, 'Google sign-in'), card(page, 'Active sessions')), pad: 18, marks: [
  [1, card(page, 'Change password')],
  [2, card(page, 'Google sign-in')],
  [3, card(page, 'Active sessions')],
] });

await openTab('Appearance');
const reset = page.getByRole('button', { name: 'Reset to defaults' });
await s.snap('05-appearance', { clip: card(page, 'Theme').locator('xpath=..'), pad: 18, marks: [
  [1, page.getByRole('radiogroup', { name: 'Theme' })],
  [2, page.getByRole('radiogroup', { name: 'Accent color' })],
  [3, page.getByRole('radiogroup', { name: 'Background' })],
  [4, page.getByRole('radiogroup', { name: 'Text size' })],
  [5, page.getByRole('switch', { name: 'Reduce motion' })],
  [6, reset],
] });

await openTab('Notifications', 2600);
const prefs = card(page, 'Notification preferences');
await s.snap('06-notifications', { clip: prefs, pad: 18, marks: [
  [1, prefs.locator('li').nth(0)],
  [2, prefs.locator('li').nth(1)],
  [3, prefs.locator('li').nth(2)],
  [4, prefs.locator('li').nth(3)],
  [5, prefs.locator('li').nth(4)],
] });
const push = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Push notifications' }) }).first();
const sendRow = push.getByText('Send push notifications', { exact: true }).locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const what = push.getByRole('heading', { name: 'What to send' }).locator('xpath=..');
{
  // The last row ("Everything else") names a part of the app that is switched off in production: it stays out of the picture.
  const rows = what.locator('li'); const n = await rows.count();
  const a = await s.box(push), b = await s.box(rows.nth(n - 2));
  await s.snap('07-push', { clip: { x: a.x - 18, y: a.y - 18, w: a.w + 36, h: b.y + b.h - a.y + 18 }, pad: 0, marks: [
    [1, sendRow],
    [2, [rows.first(), rows.nth(n - 2)]],
  ] });
}

await openTab('Calendar');
const cal = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Calendar feed' }) }).first();
await s.snap('08-calendar', { clip: cal, pad: 18, marks: [
  [null, cal.getByRole('button').first()],
] });

await openTab('Calling', 2200);
const how = card(page, 'How calls are placed');
await s.snap('09-calling', { clip: how, pad: 18, marks: [
  [1, how.locator('fieldset')],
  [2, how.locator('ol')],
] });
const auto = card(page, 'Automation around each call');
const saveCalling = page.getByRole('button', { name: 'Save calling settings' });
await s.snap('10-calling-automation', { clip: await rect(s, auto, saveCalling), pad: 18, marks: [
  [1, auto],
  [2, saveCalling],
] });

await openTab('Email & integrations');
const sig = card(page, 'Email signature');
await fillIfEmpty(sig.locator('textarea').first(), 'Maya Brooks\nNorthline Dispatch · (615) 555-0142');
await fillIfEmpty(sig.getByLabel('Mailing address'), '1200 Freight Row, Suite 4\nNashville, TN 37201');
await page.waitForTimeout(300);
await s.snap('11-email-signature', { clip: sig, pad: 18, marks: [
  [1, sig.locator('textarea').first()],
  [2, sig.getByLabel('Mailing address')],
  [3, sig.getByRole('button', { name: 'Save signature' })],
  [4, sig.getByRole('link', { name: 'Manage mailboxes' })],
] });

await openTab('AI');
const ai = page.locator('section').filter({ has: page.getByRole('heading', { name: 'AI', exact: true }) }).first();
await s.snap('12-ai', { clip: ai, pad: 18, marks: [
  [1, fld(ai, 'Provider')],
  [2, fld(ai, 'API key')],
  [3, [ai.getByRole('button', { name: 'Save' }), ai.getByRole('button', { name: 'Test' })]],
] });

await openTab('Data & account');
await s.snap('13-data-and-account', { clip: await rect(s, card(page, 'Export your data'), card(page, 'Delete account')), pad: 18, marks: [
  [1, card(page, 'Export your data')],
  [2, card(page, 'Delete account')],
] });
await s.close();
