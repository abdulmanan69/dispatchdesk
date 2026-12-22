// Shared by the Outreach batch capture scripts (not an article). Wraps ../lib.mjs with:
//  - fit(): makes the window just taller than the page content, so the floating AI/Map dock sits below the crop;
//  - content: the page's own content box (use it as the clip);
//  - a guard that blocks every request that would send email, test a real mailbox or call an AI provider.
import { open } from '../lib.mjs';
export async function start(opts = {}) {
  const s = await open({ port: Number(process.argv[2]), out: process.argv[3], ...opts });
  const { page } = s;
  const BLOCK = /\/api\/(email\/messages|email\/review|email\/accounts|email\/oauth|ai\/|ai-settings|public\/unsubscribe)/;
  await page.route(BLOCK, (route) => (route.request().method() === 'GET' ? route.fallback() : route.abort()));
  const main = page.locator('main');
  const content = main.locator('> div').first();
  const tall = (h, w = 1120) => page.setViewportSize({ width: w, height: h });
  async function fit(w = 1120, extra = 130) {
    await tall(700, w); await page.waitForTimeout(150);
    const h = await content.evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    await tall(Math.ceil(h) + extra, w); await page.waitForTimeout(250);
  }
  const blur = () => page.evaluate(() => document.activeElement?.blur());
  const tab = (name) => page.getByRole('tab', { name, exact: true });
  const section = (loc) => loc.locator('xpath=ancestor::section[1]');
  const dialog = () => page.getByRole('dialog').last();
  return { ...s, main, content, tall, fit, blur, tab, section, dialog };
}
