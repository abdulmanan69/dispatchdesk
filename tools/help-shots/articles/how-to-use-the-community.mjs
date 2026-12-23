// Help article "How to use the Community": screenshots from the batch demo copy (fictional posts by fictional dispatchers).
// The script really publishes one harmless post and one comment as the demo user, then deletes both again, so a
// second run starts the same way. No report is submitted.
//   node tools/help-shots/articles/how-to-use-the-community.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, showNav } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, email: 'maya.19@northline-dispatch.test', viewport: { width: 1280, height: 960 } });
const { page } = s;
const TITLE = 'How do you track check calls on night loads?';
const BODY = 'I have two trucks that run overnight. Right now I set a phone alarm for each check call, and it gets messy.\n\n**What works for you?**\n\n- One check call at pickup and one at delivery?\n- Or every few hours on the road?';
const OTHER = 'Broker wants 45-day terms on a first load. Normal?';
const dlg = () => page.getByRole('dialog');

// Clean up a post left by an interrupted run.
await s.go(`/app/community?q=${encodeURIComponent('check calls on night loads')}`);
while (await page.getByRole('link', { name: TITLE }).count()) {
  await page.getByRole('link', { name: TITLE }).first().click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Delete' }).first().click(); await dlg().getByRole('button', { name: 'Delete' }).click(); await page.waitForTimeout(900);
  await s.go(`/app/community?q=${encodeURIComponent('check calls on night loads')}`);
}

await s.go('/app/community'); await showNav(page, 'Community'); await hideFab(page);
const rail = page.getByRole('navigation', { name: 'Categories' });
await s.snap('01-community', { marks: [
  [1, page.getByRole('navigation').getByRole('link', { name: 'Community', exact: true })],
  [2, page.getByRole('button', { name: 'New post' })],
  [3, page.locator('main').getByRole('search')],
  [4, page.getByRole('combobox', { name: 'Sort' })],
  [5, rail],
  [6, page.locator('main article').first()],
] });

// Filters: a topic, the sort order and a search.
await rail.getByRole('button', { name: /^Brokers/ }).click(); await page.waitForTimeout(600);
await s.pick(page.getByRole('combobox', { name: 'Sort' }), 'Most discussed');
await page.waitForTimeout(600);
await s.snap('02-filters', { clip: { x: 240, y: 60, w: 1040, h: 470 }, pad: 0, marks: [
  [1, page.locator('main').getByRole('search')],
  [2, page.getByRole('combobox', { name: 'Sort' })],
  [3, rail.getByRole('button', { name: /^Brokers/ })],
  [4, page.locator('main article').first()],
] });

// New post.
await s.go('/app/community'); await hideFab(page);
await page.getByRole('button', { name: 'New post' }).click(); await page.waitForTimeout(400);
await dlg().getByRole('textbox').first().fill(TITLE);
await s.pick(dlg().getByRole('combobox'), 'Loads');
await dlg().locator('#post-body').fill(BODY);
await page.setViewportSize({ width: 1280, height: 1000 }); await page.waitForTimeout(300);
await s.snap('03-new-post', { clip: dlg(), pad: 30, marks: [
  [1, dlg().getByRole('textbox').first()],
  [2, dlg().getByRole('combobox')],
  [3, dlg().locator('#post-body')],
  [4, dlg().getByRole('button', { name: 'Preview' })],
  [5, dlg().getByText(/^Markdown supported/)],
  [6, dlg().getByRole('button', { name: 'Publish post' })],
] });
await dlg().getByRole('button', { name: 'Preview' }).click(); await page.waitForTimeout(300);
await s.snap('04-preview', { clip: dlg(), pad: 30, marks: [
  [1, dlg().getByRole('button', { name: 'Edit', exact: true })],
  [2, dlg().locator('.min-h-48')],
] });
await dlg().getByRole('button', { name: 'Publish post' }).click();
await page.waitForURL(/\/app\/community\/[a-z0-9]+$/); await page.waitForTimeout(1000); await s.calm(); await hideFab(page);
const myPost = page.url();
await page.setViewportSize({ width: 1280, height: 960 });
await s.snap('05-your-post', { clip: { x: 240, y: 60, w: 840, h: 640 }, pad: 0, marks: [
  [1, page.getByRole('link', { name: 'Community', exact: true }).last()],
  [2, page.getByRole('button', { name: 'Edit', exact: true })],
  [3, page.getByRole('button', { name: 'Delete', exact: true })],
  [4, page.getByRole('textbox', { name: 'Comment' })],
] });

// Someone else's post: comment, reply, report.
await s.go('/app/community'); 
await page.getByRole('link', { name: OTHER }).click(); await page.waitForURL(/\/app\/community\/[a-z0-9]+$/); await page.waitForTimeout(900); await hideFab(page);
await page.setViewportSize({ width: 1280, height: 1500 }); await page.waitForTimeout(300);
const box = page.getByRole('textbox', { name: 'Comment' });
await box.fill('We ask for quick pay on the first load, then standard terms once they have paid one on time.');
await page.getByRole('button', { name: 'Comment', exact: true }).click();
await page.getByText('Comment posted').waitFor(); await page.waitForTimeout(700); await s.calm();
const mine = page.locator('[id^="c-"]').filter({ hasText: 'We ask for quick pay on the first load' }).last();
const first = page.locator('[id^="c-"]').first();
await first.getByRole('button', { name: 'Reply' }).first().click(); await page.waitForTimeout(300);
await page.getByRole('textbox', { name: 'Reply' }).fill('Good tip, thank you.');
await page.locator('body').click({ position: { x: 1200, y: 400 } });
const art = page.locator('main article').first();
const sec = page.locator('section[aria-labelledby="comments-heading"]');
const a = await art.boundingBox(); const f = await first.boundingBox();
await s.snap('06-post-and-comments', { clip: { x: a.x - 20, y: a.y - 50, w: a.width + 40, h: f.y + f.height - a.y + 130 }, pad: 0, marks: [
  [1, art.getByRole('button', { name: 'Report' })],
  [2, sec.getByRole('heading')],
  [3, [box, sec.getByRole('button', { name: 'Comment', exact: true })]],
  [4, first.getByRole('button', { name: 'Reply' }).first()],
  [5, [page.getByRole('textbox', { name: 'Reply' }), first.getByRole('button', { name: 'Reply' }).last()]],
  [6, first.getByRole('button', { name: 'Report' }).first()],
] });
await first.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(300);
await mine.scrollIntoViewIfNeeded();
const m = await mine.boundingBox();
await s.snap('07-your-comment', { clip: { x: m.x - 20, y: m.y - 130, w: m.width + 40, h: m.height + 160 }, pad: 0, marks: [
  [1, mine.getByRole('button', { name: 'Edit' })],
  [2, mine.getByRole('button', { name: 'Delete' })],
] });
// Report window (opened, not submitted).
await page.setViewportSize({ width: 1280, height: 900 }); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
await art.getByRole('button', { name: 'Report' }).click(); await page.waitForTimeout(400);
await dlg().getByRole('combobox').click(); await page.waitForTimeout(300);
await s.snap('08-report', { clip: { x: 380, y: 150, w: 520, h: 640 }, pad: 0, marks: [
  [1, dlg().getByRole('combobox')],
  [2, page.getByRole('listbox')],
] });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
await s.snap('09-report-details', { clip: dlg(), pad: 30, marks: [
  [1, dlg().getByRole('textbox')],
  [2, dlg().getByRole('button', { name: 'Submit report' })],
] });
await dlg().getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(300);
// Remove the demo comment again.
await mine.getByRole('button', { name: 'Delete' }).click(); await page.waitForTimeout(300);
await s.snap('10-delete-comment', { clip: dlg(), pad: 30, marks: [[1, dlg().getByRole('button', { name: 'Delete' })]] });
await dlg().getByRole('button', { name: 'Delete' }).click(); await page.getByText('Comment deleted').waitFor(); await page.waitForTimeout(500);

// A member profile (opens outside the app menu).
await art.getByRole('link', { name: /Tasha Greene/ }).first().click(); await page.waitForURL(/\/u\//); await page.waitForTimeout(1000);
await s.snap('11-profile', { clip: page.locator('div.mx-auto.max-w-4xl').first(), pad: 0, marks: [
  [1, page.locator('div.mx-auto.max-w-4xl a').first()],
  [2, page.locator('aside').first()],
  [3, page.getByRole('heading', { name: 'Recent posts' })],
] });

// Delete the demo post again.
await page.goto(myPost, { waitUntil: 'networkidle' }); await page.waitForTimeout(700);
await page.getByRole('button', { name: 'Delete', exact: true }).click(); await page.waitForTimeout(300);
await dlg().getByRole('button', { name: 'Delete' }).click(); await page.waitForTimeout(900);
await s.close();
