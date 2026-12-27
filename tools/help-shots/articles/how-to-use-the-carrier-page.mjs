// Help article: How to use a carrier's page. Demo data: _leadsB-seed.mjs (hero carrier, fictional).
// Read-only: nothing is saved. FMCSA data comes from the fictional fixture in _leadsB-fmcsa.json.
import { openB, HERO } from './_leadsB.mjs';
const s = await openB({ port: Number(process.argv[2]), out: process.argv[3], viewport: { width: 1120, height: 3400 } });
const { page } = s;
const main = page.locator('main');
const id = await s.carrierId(HERO.name);
const hide = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const cardOf = (title) => main.locator('section').filter({ has: page.locator(`xpath=./header/h2[normalize-space()="${title}"]`) }).first();
const union = async (...locs) => {
  const bs = []; for (const l of locs) { const b = await (l.first ? l.first() : l).boundingBox(); if (b) bs.push(b); }
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.width)) - x, h: Math.max(...bs.map((b) => b.y + b.height)) - y };
};
const tablist = main.getByRole('tablist').first();
const tab = async (t) => { await s.go(`/app/carriers/${id}?tab=${t}`); await hide(); await page.waitForTimeout(600); };
const btn = (name) => main.getByRole('button', { name, exact: true });

// 01 header, stage bar, next step
await page.setViewportSize({ width: 1440, height: 3400 }); // wide enough for the header card to sit on one row
await tab('overview');
const stageBar = main.getByRole('navigation', { name: 'Pipeline stage' });
const next = main.getByRole('region', { name: 'Next step' });
const h1 = main.getByRole('heading', { level: 1 });
await s.snap('01-header', { clip: await union(main.getByRole('link', { name: 'Carrier list' }), next, btn('More')), pad: 14, marks: [
  [1, [main.getByText('MC-2132085').first(), main.getByText('5826431').first()]],
  [2, main.getByText(/local/).first().locator('xpath=ancestor-or-self::span[contains(@class,"border")][1]')],
  [null, main.getByText('No red flags').first().locator('xpath=ancestor-or-self::*[self::button or self::span][1]')],
  [3, main.getByLabel('Lead score')],
  [4, [main.getByRole('button', { name: /^Call \(/ }), btn('More')]],
  [5, main.locator('dl').filter({ hasText: 'Calls logged' }).first()],
  [6, stageBar],
  [7, next],
] });

// 02 More menu
await btn('More').click();
const menu = page.getByRole('menu');
await menu.waitFor(); await page.waitForTimeout(300);
await s.snap('02-more-menu', { clip: await union(h1.locator('xpath=ancestor::div[contains(@class,"rounded-2xl")][1]'), menu), pad: 14, marks: [
  [1, btn('More')],
  [2, menu],
] });
await page.keyboard.press('Escape');
await page.setViewportSize({ width: 1120, height: 3400 });
await page.waitForTimeout(400);

// 03 Contact card
const contact = cardOf('Contact');
await s.snap('03-contact-card', { clip: contact, marks: [
  [1, contact.getByText('Phone', { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]')],
  [2, contact.getByText('Email', { exact: true }).first().locator('xpath=ancestor::div[contains(@class,"border")][1]')],
  [3, contact.getByText('Add second phone')],
  [4, contact.getByText('USDOT', { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]')],
  [5, contact.getByText('Time zone', { exact: true }).locator('xpath=ancestor::div[contains(@class,"border")][1]')],
] });

// 04 Company, Opportunity, Tags
const company = cardOf('Company'), opp = cardOf('Opportunity'), tags = cardOf('Tags');
await s.snap('04-company-opportunity-tags', { clip: await union(company, tags), marks: [
  [1, company.getByRole('button', { name: 'Update from FMCSA' })],
  [2, company.locator('xpath=./div')],
  [3, opp],
  [4, tags],
] });

// 05 Diesel and Activity history
const act = main.locator('section').filter({ hasText: 'Activity history' }).filter({ hasText: 'Log a call, email, or text' }).last();
const diesel = main.getByText(/^Diesel · /).locator('xpath=ancestor::*[contains(@class,"border")][1]');
await s.snap('05-activity-history', { clip: await union(diesel, act), marks: [
  [1, diesel],
  [2, main.getByRole('tablist', { name: 'Activity type' })],
  [3, act.getByText('Log a call, email, or text')],
  [4, act.getByText(/Email to MESQUITE/).locator('xpath=ancestor::li[1]')],
] });

// 06 side cards
const resources = cardOf('Resources'), win = cardOf('Call window'), pipe = cardOf('Pipeline'), consent = cardOf('Calls and texts consent');
const agr = main.getByText('Dispatch agreement', { exact: true });
await page.waitForTimeout(1200);
await s.snap('06-side-cards', { clip: await union(resources, consent), marks: [
  [1, resources],
  [2, win],
  [3, pipe],
  [4, [agr, main.getByRole('button', { name: 'Send agreement', exact: true }), main.getByText(/No agreement links yet/)]],
  [5, consent],
] });

// 07 FMCSA profile
await tab('fmcsa');
const sections = main.getByRole('navigation', { name: 'Profile sections' });
await main.getByText('No red flags').last().waitFor();
const summary = main.getByRole('button', { name: 'Refresh' }).locator('xpath=ancestor::*[contains(@class,"border") and contains(@class,"rounded")][1]');
await s.snap('07-fmcsa-profile', { clip: await union(tablist, summary), marks: [
  [1, tablist.getByRole('tab', { name: /FMCSA profile/ })],
  [2, sections],
  [3, main.getByRole('list', { name: 'Vetting checklist' })],
  [4, main.getByRole('button', { name: 'Refresh' })],
] });

// 08 Contacts
await tab('contacts');
let card = cardOf('Contacts');
await s.snap('08-contacts', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('button', { name: 'Add contact' })],
  [2, card.getByText('Primary', { exact: true })],
  [3, [card.getByRole('button', { name: 'Edit contact' }).first(), card.getByRole('button', { name: 'Delete contact' }).first()]],
] });

// 09 Notes
await tab('notes');
card = cardOf('Notes');
await s.snap('09-notes', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('textbox', { name: 'New note' })],
  [2, card.getByRole('button', { name: 'Add note' })],
  [3, [card.getByRole('button', { name: 'Unpin note' }).first(), card.getByRole('button', { name: 'Delete note' }).first()]],
] });

// 10 Calls
await tab('calls');
card = cardOf('Call history');
await s.snap('10-calls', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('button', { name: 'Log call' })],
  [2, card.getByText('Interested', { exact: true }).first()],
] });

// 11 Emails
await tab('emails');
card = cardOf('Emails');
await s.snap('11-emails', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('button', { name: 'Compose' })],
  [2, card.getByRole('button', { name: 'Mark replied' }).first()],
  [3, card.getByText('Replied', { exact: true }).first()],
] });

// 12 Follow-ups
await tab('followups');
card = cardOf('Follow-ups');
await s.snap('12-follow-ups', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('button', { name: 'Schedule' })],
  [2, card.getByRole('button', { name: 'Done', exact: true }).first()],
  [3, [card.getByRole('button', { name: 'Edit follow-up' }).first(), card.getByRole('button', { name: 'Delete follow-up' }).first()]],
] });

// 13 Documents
await tab('documents');
const choose = main.getByRole('button', { name: 'Choose files' });
const lastDoc = main.getByText('W-9 Mesquite Flats Transport.pdf');
await s.snap('13-documents', { clip: await union(tablist, choose, lastDoc.locator('xpath=ancestor::li[1]')), marks: [
  [1, choose],
  [2, main.getByText('Certificate of insurance 2026.pdf').locator('xpath=ancestor::li[1]')],
  [3, [main.getByRole('button', { name: 'Download' }).first(), main.getByRole('button', { name: 'Delete', exact: true }).first()]],
] });

// 14 Sequences
await tab('sequences');
card = cardOf('Sequences');
await s.snap('14-sequences', { clip: await union(tablist, card), marks: [
  [1, card.getByRole('button', { name: 'Enroll' })],
  [2, card.getByText('New authority outreach')],
  [3, [card.getByRole('button', { name: /Mark step done|Skip step/ }).first(), card.getByRole('button', { name: 'Stop' })]],
] });

// 15 Activity
await tab('activity');
card = cardOf('Activity');
const cb = await union(tablist, card);
await s.snap('15-activity', { clip: { ...cb, h: Math.min(cb.h, 520) }, marks: [
  [1, card.locator('li, tr').filter({ hasText: 'Moved MESQUITE' }).first()],
] });
await s.close();
