// Outreach batch, run once: adds the starter email and text templates to the demo workspace through the app's own
// Templates page (the same click a user makes). Safe to run again: the button is disabled once the pack is in.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page } = s;
for (const tab of ['email', 'sms']) {
  await s.go(`/app/templates?tab=${tab}`);
  const add = page.getByRole('button', { name: /^Add (starter templates|\d+ missing starters)$/ }).first();
  if (await add.count()) { await add.click(); await page.getByRole('button', { name: 'Starter pack added' }).waitFor(); }
  console.log(tab, await page.locator('ul.grid > li').count(), 'templates');
}
await s.close();
