import { api } from './api.js';

/**
 * A partner link is any page address with ?ref=<code>. On arrival the server remembers the partner in a cookie, so a
 * sign-up in this browser is credited to them. The address is then cleaned, so a copied link does not carry the code.
 */
/** Resolves when the partner link of this visit (if any) has been remembered. The sign-up page waits for it. */
export let partnerLinkReady = Promise.resolve();

export function rememberPartnerLink() {
  let code;
  try {
    const url = new URL(window.location.href);
    code = url.searchParams.get('ref');
    if (!code) return;
    url.searchParams.delete('ref');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  } catch { return; }
  if (/^[a-z0-9][a-z0-9-]{1,39}$/i.test(code)) partnerLinkReady = api.post('/api/public/ref', { code }).catch(() => {});
}
