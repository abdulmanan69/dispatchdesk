// How to use the AI dispatcher. The demo copy has no AI provider to call, so every AI answer here is a fictional
// fixture in the shape the server returns (routes/ai.js). No request reaches an AI provider.
// The load numbers come from the app's own calculator (services/ai/loadMath.js), not from the fixture author.
import { start } from './_outreach-lib.mjs';
import { analyzeLoadNumbers } from '../../../server/src/services/ai/loadMath.js';

const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const CONVS = [
  { id: 'c1', title: 'How do I handle "I already have a dispatcher" from a carrier?', updatedAt: ago(12), _count: { messages: 2 } },
  { id: 'c2', title: 'What should I check on a COI before booking?', updatedAt: ago(60 * 26), _count: { messages: 4 } },
  { id: 'c3', title: 'Tool: Email drafts', updatedAt: ago(60 * 50), _count: { messages: 6 } },
  { id: 'c4', title: 'Tool: Load analysis', updatedAt: ago(60 * 75), _count: { messages: 2 } },
];
const C1 = { conversation: CONVS[0], messages: [
  { id: 'm1', conversationId: 'c1', role: 'user', content: 'How do I handle "I already have a dispatcher" from a carrier?', sources: [], createdAt: ago(13) },
  { id: 'm2', conversationId: 'c1', role: 'assistant', createdAt: ago(12), content: 'Do not argue with it. Agree, then ask one question that shows the gap.\n\n**Three things you can say**\n\n1. "That is good to hear. How many days did your truck sit last month?" [1]\n2. "I am not asking you to switch. Keep my number for the week your dispatcher has nothing out of your lane."\n3. "Fair enough. What would a dispatcher have to do better for you to try a second one on one truck?"\n\n**Then stop talking.** If the answer is still no, ask if you may check back in 30 days and log a follow-up [2].',
    sources: [{ kind: 'knowledge', title: 'Cold call openers', date: '2026-11-14' }, { kind: 'knowledge', title: 'Carrier packet checklist', date: '2026-11-10' }] },
] };
const EMAIL = { aiGenerated: true, subject: 'Reefer loads out of Georgia for Riverbend Reefer', body: 'Hi Hannah,\n\nI am a truck dispatcher who works with small reefer fleets in the Southeast. I find the loads, negotiate the rate with the broker and handle the paperwork, so your drivers can stay on the road.\n\nYou choose the lanes and you approve every load before I book it.\n\nDo you have 10 minutes this week to tell me which lanes you like out of Dalton?' };
const SCRIPT = { script: '## Opener (first 15 seconds)\n\n"Hi, is this the owner of the truck? My name is Maya, I am a truck dispatcher. I will be quick: do you have two minutes?"\n\n## Qualifying questions\n\n- What equipment do you run, and how many trucks?\n- Which lanes do you like, and where do you not go?\n- Where do your loads come from today?\n\n## Value pitch\n\n"I find the loads, call the brokers and do the paperwork. You approve every load before it is booked."\n\n## Close\n\n"Can I send you my agreement today and call you tomorrow at 10?"' };
const OBJ = { answer: '1. "I understand. What does your dispatcher charge, and what do you get for it? I will tell you plainly if I cannot do better."\n2. "My fee only applies to loads you approve. If a load does not pay enough, you say no and it costs you nothing."\n3. "Try me on one truck for two weeks and compare what is left after the fee."\n\n**Question to keep it going:** "What would you want a dispatcher to take off your plate first?"' };
const LOAD_IN = { origin: 'Dallas, TX', destination: 'Atlanta, GA', equipment: 'Reefer', rate: 2450, loadedMiles: 781, deadheadMiles: 62, mpg: 6.5, fuelPricePerGallon: 3.89, dispatchFeePercent: 8 };
const LOAD = { numbers: analyzeLoadNumbers(LOAD_IN), commentary: '**Workable, with one thing to push on.**\n\n- The deadhead is low, so the all-in rate per mile stays close to the loaded rate.\n- Fuel is the biggest cost here. Check the diesel price on the route before you accept.\n- Ask the broker about detention terms and whether the delivery has an appointment.\n\nI do not know today\'s market rate for this lane. Check it on your rate tool before you counter.' };

const s = await start({ email: 'maya.16@northline-dispatch.test' });
const { page, content, fit, blur, tall } = s;
const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
await page.route(/\/api\/ai\//, (route) => {
  const u = new URL(route.request().url()); const m = route.request().method(); const p = u.pathname;
  if (m === 'GET' && p === '/api/ai/conversations') return json(route, { items: CONVS });
  if (m === 'GET' && p === '/api/ai/conversations/c1') return json(route, C1);
  if (m === 'POST' && p === '/api/ai/draft-email') return json(route, EMAIL);
  if (m === 'POST' && p === '/api/ai/call-script') return json(route, SCRIPT);
  if (m === 'POST' && p === '/api/ai/objection') return json(route, OBJ);
  if (m === 'POST' && p === '/api/ai/analyze-load') return json(route, LOAD);
  return route.fallback();
});

await s.go('/app/ai');
const tabBtn = (n) => page.getByRole('tab', { name: n, exact: true });
await tabBtn('Chat').waitFor();
// the chat card is 70% of the window tall: a tall window keeps the floating AI/Map dock below the crop
await tall(1250); await page.waitForTimeout(300);
const header = page.locator('main h1').first().locator('xpath=ancestor::div[.//a or .//button][1]');
const form = page.locator('main form').last();
await s.snap('01-ai-dispatcher-page', { clip: content, marks: [
  [1, page.getByText('Using your own key', { exact: true })],
  [2, page.getByRole('link', { name: /Knowledge base \(/ })],
  [3, [tabBtn('Chat'), tabBtn('Load analysis')]],
  [4, page.getByRole('heading', { name: 'Conversations' }).locator('xpath=ancestor::section[1]')],
  [5, page.getByRole('button', { name: /^Write a 30-second cold call opener/ }).locator('xpath=..')],
  [6, form],
] });

await page.getByRole('button', { name: /^How do I handle "I already have a dispatcher" from a carrier\?/ }).first().click();
await page.getByText('Three things you can say').waitFor();
await page.waitForTimeout(700);
const answer = page.getByText('Three things you can say').locator('xpath=ancestor::div[contains(@class,"rounded-lg")][1]');
await s.snap('02-chat-answer', { clip: content, marks: [
  [1, page.locator('main p.whitespace-pre-wrap').first()],
  [2, answer],
  [3, answer.getByText('Cold call openers').locator('xpath=ancestor::div[1]')],
  [4, answer.getByRole('button', { name: 'Copy' })],
  [5, [form.getByRole('switch').first(), form.getByText(/Web research/)], { pad: 6 }],
  [6, form.getByRole('button', { name: 'Send' })],
] });

const fld = (label) => page.locator('main').getByText(label, { exact: true }).locator('xpath=ancestor::div[.//*[@role="combobox"] or .//input or .//textarea][1]');
// email drafts
await tabBtn('Email drafts').click();
await fld('Details').locator('textarea').fill('Two reefer trucks in Dalton, GA. Lanes to Florida and Texas. First contact after a phone call.');
await page.getByRole('button', { name: 'Draft email' }).click();
await page.getByText('Subject:').waitFor(); await blur(); await page.waitForTimeout(300);
await fit();
const result = () => page.locator('main div.mt-4.rounded-md').last();
await s.snap('03-email-drafts', { clip: content, marks: [
  [1, tabBtn('Email drafts')],
  [2, [fld('Purpose').getByRole('combobox'), fld('Tone').getByRole('combobox')]],
  [3, fld('Details').locator('textarea')],
  [4, page.getByRole('button', { name: 'Draft email' })],
  [5, result()],
  [6, [page.getByRole('button', { name: 'Copy' }), page.getByRole('link', { name: 'Open composer' })]],
] });

// call scripts
await tabBtn('Call scripts').click();
await page.getByPlaceholder('e.g. 2-truck reefer fleet in GA').fill('2-truck reefer fleet in GA, owner drives one truck');
await page.getByRole('button', { name: 'Generate script' }).click();
await page.getByText('Qualifying questions').waitFor(); await blur(); await page.waitForTimeout(300);
await fit();
await s.snap('04-call-scripts', { clip: content, marks: [
  [1, tabBtn('Call scripts')],
  [2, fld('Scenario').getByRole('combobox')],
  [3, page.getByPlaceholder('e.g. 2-truck reefer fleet in GA')],
  [4, page.getByRole('button', { name: 'Generate script' })],
  [5, result()],
] });

// objections
await tabBtn('Objections').click();
await page.getByRole('button', { name: 'Your percentage is too high.' }).click();
await page.getByRole('button', { name: 'Get responses' }).click();
await page.getByText('Question to keep it going').waitFor(); await blur(); await page.waitForTimeout(300);
await fit();
await s.snap('05-objections', { clip: content, marks: [
  [1, tabBtn('Objections')],
  [2, fld('What did the carrier say?').locator('input')],
  [3, page.getByRole('button', { name: 'I already have a dispatcher.' }).locator('xpath=..')],
  [4, page.getByRole('button', { name: 'Get responses' })],
  [5, result()],
] });

// load analysis
await tabBtn('Load analysis').click();
await page.getByPlaceholder('Dallas, TX').fill(LOAD_IN.origin);
await page.getByPlaceholder('Atlanta, GA').fill(LOAD_IN.destination);
await s.pick(fld('Equipment').getByRole('combobox'), 'Reefer');
const NUMS = ['Total rate ($)', 'Loaded miles', 'Deadhead miles', 'Truck MPG', 'Diesel $/gal', 'Dispatch fee %'];
const num = (label, v) => page.locator('main input[type=number]').nth(NUMS.indexOf(label)).fill(String(v));
await num('Total rate ($)', LOAD_IN.rate); await num('Loaded miles', LOAD_IN.loadedMiles); await num('Deadhead miles', LOAD_IN.deadheadMiles);
await num('Truck MPG', LOAD_IN.mpg); await num('Diesel $/gal', LOAD_IN.fuelPricePerGallon); await num('Dispatch fee %', LOAD_IN.dispatchFeePercent);
await page.getByRole('button', { name: 'Analyze load' }).click();
await page.getByText('Numbers are calculated exactly', { exact: false }).waitFor(); await blur(); await page.waitForTimeout(300);
await fit();
await s.snap('06-load-analysis', { clip: content, marks: [
  [1, tabBtn('Load analysis')],
  [2, page.getByPlaceholder('Dallas, TX').locator('xpath=ancestor::div[contains(@class,"grid")][1]')],
  [3, page.getByRole('button', { name: 'Analyze load' })],
  [4, page.getByText('Rate / loaded mile').locator('xpath=ancestor::div[contains(@class,"grid")][1]')],
  [5, page.getByText('Numbers are calculated exactly', { exact: false })],
  [6, page.getByText('Workable, with one thing to push on.').locator('xpath=ancestor::div[1]')],
] });
await s.close();

// AI is off: the main demo user has no key and the local server has no platform AI
const o = await start();
await o.go('/app/ai');
await o.page.getByText('AI is off', { exact: true }).waitFor();
await o.fit();
await o.snap('07-ai-is-off', { clip: o.content, marks: [
  [1, o.page.getByText('AI is off', { exact: true }).locator('xpath=..')],
  [2, o.page.getByRole('link', { name: 'Add your own key' })],
  [3, o.page.getByRole('link', { name: 'upload knowledge documents' })],
] });
await o.close();
