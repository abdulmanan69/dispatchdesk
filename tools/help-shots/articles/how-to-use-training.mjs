// Help article "How to use Training": screenshots from the batch demo copy, with the trainingProgram switch off as in
// production. One lesson is marked complete and then set back to not completed, so a second run starts the same way.
//   node tools/help-shots/articles/how-to-use-training.mjs <port> <raw dir>
import { open } from '../lib.mjs';
import { hideFab, showNav, cardOf } from './grow-util.mjs';
const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, email: 'maya.19@northline-dispatch.test', viewport: { width: 1280, height: 1000 } });
const { page } = s; const card = cardOf(page);

// Start state: two of the four lessons of the first course done (undo a third one left by an interrupted run).
await s.go('/app/training/dispatch-fundamentals');
if (await page.getByLabel('Completed', { exact: true }).count() > 2) {
  await page.locator('main ol li a').nth(2).click(); await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Mark incomplete' }).click(); await page.waitForTimeout(900);
}
await s.go('/app/training'); await showNav(page, 'Training'); await hideFab(page);
const cont = card('Continue where you left off');
await s.snap('01-training-home', { marks: [
  [1, page.getByRole('navigation').getByRole('link', { name: 'Training', exact: true })],
  [2, page.locator('main .grid.grid-cols-2').first()],
  [3, cont],
  [4, page.getByRole('heading', { name: 'All courses' })],
] });
await s.snap('02-resume', { clip: cont, pad: 20, marks: [
  [1, cont.getByText(/^Next:/)],
  [2, cont.getByRole('progressbar').locator('..')],
  [3, cont.getByRole('link', { name: 'Resume lesson' })],
] });
const tile = page.locator('main a[href="/app/training/dispatch-fundamentals"]');
const grid = tile.locator('..');
await s.snap('03-course-cards', { clip: grid, pad: 20, marks: [
  [1, tile.locator('div').first()],
  [2, tile.getByText(/lessons/).locator('..')],
  [3, tile.getByRole('progressbar').locator('..')],
  [4, page.locator('main a[href="/app/training/carrier-sales-cold-calling"]').getByText('Completed')],
] });

await tile.click(); await page.waitForURL(/dispatch-fundamentals$/); await page.waitForTimeout(900); await hideFab(page);
const lessons = card('Lessons (4)');
await s.snap('04-course-page', { clip: { x: 240, y: 0, w: 1040, h: 560 }, pad: 0, marks: [
  [1, page.getByRole('link', { name: 'Continue' })],
  [2, lessons.locator('li').nth(0)],
  [3, lessons.locator('li').nth(2)],
  [4, card('Your progress')],
  [5, card('About this course')],
] });

await page.getByRole('link', { name: 'Continue' }).click(); await page.waitForURL(/dispatch-fundamentals\/.+/); await page.waitForTimeout(900); await hideFab(page);
const lessonUrl = page.url();
await s.snap('05-lesson', { clip: { x: 240, y: 0, w: 1040, h: 640 }, pad: 0, marks: [
  [1, page.locator('article > div').first()],
  [2, page.getByText(/^Lesson 3 of 4/)],
  [3, card('Course outline')],
] });
const done = page.getByRole('button', { name: 'Complete & continue' });
await done.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
const bar = page.locator('article > div.border-t').last();
const strip = async () => { const b = await bar.boundingBox(); return { x: b.x - 16, y: b.y - 150, w: b.width + 32, h: b.height + 180 }; };
await s.snap('06-complete', { clip: await strip(), pad: 0, marks: [
  [1, page.getByRole('link', { name: 'Previous' })],
  [2, done],
] });
await done.click(); await page.waitForURL((u) => u.toString() !== lessonUrl); await page.waitForTimeout(700);
await page.goto(lessonUrl, { waitUntil: 'networkidle' }); await page.waitForTimeout(700); await hideFab(page);
const undo = page.getByRole('button', { name: 'Mark incomplete' });
await undo.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
await s.snap('07-completed-lesson', { clip: await strip(), pad: 0, marks: [
  [1, undo],
  [2, page.getByRole('link', { name: 'Next lesson' })],
] });
await undo.click(); await page.getByText('Marked as not completed').waitFor(); await page.waitForTimeout(500);

await s.go('/app/training/carrier-sales-cold-calling'); await hideFab(page);
await s.snap('08-course-complete', { clip: { x: 240, y: 0, w: 1040, h: 560 }, pad: 0, marks: [
  [1, page.getByRole('link', { name: 'Review course' })],
  [2, card('Your progress')],
] });
await s.close();
