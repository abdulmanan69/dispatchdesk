// Screenshots for /help/getting-started.
//   node tools/help-shots/articles/getting-started.mjs <port> "<raw dir>" "<path to the demo database COPY>"
// The third argument lets the script remove the fictional new account it creates (jordan@ellis-dispatch.test), so it can
// run again. It refuses any path under server/data.
import { open } from '../lib.mjs';
import { MAYA } from 'file:///D:/dispatch/dispatchdesk-tutorials/demo/client.mjs';

const [port, out, db] = [Number(process.argv[2]), process.argv[3], process.argv[4]];
const NEW = { name: 'Jordan Ellis', email: 'jordan@ellis-dispatch.test', phone: '(615) 555-0177' };

if (db) {
  if (/server[\\/]data[\\/]/.test(db)) throw new Error('a copy outside server/data only');
  process.env.DATABASE_URL = 'file:' + db;
  const cwd = process.cwd();
  process.chdir('D:/dispatch/server');
  const { prisma } = await import('file:///D:/dispatch/server/src/db.js');
  await prisma.user.deleteMany({ where: { email: NEW.email } });
  await prisma.$disconnect();
  process.chdir(cwd);
}

// Production sends a verification email, so the banner under the top bar shows there. The local demo has no platform email.
const withMail = { '/api/auth/me': (j) => { if (j?.user) j.user.mailConfigured = true; return j; } };
// The sidebar's "Leads saved today" bar prints the plan's daily limit; articles do not show plan limits.
const noLimit = { '/api/billing/me': (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; } };

// ---- 1. Sign up (signed out) ----
const s = await open({ port, out, login: false, fixtures: { ...withMail, ...noLimit } });
const { page } = s;
await page.goto('/register', { waitUntil: 'networkidle' });
await page.getByLabel('Full name').fill(NEW.name);
await page.getByLabel('Email').fill(NEW.email);
await page.getByLabel('Phone').fill(NEW.phone);
await page.locator('input[autocomplete="new-password"]').fill(MAYA.password);
await page.getByRole('checkbox').check();
await page.waitForTimeout(300);
const form = page.locator('form');
await s.snap('01-create-account', { clip: page.locator('h1').locator('xpath=ancestor::div[contains(@class,"max-w-sm")][1]'), pad: 24, marks: [
  [1, [form.getByText('Full name'), page.getByLabel('Full name'), page.getByLabel('Email')]],
  [2, [form.getByText('Phone', { exact: true }), page.getByLabel('Phone'), form.getByText('Optional')]],
  [3, [form.locator('label', { hasText: 'Password' }), page.locator('input[autocomplete="new-password"]'), page.locator('#password-rules')]],
  [4, page.getByRole('checkbox').locator('xpath=ancestor::label[1]')],
  [5, form.getByRole('button', { name: 'Create account' })],
] });

let devToken = null;
page.on('response', async (r) => { if (r.url().endsWith('/api/auth/register') && r.ok()) { try { devToken = (await r.json()).devToken || null; } catch { /* not JSON */ } } });
await form.getByRole('button', { name: 'Create account' }).click();
await page.waitForURL(/\/app/);

// ---- 2. The welcome tour starts by itself on a computer ----
const pop = page.locator('.driver-popover');
await pop.waitFor({ timeout: 15000 });
await page.waitForTimeout(700);
await s.snap('02-welcome-tour', { dim: 0, clip: { x: 256, y: 60, w: 864, h: 560 }, pad: 0, marks: [
  [1, pop.locator('.driver-popover-next-btn')],
  [2, pop.locator('.dd-tour-skip')],
] });
await pop.locator('.driver-popover-next-btn').click();
await page.waitForTimeout(900);
await s.snap('03-tour-step', { dim: 0, clip: { x: 0, y: 0, w: 760, h: 420 }, pad: 0, marks: [
  [1, pop],
  [2, pop.locator('.driver-popover-progress-text')],
  [3, [pop.locator('.driver-popover-prev-btn'), pop.locator('.driver-popover-next-btn')]],
] });
await pop.locator('.dd-tour-skip').click();
await page.waitForTimeout(600);

// ---- 3. The first Dashboard: welcome block and checklist ----
await page.setViewportSize({ width: 1120, height: 1300 });
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const welcome = page.locator('section[aria-labelledby="welcome-title"]');
const gs = s.card(page.getByRole('heading', { name: 'Getting started' }));
await s.snap('04-first-dashboard', { clip: page.locator('main'), pad: 0, marks: [
  [1, welcome.locator('ol')],
  [2, welcome.getByText('Already have a list?')],
  [3, gs.locator('ol')],
  [4, gs.getByRole('button', { name: 'Take the tour' })],
  [5, gs.getByRole('button', { name: 'Hide' })],
] });
await page.setViewportSize({ width: 1120, height: 860 });
await page.waitForTimeout(400);

// ---- 4. Verify your email ----
const verify = page.getByText('Verify your email address to secure your account');
const trial = page.getByText(/^Free trial: \d+ days? left/);
await s.snap('05-verify-banner', { clip: { x: 256, y: 0, w: 864, h: 250 }, pad: 0, marks: [
  [1, [verify, page.getByRole('button', { name: 'Resend link' })]],
  [2, [trial, page.getByRole('link', { name: 'See plans' })]],
] });
if (!devToken) throw new Error('no verification token came back: start the demo server with EXPOSE_DEV_TOKENS=true');
await page.goto(`/verify-email?token=${devToken}`, { waitUntil: 'networkidle' });
await page.getByText('Your email address is verified.').waitFor();
await page.waitForTimeout(400);
await s.snap('06-email-verified', { clip: page.locator('h1').locator('xpath=ancestor::div[contains(@class,"max-w-sm")][1]'), pad: 24, marks: [
  [1, page.getByText('Your email address is verified.')],
  [2, page.getByRole('link', { name: 'Go to dashboard' })],
] });
await s.close();

// ---- 5. Signing in later ----
const o = await open({ port, out, login: false });
await o.page.goto('/login', { waitUntil: 'networkidle' });
await o.page.getByLabel('Email').fill(NEW.email);
await o.page.locator('input[autocomplete="current-password"]').fill(MAYA.password);
await o.page.waitForTimeout(300);
await o.snap('07-log-in', { clip: o.page.locator('h1').locator('xpath=ancestor::div[contains(@class,"max-w-sm")][1]'), pad: 24, marks: [
  [1, [o.page.locator('form').getByText('Email', { exact: true }), o.page.getByLabel('Email')]],
  [2, [o.page.locator('form').getByText('Password', { exact: true }), o.page.locator('input[autocomplete="current-password"]')]],
  [3, o.page.getByRole('link', { name: 'Forgot password?' })],
  [4, o.page.locator('form').getByRole('button', { name: 'Log in' })],
] });
await o.close();

// ---- 6. Finding your way around (the busy Northline Dispatch workspace) ----
const m = await open({ port, out, fixtures: noLimit, viewport: { width: 1120, height: 1830 } });
const p = m.page;
await m.go('/app');
await p.waitForTimeout(1200);
// Every group is closed at first: open each one for the picture of the whole menu.
const GROUPS = { leads: ['discover', 'carrier-check', 'market', 'new-authority', 'import'], sales: ['prospecting', 'dialer', 'call-scripts', 'opportunities'], dispatch: ['brokers', 'fleet', 'loads', 'invoices', 'reports', 'truck-posts', 'calculator', 'tools'], outreach: ['email', 'templates', 'automations', 'ai'], grow: ['training', 'community', 'team'], account: ['billing', 'settings', 'extension'] };
for (const name of Object.keys(GROUPS)) {
  const b = p.locator(`[data-tour="nav-group-${name}"]`);
  if ((await b.getAttribute('aria-expanded')) !== 'true') { await b.click(); await p.waitForTimeout(150); }
}
// The open Dial order list takes a third of the menu: fold it to its title row so every group fits without scrolling.
const hideDial = p.getByRole('button', { name: 'Hide the dial order' });
if (await hideDial.count()) { await hideDial.click(); await p.waitForTimeout(200); }
await p.locator('aside nav[aria-label="App"]').evaluate((el) => { el.scrollTop = 0; });
await p.mouse.move(900, 400);
await p.waitForTimeout(400);
const navFits = await p.locator('aside nav[aria-label="App"]').evaluate((el) => el.scrollHeight <= el.clientHeight + 1);
if (!navFits) throw new Error('the menu still scrolls: make the window taller');
const group = (name) => [p.locator(`[data-tour="nav-group-${name}"]`), ...GROUPS[name].map((i) => p.locator(`aside [data-tour="nav-${i}"]`))];
const top = ['app', 'carriers', 'sequences', 'follow-ups', 'pipeline', 'customers', 'today', 'lead-generator'].map((i) => p.locator(`aside [data-tour="nav-${i}"]`));
await m.snap('08-menu', { clip: { x: 0, y: 0, w: 640, h: 1830 }, pad: 0, maxw: 960, marks: [
  [1, top],
  [2, group('leads')],
  [3, group('sales')],
  [4, group('dispatch')],
  [5, group('outreach')],
  [6, group('grow')],
  [7, group('account')],
  [8, p.locator('[data-tour="dial-order"]')],
  [9, p.locator('[data-tour="clocks"]')],
  [10, p.getByRole('button', { name: 'Collapse sidebar' })],
] });
await p.setViewportSize({ width: 1120, height: 860 });
await p.waitForTimeout(400);
await m.snap('09-top-bar', { clip: { x: 256, y: 0, w: 864, h: 190 }, pad: 0, marks: [
  [1, p.locator('[data-tour="search"]')],
  [2, p.locator('[data-tour="palette"]')],
  [3, p.getByRole('button', { name: /Switch theme/ })],
  [4, p.locator('[data-tour="notifications"]')],
  [5, p.locator('[data-tour="user-menu"]')],
] });
await p.locator('[data-tour="user-menu"] button').first().click();
await p.waitForTimeout(400);
const menu = p.getByRole('menu');
await m.snap('10-user-menu', { clip: { x: 560, y: 0, w: 560, h: 380 }, pad: 0, marks: [
  [1, menu.getByRole('menuitem', { name: 'Settings' })],
  [2, menu.getByRole('menuitem', { name: 'Billing' })],
  [3, menu.getByRole('menuitem', { name: 'Take the tour' })],
  [4, menu.getByRole('menuitem', { name: 'Help' })],
  [5, menu.getByRole('menuitem', { name: 'Public site' })],
  [6, menu.getByRole('menuitem', { name: 'Log out' })],
] });
await p.keyboard.press('Escape');
await m.snap('11-ai-and-map', { clip: { x: 560, y: 560, w: 560, h: 300 }, pad: 0, marks: [
  [1, p.locator('[data-tour="dock"] button[title="AI dispatcher"]')],
  [2, p.locator('[data-tour="dock"] button[title^="Market map"]')],
  [3, p.locator('[data-tour="dock"] button[aria-expanded]')],
] });
await m.close();
