// The extension follows the account's look (Settings, Appearance in DispatchDesk): theme and accent color.
// boot.js paints it from localStorage; this module keeps that copy current. The look also sits in
// chrome.storage.local so an open popup, call panel or settings page changes as soon as another one learns of a change.
import { api } from './lib.js';

const KEY = 'dd_look';
const pick = (user) => ({ theme: user?.theme || 'system', accent: user?.accent || 'teal' });

function paint(look) {
  try {
    if (look) localStorage.setItem(KEY, JSON.stringify(look)); else localStorage.removeItem(KEY);
  } catch { /* storage unavailable */ }
  window.ddApplyLook?.();
}

/** Remember the look of the account that `/api/auth/me` returned. */
export async function saveLook(user) {
  if (!user) return;
  const look = pick(user);
  paint(look);
  const { look: old } = await chrome.storage.local.get('look').catch(() => ({}));
  if (old?.theme !== look.theme || old?.accent !== look.accent) await chrome.storage.local.set({ look }).catch(() => {});
}

/** Back to the device theme and the teal accent (the extension was disconnected). */
export async function clearLook() {
  paint(null);
  await chrome.storage.local.remove('look').catch(() => {});
}

/** Ask the app for the current look. Quiet on failure: the last known look stays. */
let last = 0;
export async function refreshLook() {
  if (Date.now() - last < 15000) return;
  last = Date.now();
  try { await saveLook((await api('GET', '/api/auth/me')).user); } catch { /* not connected, or offline */ }
}

/**
 * Keep this page on the account's look: follow changes other extension pages save, and with `poll` ask the app again
 * whenever the page comes back into view (the call panel stays open next to the app for hours).
 */
export function watchLook({ poll = false } = {}) {
  chrome.storage?.onChanged?.addListener((changes, area) => {
    if (area === 'local' && changes.look) paint(changes.look.newValue || null);
  });
  if (!poll) return;
  const check = () => { if (document.visibilityState === 'visible') refreshLook(); };
  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
  setInterval(check, 60000);
}
