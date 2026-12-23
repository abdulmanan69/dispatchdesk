// Shared bits for the salesB capture scripts (fixtures and small helpers). Demo copy only.
export const MAILBOX = { '/api/email/accounts': (j) => (j.items?.some((a) => a.status === 'connected') ? j : {
  ...j, items: [{ id: 'demo-mailbox', label: 'Northline Dispatch', fromEmail: 'maya@northline-dispatch.test', fromName: 'Maya Brooks', status: 'connected', isDefault: true, dailyLimit: 200, sentToday: 0, kind: 'smtp' }],
}) };
/** A table row (desktop layout) that holds the text. */
export const row = (page, text) => page.locator('tbody tr', { hasText: text }).first();
export const dialog = (page, name) => page.getByRole('dialog', { name });
/** The Field wrapper (label + control) of a label text inside a scope. */
export const field = (scope, label) => scope.locator('label', { hasText: label }).first().locator('xpath=ancestor::div[contains(@class,"space-y-1")][1]');
/** Makes the window tall enough for a long dialog or card, and puts it back. */
export async function tall(page, h, fn) { await page.setViewportSize({ width: 1120, height: h }); await page.waitForTimeout(350); try { return await fn(); } finally { await page.setViewportSize({ width: 1120, height: 860 }); await page.waitForTimeout(200); } }
/** Hides the floating AI / Map dock (bottom right), which would cover table rows in a screenshot. */
export async function hideDock(page) {
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('button, a')) {
      if (b.textContent.trim() !== 'Map') continue;
      let el = b; while (el && el !== document.body) { if (getComputedStyle(el).position === 'fixed') { el.style.visibility = 'hidden'; break; } el = el.parentElement; }
    }
  });
}
/** Calls the local demo API as the signed-in demo user (same cookies and CSRF header as the app). */
export async function apiCall(page, method, path, body) {
  return page.evaluate(async ([m, p, b]) => {
    const csrf = decodeURIComponent((document.cookie.match(/(?:^|;\s*)dd_csrf=([^;]+)/) || [])[1] || '');
    const res = await fetch(p, { method: m, credentials: 'same-origin', headers: { 'X-CSRF-Token': csrf, ...(b ? { 'Content-Type': 'application/json' } : {}) }, body: b ? JSON.stringify(b) : undefined });
    return res.json().catch(() => null);
  }, [method, path, body || null]);
}
/** Opens a customer's page from the Customers list. */
export async function openCustomer(s, name = 'RED RIVER') {
  await s.go('/app/customers');
  await row(s.page, name).click();
  await s.page.getByRole('tab', { name: 'Overview' }).waitFor();
  await s.page.waitForTimeout(700);
  await hideDock(s.page);
}
