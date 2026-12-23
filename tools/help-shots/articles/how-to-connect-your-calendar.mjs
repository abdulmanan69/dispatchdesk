// Screenshots for /help/how-to-connect-your-calendar.
//   node tools/help-shots/articles/how-to-connect-your-calendar.mjs <port> "<raw dir>"
// Creates a calendar link for the demo user in the local copy and turns it off again at the end, so the copy is left
// as it was and the link in the picture never works. The Google and Apple/Outlook buttons are not clicked.
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, viewport: { width: 1120, height: 900 }, fixtures: { '/api/billing/me': (j) => { if (j?.usage) j.usage.discoveryToday = null; return j; } } });
const { page } = s;
const hideDock = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const feed = s.card(page.getByRole('heading', { name: 'Calendar feed', exact: true }));
const tab = page.getByRole('tab', { name: 'Calendar' });
const turnOff = async () => {
  await feed.getByRole('button', { name: 'Turn off', exact: true }).click();
  await page.waitForTimeout(400);
};
const withTab = async () => { const a = await s.box(tab), b = await s.box(feed); return { x: 256, y: 56, w: 864, h: b.y + b.h - 56 + 16, a }; };

await s.go('/app/settings?tab=calendar');
await hideDock();
if (await feed.getByRole('button', { name: 'Turn off', exact: true }).count()) { // left on by an earlier run
  await turnOff();
  await page.getByRole('dialog').getByRole('button', { name: 'Turn off' }).click();
  await page.waitForTimeout(6500);
}
const create = feed.getByRole('button', { name: 'Create calendar link' });
await s.snap('01-create-link', { clip: await withTab(), pad: 0, marks: [[1, tab], [2, create]] });

await create.click();
await page.waitForTimeout(6500); // the toast goes away
await s.snap('02-your-link', { clip: feed, marks: [
  [1, feed.getByLabel('Your private calendar link')],
  [2, feed.getByRole('button', { name: 'Copy' })],
  [3, feed.getByText('Leave out carrier, broker and customer names')],
  [4, feed.getByRole('link', { name: 'Add to Google Calendar' })],
  [5, feed.getByRole('link', { name: 'Open in Apple Calendar or Outlook' })],
  [6, feed.getByText(/^Anyone with this link/)],
] });

await s.go('/app/settings?tab=calendar');
await hideDock();
await s.snap('03-link-on', { clip: feed, marks: [
  [1, feed.getByText(/^Your calendar link is on/)],
  [2, feed.getByRole('button', { name: 'Create a new link' })],
  [3, feed.getByRole('button', { name: 'Turn off', exact: true })],
] });

await turnOff();
const dlg = page.getByRole('dialog').last();
await s.snap('04-turn-off', { clip: dlg, pad: 30, marks: [[1, dlg.getByText(/^Calendars that use it stop updating/)], [2, dlg.getByRole('button', { name: 'Turn off' })]] });
await dlg.getByRole('button', { name: 'Turn off' }).click();
await page.waitForTimeout(1500);
console.log('link off again:', await create.count() === 1);
await s.close();
