// Shared helpers for the leadsA Help Center capture scripts (lead generator, Find carriers, Carrier check, New authority).
// FMCSA answers never come from the server here: every route below is answered in the browser with fictional data in
// the shape the server returns, so the local server never calls FMCSA.
import { CARRIERS } from 'file:///D:/dispatch/dispatchdesk-tutorials/demo/carriers.mjs';
export { CARRIERS };

/** Answers `method` requests whose URL matches `re` with JSON (`body` may be a function of the request). */
export async function mock(ctx, method, re, body, status = 200) {
  await ctx.route(re, async (route) => {
    const req = route.request();
    if (req.method() !== method) return route.fallback();
    const json = typeof body === 'function' ? await body(req) : body;
    return route.fulfill({ status: json?.__status || status, contentType: 'application/json', body: JSON.stringify(json) });
  });
}

/** Any other call that would make the local server read FMCSA is refused, so a missing fixture shows up at once. */
export async function guard(ctx) {
  await ctx.route(/\/api\/(discovery\/(search|lookup|save)|carrier-profile\/|authority-kit\/|lead-generators\/(preview|[^/]+\/run))/, (route) => {
    console.log('UNMOCKED FMCSA CALL', route.request().method(), route.request().url());
    return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'not mocked' }) });
  });
}

export const tall = (page, h = 2000) => page.setViewportSize({ width: 1120, height: h });
export const normal = (page) => page.setViewportSize({ width: 1120, height: 860 });
