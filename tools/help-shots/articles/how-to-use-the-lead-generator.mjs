// Help Center: How to use the Lead generator. Preview and run answers are fictional fixtures (see _leadsA.mjs).
import { open } from '../lib.mjs';
import { CARRIERS, mock, guard, tall, normal } from './_leadsA.mjs';
const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
const { page, ctx } = s;
await guard(ctx);
const previewItems = CARRIERS.filter((c) => ['TX', 'GA', 'TN'].includes(c.state) && c.tier !== 'C').slice(0, 8);
await mock(ctx, 'POST', /\/api\/lead-generators\/preview$/, {
  items: previewItems, scanned: 200, skipped: 9, belowScore: 31, inactiveAuthority: 14, sharedContact: 6, outOfService: 2, filtered: 0, teamClaimed: 0, suppressed: 0,
  addressMill: 0, linkedInactive: 0, unsafe: 0, exhausted: false, note: null, authorityError: null, source: 'FMCSA Company Census (public)', retrievedAt: new Date().toISOString(),
});
const picks = previewItems;
await mock(ctx, 'POST', /\/api\/lead-generators\/([^/]+\/run|find)$/, {
  run: { id: 'run1', trigger: 'manual', status: 'ok', created: picks.length, scanned: 412, skipped: 9, belowScore: 31, inactiveAuthority: 14,
    exclusions: { sharedContact: 6, outOfService: 2, inactiveAuthority: 14 }, carrierIds: picks.map((_, i) => `demo${i}`),
    message: `Added ${picks.length} new leads. Read 412 carriers this run; the next run continues where this one stopped. Enrolled ${picks.length} in "New authority outreach". 14 skipped: authority not active.` },
  carriers: picks.map((c, i) => ({ id: `demo${i}`, companyName: c.companyName, leadScore: c.score, leadTier: c.tier, leadSignals: c.signals, dotNumber: c.dotNumber,
    city: c.city, state: c.state, fleetSize: c.fleetSize, authorityStatus: 'active', operatingStatus: c.operatingStatus, priority: c.tier === 'A' ? 2 : 1 })),
});

await tall(page, 2000);
await s.go('/app/lead-generator');
const main = page.locator('main');
const cardOf = (name) => page.locator('h3', { hasText: name }).locator('xpath=ancestor::*[contains(@class,"border") and contains(@class,"bg-surface")][1]');
const history = s.card(page.getByRole('heading', { name: 'Run history' }));
await s.snap('01-lead-generator-page', { clip: main, marks: [
  [1, page.getByRole('navigation', { name: 'Carrier sources' })],
  [2, s.card(page.getByRole('heading', { name: 'Quick search' }))],
  [3, page.getByRole('button', { name: 'New generator' })],
  [4, s.card(page.getByText('Leads generated this month'))],
  [5, cardOf('Southeast new MCs')],
  [6, history],
] });

// Find leads: the quick search card (nothing is searched here, the button is only marked).
const find = s.card(page.getByRole('heading', { name: 'Quick search' }));
for (const st of ['GA', 'TN']) await find.getByRole('button', { name: st, exact: true }).click();
await find.getByRole('button', { name: 'Dry van' }).click().catch(() => {});
await page.waitForTimeout(300);
await s.snap('11-find-leads', { clip: find, pad: 20, marks: [
  [1, find.locator('fieldset').filter({ hasText: 'States' }).first()],
  [2, [find.getByLabel('Fleet up to'), find.getByLabel('Has MC authority')]],
  [3, find.getByRole('group', { name: 'Equipment' })],
  [4, find.getByRole('button', { name: 'Find leads' })],
  [5, find.getByRole('button', { name: 'More filters and schedule' })],
] });

// The generator card
const card = cardOf('Southeast new MCs');
await s.snap('07-generator-card', { clip: card, pad: 24, marks: [
  [1, card.locator('dl')],
  [2, card.getByRole('button', { name: 'Edit Southeast new MCs' })],
  [3, card.getByRole('button', { name: 'Delete Southeast new MCs' })],
  [4, card.getByText('Completed').locator('xpath=ancestor::div[1]')],
  [5, card.getByRole('switch').locator('xpath=ancestor::*[self::label or self::div][1]')],
  [6, card.getByRole('button', { name: 'Run now' })],
] });
await s.snap('09-run-history', { clip: history, marks: [
  [1, history.locator('tbody tr').first().locator('td').nth(2)],
  [2, history.locator('tbody tr').first().locator('td').nth(3)],
  [3, [history.locator('tbody tr').first().locator('td').nth(4), history.locator('tbody tr').first().locator('td').nth(5)]],
  [4, history.locator('tbody tr').first().locator('td').nth(6)],
] });

// Delete confirmation
await normal(page);
await page.locator('main').evaluate((m) => m.scrollTo(0, 0));
await card.getByRole('button', { name: 'Delete Southeast new MCs' }).click();
const confirm = page.getByRole('alertdialog').or(page.getByRole('dialog')).first();
await confirm.waitFor();
await page.waitForTimeout(300);
await s.snap('10-delete', { clip: confirm, pad: 40, marks: [[1, confirm.getByRole('button', { name: 'Delete' })], [2, confirm.getByRole('button', { name: 'Cancel' })]] });
await confirm.getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(300);

// New generator dialog
await tall(page, 2600);
await page.getByRole('button', { name: 'New generator' }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await page.waitForTimeout(400);
const playbooks = dlg.locator('fieldset').filter({ hasText: 'Start from playbooks' }).first();
await playbooks.getByRole('button', { name: /New MC launch/ }).click();
const name = dlg.getByRole('textbox', { name: /Name/ });
await name.fill('Georgia and Tennessee new MCs');
const fs = (t) => dlg.locator('fieldset').filter({ has: page.locator('legend', { hasText: t }) }).first();
for (const st of ['GA', 'TN']) await fs('States').getByRole('button', { name: st, exact: true }).click();
const sel = (n) => dlg.getByRole('combobox', { name: n });
await s.pick(sel('Add to prospect list'), /Southeast new authorities/);
await s.pick(sel('Enroll in sequence'), 'New authority outreach');
await dlg.getByRole('switch').click();
await page.waitForTimeout(300);
const top = await s.box(dlg);
const pbBox = await s.box(playbooks); const nameBox = await s.box(name);
await s.snap('02-playbook-and-name', { clip: { x: top.x, y: top.y, w: top.w, h: nameBox.y + nameBox.h + 24 - top.y }, pad: 0, marks: [
  [1, playbooks.locator('div.grid').first()],
  [2, name],
] });
const statesBox = await s.box(fs('States'));
const checks = dlg.getByText('Has a phone number').locator('xpath=ancestor::div[contains(@class,"flex-wrap")][1]');
const checksBox = await s.box(checks);
await s.snap('03-states-cargo-fleet', { clip: { x: top.x, y: statesBox.y - 16, w: top.w, h: checksBox.y + checksBox.h + 16 - (statesBox.y - 16) }, pad: 0, marks: [
  [1, fs('States')],
  [2, fs('Cargo hauled')],
  [3, [sel('Fleet from'), sel('Fleet up to')]],
  [4, [sel('Authority older than'), sel('Authority newer than')]],
  [5, checks],
] });
const more = fs('More filters');
await s.snap('04-more-filters', { clip: more, pad: 20, marks: [
  [1, more.getByRole('button', { name: /^Operation/ })],
  [2, more.getByRole('button', { name: /^Authority and safety/ })],
  [3, more.getByRole('button', { name: /^Insurer/ })],
] });
const delivery = sel('Leads per run').locator('xpath=ancestor::div[contains(@class,"border-t")][1]');
const sched = dlg.getByRole('switch').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
const dBox = await s.box(delivery); const sBox = await s.box(sched);
await s.snap('05-delivery-and-schedule', { clip: { x: top.x, y: dBox.y - 8, w: top.w, h: sBox.y + sBox.h + 20 - (dBox.y - 8) }, pad: 0, marks: [
  [1, sel('Leads per run')],
  [2, sel('Minimum lead score')],
  [3, sel('Pipeline stage')],
  [4, sel('Add to prospect list')],
  [5, sel('Enroll in sequence')],
  [6, sched],
] });
await dlg.getByRole('button', { name: 'Preview matches' }).click();
await dlg.getByText(/^Preview ·/).waitFor();
await page.waitForTimeout(700);
const pv = dlg.getByText(/^Preview ·/).locator('xpath=ancestor::div[contains(@class,"border-t")][1]');
const rows = pv.locator('tbody tr');
const pvBox = await s.box(pv); const dBox2 = await s.box(dlg);
await s.snap('06-preview-matches', { clip: { x: dBox2.x, y: pvBox.y - 8, w: dBox2.w, h: dBox2.y + dBox2.h - (pvBox.y - 8) }, pad: 0, marks: [
  [1, dlg.getByRole('button', { name: 'Preview matches' })],
  [2, dlg.getByText(/scanned ·/)],
  [3, rows.nth(0).locator('td').first()],
  [4, rows.nth(0).getByRole('list')],
  [5, rows.nth(0).getByRole('button', { name: 'Check' })],
  [6, dlg.getByRole('button', { name: 'Create generator' })],
] });
await dlg.getByRole('button', { name: 'Cancel' }).click();
await page.waitForTimeout(300);

// Run now: the result window
await tall(page, 960);
await card.getByRole('button', { name: 'Run now' }).click();
const res = page.getByRole('dialog');
await res.waitFor();
await page.waitForTimeout(600);
const rr = res.locator('tbody tr');
await s.snap('08-run-result', { clip: res, pad: 24, marks: [
  [1, res.getByText(/carriers read ·/).locator('xpath=ancestor::div[1]')],
  [2, res.getByText(/^Added \d+ new leads/)],
  [3, rr.nth(0).locator('td').first()],
  [4, rr.nth(0).locator('td').nth(6)],
  [5, res.getByRole('link', { name: 'Open call queue' }).or(res.getByRole('button', { name: 'Open call queue' })).first()],
  [6, res.getByRole('button', { name: 'Done' })],
] });
await s.close();
