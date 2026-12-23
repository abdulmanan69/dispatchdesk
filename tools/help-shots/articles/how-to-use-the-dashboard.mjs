// Screenshots for /help/how-to-use-the-dashboard.
//   node tools/help-shots/articles/how-to-use-the-dashboard.mjs <port> "<raw dir>"
// Needs the fictional new account that getting-started.mjs creates (for the Getting started card).
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
// The sidebar's "Leads saved today" bar prints the plan's daily limit; articles do not show plan limits.
const noLimit = { '/api/billing/me': (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; } };
const hideDock = (page) => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });

const s = await open({ port, out, fixtures: noLimit, viewport: { width: 1120, height: 2350 } });
const { page } = s;
await s.go('/app');
await page.waitForTimeout(1500);
await hideDock(page);
const union = async (...locs) => {
  const bs = (await Promise.all(locs.map((l) => s.box(l)))).filter(Boolean);
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.w)) - x, h: Math.max(...bs.map((b) => b.y + b.h)) - y };
};
const card = (title) => s.card(page.getByRole('heading', { name: title, exact: true }));
const masthead = page.locator('main section').first();
const range = page.getByRole('combobox', { name: 'Date range' });
const stat = (label) => page.locator('main a', { hasText: label }).first();
const strip = page.locator('main dl');
const cell = (label) => strip.locator(':scope > *', { hasText: label });

// 1. Masthead with the date range list open.
await range.click();
await page.waitForTimeout(300);
await s.snap('01-date-range', { clip: await union(masthead, page.getByRole('listbox')), marks: [
  [1, masthead.locator('h1').locator('xpath=..')],
  [2, range],
  [3, page.getByRole('listbox')],
] });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

// 2. The eight numbers.
await s.snap('02-numbers', { clip: await union(stat('Calls made'), strip), marks: [
  [1, stat('Calls made')], [2, stat('New leads')], [3, stat('Active opportunities')], [4, stat('Signed customers')],
  [5, cell('Due in sequence today')], [6, cell('Pending follow-ups')], [7, cell('Emails sent')], [8, cell('Lead to customer')],
] });

// 3. Chart (with a day pointed at) and Pipeline.
const chart = card('Calls and new leads');
const cb = await s.box(chart);
await page.mouse.move(cb.x + cb.w * 0.62, cb.y + cb.h * 0.55);
await page.waitForTimeout(500);
const pipeline = card('Pipeline');
await s.snap('03-chart-and-pipeline', { clip: await union(chart, pipeline), marks: [
  [1, chart.getByText('Calls', { exact: true }).locator('xpath=ancestor::*[contains(.,"New leads")][1]')],
  [2, page.locator('.recharts-tooltip-wrapper')],
  [3, pipeline.locator('ul')],
  [4, pipeline.getByRole('link', { name: 'Open board' })],
] });
await page.mouse.move(5, 5);

// 4. Today's sequence, Upcoming follow-ups, Call outcomes.
const seq = card("Today's sequence"), fu = card('Upcoming follow-ups'), oc = card('Call outcomes');
await s.snap('04-today-cards', { clip: await union(seq, fu, oc), marks: [
  [1, seq.locator('ul')], [2, seq.getByRole('link', { name: 'Call queue' })],
  [3, fu.locator('ul')], [4, fu.getByRole('link', { name: 'All' })],
  [5, oc.locator('ul')],
] });

// 5. Recent activity and Recent customers.
const act = card('Recent activity'), cust = card('Recent customers');
const ab = await s.box(act), ub = await s.box(cust);
await s.snap('05-activity-and-customers', { clip: { x: ab.x, y: ab.y, w: ub.x + ub.w - ab.x, h: 560 }, marks: [
  [1, act.locator('li').first()],
  [2, act.locator('li').nth(1).getByRole('link')],
  [3, cust.locator('ul')],
  [4, cust.getByRole('link', { name: 'All' })],
] });
await s.close();

// 6. Getting started card on a new account, with the first step done.
const n = await open({ port, out, email: 'jordan@ellis-dispatch.test', fixtures: noLimit, viewport: { width: 1120, height: 1300 } });
await n.go('/app/settings?tab=calling');
await n.page.getByRole('radio', { name: 'Google Voice' }).check();
await n.page.getByRole('button', { name: 'Save calling settings' }).click();
await n.page.waitForTimeout(900);
await n.go('/app');
await n.page.waitForTimeout(1200);
await hideDock(n.page);
const gs = n.card(n.page.getByRole('heading', { name: 'Getting started' }));
const welcome = n.page.locator('section[aria-labelledby="welcome-title"]');
const wb = await n.box(welcome), gb = await n.box(gs);
await n.snap('06-new-account', { clip: { x: wb.x, y: wb.y, w: wb.w, h: gb.y + gb.h - wb.y }, marks: [
  [1, welcome],
  [2, gs.getByText(/of 7 done/)],
  [3, gs.locator('ol li').first()],
  [4, [gs.getByRole('button', { name: 'Take the tour' }), gs.getByRole('button', { name: 'Hide' })]],
] });
await n.close();

// 7. The Scope choice that team managers see.
const t = await open({ port, out, email: 'maya.17@northline-dispatch.test', fixtures: { ...noLimit, '/api/auth/me': (j) => { if (j?.user) j.user.theme = 'light'; return j; } } });
await t.go('/app');
await t.page.waitForTimeout(1000);
const scope = t.page.getByRole('combobox', { name: 'Scope' });
await scope.click();
await t.page.waitForTimeout(300);
const tm = t.page.locator('main section').first();
const tb = await t.box(tm), lb = await t.box(t.page.getByRole('listbox'));
await t.snap('07-team-scope', { clip: { x: tb.x, y: tb.y, w: tb.w, h: Math.max(tb.y + tb.h, lb.y + lb.h) - tb.y }, marks: [
  [1, scope],
  [2, t.page.getByRole('listbox')],
] });
await t.close();
