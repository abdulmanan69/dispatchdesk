// Screenshots for /help/how-to-set-up-notifications.
//   node tools/help-shots/articles/how-to-set-up-notifications.mjs <port> "<raw dir>"
// Nothing is saved: no notification is opened, marked or deleted and no switch is clicked.
// Push cannot really be turned on in the local demo (no push service, service workers are blocked by lib.mjs), so the
// "push is on" picture is emulated in this script: the browser's notification permission, its push subscription and
// the device list answer are faked in the page. The iPhone picture fakes an iPhone browser in the same way.
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
const noLimit = (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; };
const hideDockCss = '[data-tour="dock"]{display:none!important}';
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
let pushOn = false;
const s = await open({ port, out, viewport: { width: 1120, height: 900 }, fixtures: {
  '/api/billing/me': noLimit,
  '/api/push/subscriptions': (j) => {
    if (!pushOn) return j;
    j.notifyPush = true;
    j.items = [
      { id: 'help-this', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', createdAt: ago(3), lastUsedAt: ago(1), failures: 0 },
      { id: 'help-phone', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', createdAt: ago(60 * 24 * 6), lastUsedAt: ago(60 * 5), failures: 0 },
    ];
    return j;
  },
  '/api/push/preferences': (j) => { if (pushOn) j.enabled = true; return j; },
  '/api/auth/me': (j) => { if (pushOn && j?.user) j.user.notifyPush = true; return j; },
} });
const { page, ctx } = s;
const hideDock = () => page.addStyleTag({ content: hideDockCss });
const card = (title) => s.card(page.getByRole('heading', { name: title, exact: true }));
const row = (scope, text) => scope.getByText(text, { exact: true }).locator('xpath=ancestor::*[self::li or self::div][1]');
const union = async (...locs) => {
  const bs = (await Promise.all(locs.map((l) => s.box(l)))).filter(Boolean);
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
};

// Headless Chromium reports notifications as blocked. A real browser starts at "not asked yet".
let permission = 'default';
await ctx.exposeFunction('__helpPermission', () => permission);
await ctx.addInitScript(() => {
  const state = { p: 'default' };
  window.__helpPermission?.().then((p) => { state.p = p; });
  try { Object.defineProperty(Notification, 'permission', { get: () => state.p }); } catch { /* not there */ }
});

// 01 the bell menu
await s.go('/app');
await hideDock();
const bell = page.getByRole('button', { name: /^Notifications/ });
await bell.click();
await page.waitForTimeout(900);
const menu = page.locator('[data-tour="notifications"] > div > div').last();
const mb = await s.box(menu), bb = await s.box(bell);
await s.snap('01-bell-menu', { clip: { x: mb.x - 130, y: bb.y - 8, w: mb.w + 154, h: mb.y + mb.h - bb.y + 24 }, pad: 0, marks: [
  [1, bell],
  [2, menu.locator('button.block').first()],
  [3, menu.getByRole('button', { name: 'Mark all read' })],
  [4, menu.getByRole('link', { name: 'View all' })],
] });
await page.keyboard.press('Escape');

// 02 the Notifications page
await s.go('/app/notifications');
await hideDock();
const main = page.locator('main');
const rows = main.locator('ul.divide-y > li');
const head = page.getByRole('heading', { name: 'Notifications', exact: true });
const hb = await s.box(head), r5 = await s.box(rows.nth(6));
await s.snap('02-notifications-page', { clip: { x: 256, y: hb.y - 16, w: 864, h: r5.y + r5.h - hb.y + 16 }, pad: 0, marks: [
  [1, [main.getByRole('tab', { name: /^All/ }), main.getByRole('tab', { name: /^Unread/ })]],
  [2, rows.first().locator('button.text-left')],
  [3, rows.first().getByRole('button', { name: 'Mark as read' })],
  [4, rows.first().getByRole('button', { name: 'Delete notification' })],
  [5, main.getByRole('button', { name: 'Mark all read' })],
  [6, main.getByRole('link', { name: 'Notification settings' })],
] });

// 03 the tab in Settings, 04 the preferences card
await page.setViewportSize({ width: 1120, height: 1500 });
await s.go('/app/settings?tab=notifications');
await hideDock();
await s.snap('03-notifications-tab', { clip: { x: 256, y: 56, w: 864, h: 250 }, pad: 0, marks: [[1, page.getByRole('tab', { name: 'Notifications' })]] });
const prefs = card('Notification preferences');
await s.snap('04-preferences', { clip: prefs, marks: [
  [1, row(prefs, 'In-app notifications')],
  [2, row(prefs, 'Email notifications')],
  [3, row(prefs, 'Follow-up reminders')],
  [4, row(prefs, 'Daily digest email')],
  [5, row(prefs, 'Community replies')],
] });

// 05 push, before it is turned on
const push = card('Push notifications');
await s.snap('05-push-off', { clip: push, marks: [
  [1, row(push, 'Send push notifications')],
  [2, push.getByRole('button', { name: 'Turn on for this device' })],
] });

// 06 push turned on (emulated, see the top of this file)
pushOn = true; permission = 'granted';
await ctx.addInitScript(() => {
  try { localStorage.setItem('dd:push-device', 'help-this'); } catch { /* */ }
  const reg = { pushManager: { getSubscription: async () => ({ endpoint: 'https://push.example.test/help', options: {}, toJSON: () => ({}) }) } };
  try { navigator.serviceWorker.getRegistration = async () => reg; } catch { /* */ }
});
await page.setViewportSize({ width: 1120, height: 1900 });
await s.go('/app/settings?tab=notifications');
await hideDock();
const what = push.getByRole('heading', { name: 'What to send' }).locator('xpath=..');
await s.snap('06-push-on', { clip: push, marks: [
  [1, row(push, 'Send push notifications')],
  [2, what],
  [3, push.getByText('On for this device').locator('xpath=..')],
  [4, push.getByRole('heading', { name: /^Devices/ }).locator('xpath=..').locator('ul')],
] });
await s.close();

// 07 iPhone Safari: push needs the Home Screen app first (the browser is faked as an iPhone without the Push API)
const m = await open({ port, out, viewport: { width: 430, height: 900 }, fixtures: { '/api/billing/me': noLimit } });
await m.ctx.addInitScript(() => {
  Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' });
  Object.defineProperty(navigator, 'platform', { get: () => 'iPhone' });
  try { delete window.PushManager; } catch { /* */ }
  try { delete Object.getPrototypeOf(window).PushManager; } catch { /* */ }
});
await m.go('/app/settings?tab=notifications');
await m.page.addStyleTag({ content: hideDockCss });
const box = m.page.getByText('On iPhone and iPad, add DispatchDesk to your Home Screen first').locator('xpath=..');
await box.scrollIntoViewIfNeeded();
await m.page.waitForTimeout(400);
const dev = m.page.getByRole('heading', { name: 'This device' }).locator('xpath=..');
await m.snap('07-iphone', { clip: dev, pad: 16, marks: [[1, box]] });
await m.close();
