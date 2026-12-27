import { start } from './_salesA.mjs';
const s = await start();
const { page, main, size, wait } = s;
const col = (name) => page.getByRole('region', { name, exact: true });
const cardOf = (name) => page.locator('article').filter({ hasText: name }).first();

await size(1440, 860);
await s.go('/app/pipeline');
await s.snap('01-board', { clip: main, marks: [
  [1, page.getByRole('group', { name: 'View' })],
  [2, page.getByLabel('Filter pipeline')],
  [3, page.locator('label').filter({ hasText: 'Show archived' })],
  [4, col('Stages')],
  [5, col('All Leads').locator('header')],
  [6, cardOf('HIGH PLAINS ROUTE CO')],
] });

await size(1120, 860);
const lead = col('All Leads');
const c1 = cardOf('SAWGRASS EXPRESS LLC');
await s.snap('02-card', { clip: c1, pad: 64, marks: [
  [1, await s.leftOf(c1.getByRole('link', { name: 'SAWGRASS EXPRESS LLC' }), 22), { pad: 4 }],
  [2, await s.leftOf(c1.getByText(/^MC 2105998/), 50), { pad: 4 }],
  [3, await s.leftOf(c1.getByText('(229) 555-0134'), 22), { pad: 4 }],
  [4, await s.leftOf([c1.getByText('Owner-operator'), c1.getByText('New authority')], 50), { pad: 4 }],
  [5, await s.leftOf(c1.getByText('Hot', { exact: true }), 22), { pad: 4 }],
  [6, await s.leftOf(c1.getByTitle('In this stage since'), 22), { pad: 4 }],
  [7, c1.getByRole('button', { name: 'Move SAWGRASS EXPRESS LLC' })],
] });

// Drag: hold a card over another column (released back on its own column, so nothing moves).
const dragCard = cardOf('LONE OAK FREIGHT LLC');
const from = await dragCard.boundingBox();
const to = await col('Prospecting').boundingBox();
await page.mouse.move(from.x + 60, from.y + 20);
await page.mouse.down();
await page.mouse.move(from.x + 120, from.y + 40, { steps: 4 });
await page.mouse.move(to.x + to.width / 2, to.y + 330, { steps: 8 });
await wait(400);
await s.snap('03-drag', { clip: main, dim: 0.2, marks: [[1, dragCard], [2, col('Prospecting')]] });
await page.mouse.move(from.x + 60, from.y + 20, { steps: 6 });
await page.mouse.up();
await wait(500);

await cardOf('SAWGRASS EXPRESS LLC').getByRole('button', { name: 'Move SAWGRASS EXPRESS LLC' }).click();
await wait(300);
const menu = page.getByRole('menu');
await s.snap('04-move-menu', { clip: main, marks: [
  [1, cardOf('SAWGRASS EXPRESS LLC').getByRole('button', { name: 'Move SAWGRASS EXPRESS LLC' })],
  [2, menu],
] });
await menu.getByRole('menuitem', { name: 'Opportunities' }).click();
await wait(900);
await page.locator('.overflow-x-auto').first().evaluate((el) => { el.scrollLeft = 700; });
await wait(400);
await s.snap('05-moved', { marks: [
  [1, cardOf('SAWGRASS EXPRESS LLC')],
  [2, cardOf('BLUEBONNET FREIGHTWAYS').getByText(/\/mo est\./)],
  [3, page.getByText('Moved to Opportunities')],
] });

await wait(5500);
await page.getByText('Show archived').click();
await wait(800);
await page.locator('.overflow-x-auto').first().evaluate((el) => { el.scrollLeft = el.scrollWidth; });
await wait(400);
await s.snap('06-archived', { clip: main, marks: [
  [1, page.locator('label').filter({ hasText: 'Show archived' })],
  [2, col('Archived')],
] });
await page.getByText('Show archived').click();

await size(1440, 860);
await page.getByRole('button', { name: 'Table' }).click();
await wait(700);
const row = page.locator('tbody tr').first();
await s.snap('07-table', { clip: main, marks: [
  [1, page.getByRole('button', { name: 'Table' })],
  [2, row.getByRole('combobox')],
  [3, page.getByText(/Showing up to 40 carriers per stage/)],
] });
await page.getByRole('button', { name: 'Board' }).click();
await s.close();
