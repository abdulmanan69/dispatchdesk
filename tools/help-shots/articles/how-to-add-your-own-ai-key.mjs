// How to add your own AI key. No key is ever typed: the API key field stays empty in every picture.
// Nothing is saved or removed (changes are blocked by _outreach-lib). The Test answer is a fictional fixture in the
// shape of POST /api/ai-settings/test (routes/aiSettings.js): { ok, message, model, testedAt }.
import { start } from './_outreach-lib.mjs';

async function open(email) {
  const s = await start(email ? { email } : {});
  await s.go('/app/settings?tab=ai');
  const card = s.page.getByRole('heading', { name: 'AI', exact: true }).locator('xpath=ancestor::section[1]');
  await card.waitFor();
  await s.fit();
  const fld = (label) => card.getByText(label, { exact: true }).locator('xpath=ancestor::div[.//*[@role="combobox"] or .//input][1]');
  return { ...s, card, fld };
}

{ // no key yet: the main demo user
  const s = await open();
  const { page, card, fld, content } = s;
  await s.snap('01-settings-ai', { clip: content, marks: [
    [1, page.getByRole('tab', { name: 'AI', exact: true })],
    [2, card.getByText(/^(AI is off|Using DispatchDesk AI|Using your own key)$/)],
    [3, card.locator('p.text-xs').first()],
    [4, card.locator('form')],
  ] });

  const prov = fld('Provider').getByRole('combobox');
  await prov.click();
  const list = page.getByRole('listbox').last(); await list.waitFor(); await page.waitForTimeout(300);
  const a = await s.box(card); const b = await s.box(list);
  const y = a.y - 14; const bottom = Math.max(a.y + a.h, b.y + b.h) + 14;
  await s.snap('02-choose-provider', { clip: { x: a.x - 14, y, w: a.w + 28, h: bottom - y }, marks: [[1, prov], [2, list]] });
  await page.keyboard.press('Escape');

  await s.pick(prov, 'Claude by Anthropic');
  await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(300);
  await s.snap('03-claude-key', { clip: card, pad: 14, marks: [
    [1, prov],
    [2, fld('Model').locator('input')],
    [3, fld('API key').locator('input')],
    [4, card.getByRole('button', { name: 'Test', exact: true })],
    [5, card.getByRole('button', { name: 'Save', exact: true })],
  ] });

  await s.pick(prov, 'Groq');
  await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(300);
  await s.fit();
  await s.snap('04-openai-compatible-provider', { clip: card, pad: 14, marks: [
    [1, prov],
    [2, fld('Model').locator('input')],
    [3, fld('Base URL').locator('input')],
    [4, fld('API key').locator('input')],
  ] });
  await s.close();
}

{ // a saved key: the demo user who has one
  const s = await open('maya.16@northline-dispatch.test');
  const { page, card, fld } = s;
  await page.route(/\/api\/ai-settings\/test/, (route) => route.fulfill({ status: 200, contentType: 'application/json',
    body: JSON.stringify({ ok: true, message: 'Connected to the OpenAI-compatible provider. Model gpt-4o-mini answered.', model: 'gpt-4o-mini', testedAt: new Date().toISOString() }) }));
  await card.getByRole('button', { name: 'Test', exact: true }).click();
  await card.getByRole('status').waitFor(); await page.waitForTimeout(300);
  await s.fit();
  await s.snap('05-saved-key', { clip: card, pad: 14, marks: [
    [1, card.getByText('Using your own key', { exact: true })],
    [2, fld('API key').locator('input')],
    [3, card.getByRole('button', { name: 'Test', exact: true })],
    [4, card.getByRole('status')],
    [5, card.getByRole('button', { name: 'Remove' })],
  ] });
  await card.getByRole('button', { name: 'Remove' }).click();
  const q = s.dialog(); await q.waitFor(); await page.waitForTimeout(300);
  await s.snap('06-remove-key', { clip: q, pad: 30, marks: [[1, q.locator('p').first()], [2, q.getByRole('button', { name: 'Remove' })]] });
  await q.getByRole('button', { name: 'Cancel' }).click();
  await s.close();
}
