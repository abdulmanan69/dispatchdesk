// Screenshots for /help/how-to-negotiate-a-rate-with-ai. Demo workspace maya.11 (run _dispatchA-prep.mjs on the copy first).
// No AI provider runs locally: the negotiation shown is a seeded one (prep script). Nothing is sent or approved here.
import { open } from '../lib.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3], email: 'maya.11@northline-dispatch.test', viewport: { width: 1120, height: 1100 } });
const { page } = s;
const hideFloat = () => page.addStyleTag({ content: '[data-tour="dock"] { visibility: hidden !important; }' });
const dlg = page.getByRole('dialog');
const span = async (a, b, padY = 12) => { const x = await s.box(a), y = await s.box(b); const d = await s.box(dlg.last()); return { x: d.x, y: x.y - padY, w: d.w, h: y.y + y.h + padY - (x.y - padY) }; };

// 1. start from a planned load
await s.go('/app/loads?q=LSF-3602', { wait: 1800 });
await hideFloat();
await page.locator('tbody tr', { hasText: 'Memphis' }).first().click();
await dlg.waitFor(); await page.waitForTimeout(1800);
const negBtn = dlg.getByRole('button', { name: 'Negotiate with AI' });
await s.snap('01-start-from-a-load', { clip: dlg, marks: [
  [1, dlg.getByText('Planned', { exact: true }).first()],
  [2, negBtn],
  [3, dlg.getByText('Walk-away rate').locator('xpath=../..')],
] });

// 2. the start form
await negBtn.click(); await page.waitForTimeout(1500);
const form = dlg.last();
await page.setViewportSize({ width: 1120, height: 1300 }); await page.waitForTimeout(400);
const money = (l) => form.getByLabel(l, { exact: false }).first();
await money('Broker’s offer').fill('1150'); await page.waitForTimeout(1200);
await page.mouse.move(5, 5);
console.log('START:', (await form.innerText()).replace(/\n+/g, ' | '));
await s.snap('02-start-form', { clip: form, marks: [
  [1, form.getByText('Its rate rules set the walk-away rate').locator('xpath=..')],
  [2, money('Broker’s offer')],
  [3, money('Target')],
  [4, money('Walk-away rate')],
  [5, form.getByRole('radiogroup')],
  [6, form.getByLabel('Rounds')],
  [7, form.getByRole('button', { name: 'Draft the first email' })],
] });
await form.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(500);

// 3. a negotiation that waits for you (seeded)
await s.go('/app/brokers', { wait: 1200 });
await page.locator('tbody tr', { hasText: 'Lone Star Freight Brokerage' }).first().click();
await page.getByRole('heading', { name: 'Payment history' }).waitFor(); await page.waitForTimeout(1200);
await hideFloat();
await page.setViewportSize({ width: 1120, height: 2000 }); await page.waitForTimeout(400);
await page.getByText('Dallas, TX → Little Rock, AR').first().click();
await dlg.waitFor(); await dlg.getByRole('button', { name: 'Approve and send' }).waitFor(); await page.waitForTimeout(800);
const prop = dlg.getByLabel('Waiting for your approval');
const db = await s.box(dlg); const pb = await s.box(prop);
await s.snap('03-email-waiting-for-you', { clip: { x: db.x, y: db.y, w: db.w, h: pb.y + pb.h + 16 - db.y }, pad: 0, marks: [
  [1, dlg.getByText('Needs your review')],
  [2, dlg.locator('dl').first()],
  [3, dlg.getByRole('radiogroup')],
  [4, prop.getByText('Counter at $825')],
  [5, prop.getByRole('button', { name: 'Approve and send' })],
  [6, [prop.getByRole('button', { name: 'Edit' }), prop.getByRole('button', { name: 'Reject' })]],
] });

// 4. the thread, the reply box and the actions
const thread = dlg.getByLabel('Negotiation thread');
const reply = dlg.getByLabel('Broker reply');
await reply.getByRole('textbox').first().fill('Maya, I can come up to $810 if you confirm today. That is my last number on this one.');
await page.mouse.move(5, 5); await page.waitForTimeout(200);
const acts = dlg.getByRole('button', { name: 'Cancel negotiation' });
await s.snap('04-reply-and-actions', { clip: await span(thread, acts, 14), pad: 0, marks: [
  [1, thread],
  [2, reply.getByRole('textbox').first()],
  [3, [reply.getByRole('button', { name: 'Read reply' }), reply.getByRole('button', { name: 'Enter it by hand' })]],
  [4, [dlg.getByLabel('Draft a counter'), dlg.getByRole('button', { name: 'Draft', exact: true })]],
  [5, [dlg.getByRole('button', { name: 'Accept & book' }).last(), acts]],
] });
await reply.getByRole('textbox').first().fill('');

// 5. accept and book (not confirmed)
await dlg.getByRole('button', { name: 'Accept & book' }).last().click(); await page.waitForTimeout(700);
const acc = page.getByRole('dialog', { name: 'Accept and book' }).or(dlg.filter({ hasText: 'Agreed rate' }).last()).last();
console.log('ACCEPT:', (await acc.innerText()).replace(/\n+/g, ' | '));
await acc.getByLabel('Agreed rate').fill('810'); await page.mouse.move(5, 5); await page.waitForTimeout(300);
await s.snap('05-accept-and-book', { clip: acc, pad: 24, marks: [
  [1, acc.getByLabel('Agreed rate')],
  [2, acc.getByText('Email the broker a short confirmation')],
  [3, acc.getByRole('button').last()],
] });
await acc.getByRole('button', { name: 'Cancel' }).click(); await page.waitForTimeout(500);

// 6. limits (not saved)
await dlg.getByRole('button', { name: 'Limits' }).click(); await page.waitForTimeout(700);
const lim = dlg.filter({ hasText: 'Your limits' }).last();
console.log('LIMITS:', (await lim.innerText()).replace(/\n+/g, ' | '));
await s.snap('06-limits', { clip: lim, pad: 24, marks: [
  [1, lim.getByLabel('Target')],
  [2, lim.getByLabel('Walk-away rate')],
  [3, lim.getByLabel('Rounds')],
  [4, lim.getByRole('button', { name: 'Save' })],
] });
await lim.getByRole('button', { name: 'Cancel' }).click();
await s.close();
