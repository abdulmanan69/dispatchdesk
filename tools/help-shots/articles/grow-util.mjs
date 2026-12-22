// Small helpers shared by the Grow capture scripts (kept here so lib.mjs stays untouched).
/** Hides the floating AI / Map buttons, which sit on top of cropped cards. */
export const hideFab = (page) => page.evaluate(() => {
  for (const b of document.querySelectorAll('button,a')) {
    if (!/^(AI|Map)$/.test(b.textContent.trim())) continue;
    let e = b; while (e && getComputedStyle(e).position !== 'fixed') e = e.parentElement;
    if (e) e.style.display = 'none';
  }
});
/** Scrolls the left menu so a menu item is in view. */
export const showNav = async (page, label) => { await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(200); };
export const cardOf = (page) => (title) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).first();
