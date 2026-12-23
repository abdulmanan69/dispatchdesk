// Screenshots for /help/how-to-set-up-calling.
//   node tools/help-shots/articles/how-to-set-up-calling.mjs <port> "<raw dir>"
// Nothing is saved except the "Google Voice" choice the demo user already has. The call click only asks the local
// server for the provider link; the link itself (an outside site) is blocked by lib.mjs, so no call is placed.
// Picture 07 (the outside calling hours warning) is taken only when the server gives that warning, which depends on
// the time of day in the carrier's time zone.
import { open } from '../lib.mjs';

const [port, out] = [Number(process.argv[2]), process.argv[3]];
const s = await open({ port, out, viewport: { width: 1120, height: 1250 } });
const { page } = s;
const hideDock = () => page.addStyleTag({ content: '[data-tour="dock"]{display:none!important}' });
const main = page.locator('main');
const card = (title) => s.card(page.getByRole('heading', { name: title, exact: true }));
const fld = (name) => page.locator('main label', { hasText: name }).first().locator('xpath=..');
const radio = (name) => page.getByRole('radio', { name }).locator('xpath=ancestor::label[1]');

await s.go('/app/settings?tab=calling');
await hideDock();
const how = card('How calls are placed');
await page.getByRole('button', { name: 'Show example link' }).click();
await page.waitForTimeout(700);
await s.snap('01-choose-provider', { clip: how, marks: [
  [1, how.locator('fieldset')],
  [2, [how.locator('h3'), how.locator('ol')]],
  [3, page.getByRole('button', { name: 'Show example link' })],
  [4, how.getByRole('status')],
] });
// The tab row, to show where the page is.
await s.snap('02-calling-tab', { clip: { x: 256, y: 56, w: 864, h: 250 }, pad: 0, marks: [
  [1, page.getByRole('tab', { name: 'Calling' })],
] });

await s.go('/app/settings?tab=calling');
await hideDock();
await radio('Custom link').click();
await page.waitForTimeout(300);
await s.snap('03-custom-link', { clip: how, marks: [
  [1, [radio('SIP softphone'), radio('Custom link')]],
  [2, fld('Link template')],
] });

await radio(/Twilio bridge/).click();
await page.waitForTimeout(300);
await s.snap('04-twilio', { clip: how, marks: [
  [1, radio(/Twilio bridge/)],
  [2, [fld('Account SID'), fld('Auth token')]],
  [3, [fld('Caller ID'), fld('Your phone')]],
] });

await radio('Google Voice').click();
await page.waitForTimeout(300);
const auto = card('Automation around each call');
const sw = (text) => auto.getByText(text).locator('xpath=ancestor::div[1]');
const ab = await s.box(auto), sb = await s.box(page.getByRole('button', { name: 'Save calling settings' }));
await s.snap('05-automation', { clip: { x: ab.x, y: ab.y, w: ab.w, h: sb.y + sb.h - ab.y }, marks: [
  [1, sw('Open the log-call form as soon as a call starts')],
  [2, sw('Power dialer: move to the next carrier after you save')],
  [3, sw(/^Warn before calling outside/)],
  [4, sw('Log unanswered and busy calls automatically')],
  [5, page.getByRole('button', { name: 'Save calling settings' })],
] });

// Power dialer: quick choice.
await page.setViewportSize({ width: 1120, height: 900 });
await s.go('/app/dialer');
await hideDock();
await page.waitForTimeout(800);
const session = card('Session');
const hb = await s.box(page.getByRole('heading', { name: 'Power dialer' })), xb = await s.box(session);
await s.snap('06-dial-with', { clip: { x: hb.x, y: hb.y, w: xb.x + xb.w - hb.x, h: xb.y + xb.h - hb.y }, marks: [
  [1, page.getByText('Dial with', { exact: true }).locator('xpath=..')],
  [2, page.getByRole('button', { name: 'More…' })],
  [3, page.getByRole('button', { name: 'Calling setup' })],
] });

// Click to call from a carrier page, then the log-call form.
const cid = await page.evaluate(async () => (await (await fetch('/api/carriers?q=PECAN%20HOLLOW&pageSize=1', { credentials: 'include' })).json()).items[0].id);
await s.go(`/app/carriers/${cid}`);
await page.waitForTimeout(1200);
await hideDock();
const phone = main.getByRole('button', { name: /^Call \(706\) 555-0122/ }).first();
await s.snap('07-click-to-call', { clip: { x: 256, y: 56, w: 864, h: 330 }, pad: 0, marks: [[1, phone], [2, main.getByRole('button', { name: 'Log call', exact: true })]] });
page.on('popup', (p) => p.close().catch(() => {}));
await phone.click();
await page.waitForTimeout(1200);
const anyway = page.getByRole('button', { name: 'Call anyway' });
if (await anyway.count()) {
  const dlg = page.getByRole('dialog').last();
  await s.snap('08-outside-hours', { clip: dlg, pad: 30, marks: [[1, dlg.getByText(/Call anyway\?/)], [2, anyway]] });
  await anyway.click();
  await page.waitForTimeout(1200);
} else console.log('no outside-hours warning at this time of day: 08-outside-hours not retaken');
const log = page.getByRole('dialog').last();
await log.getByRole('button', { name: 'Voicemail' }).click();
await log.getByLabel('Notes').fill('Left a voicemail with my number.');
await page.waitForTimeout(6500); // let the "Opening ..." toast go away, it covers the Save button
await s.snap('09-log-call', { clip: log, pad: 30, marks: [
  [1, log.getByText('Time since you clicked call').locator('xpath=..')],
  [2, log.locator('fieldset')],
  [3, log.getByLabel('Notes')],
  [4, log.getByLabel(/Duration/)],
  [5, [log.getByText('Schedule an automatic follow-up'), log.getByText('Use the timer as the call length')]],
  [6, log.getByRole('button', { name: 'Save call' })],
] });
await log.getByRole('button', { name: 'Cancel' }).click();
await s.close();
