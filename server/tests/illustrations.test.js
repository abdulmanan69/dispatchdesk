import { describe, it, expect } from 'vitest';
import { SCENE_KEYS, sceneMarkup, FEATURE_SCENES, HELP_GROUP_SCENES, sceneForSlug, sceneForFeature, sceneForHelp, sceneForAppPath, sceneForEmpty, illustrationHtml } from '../src/content/illustrations/pick.js';
import { HELP_ARTICLES, HELP_GROUPS } from '../src/content/helpArticles.js';
import { FEATURE_BY_SLUG } from '../src/content/featurePages.js';
import { SOLUTION_PAGES } from '../src/content/solutionPages.js';
import { privacyHtml, termsHtml, refundsHtml } from '../src/content/legal.js';

describe('illustrations', () => {
  it('every scene draws, with theme colors only and no numbers that failed to compute', () => {
    expect(SCENE_KEYS.length).toBeGreaterThanOrEqual(20);
    for (const key of SCENE_KEYS) {
      const svg = sceneMarkup(key, `t${key}`);
      expect(svg.length, key).toBeGreaterThan(500);
      expect(svg, key).not.toMatch(/NaN|undefined|Infinity/);
      // Colors come from the --iso-* variables so the picture follows the light and dark theme.
      expect(svg, key).toMatch(/var\(--iso-/);
      expect(svg, key).not.toMatch(/(fill|stroke)="#/);
      expect(svg, key).not.toMatch(/<script|<image|href=/);
    }
  });

  it('two pictures on one page do not share ids', () => {
    const ids = (s) => [...s.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const a = ids(sceneMarkup('leads', 'a'));
    const b = ids(sceneMarkup('leads', 'b'));
    expect(a.length).toBeGreaterThan(0);
    expect(a.filter((x) => b.includes(x))).toEqual([]);
  });

  it('every feature page, help group, help guide and solution page gets a scene that exists', () => {
    for (const slug of Object.keys(FEATURE_BY_SLUG)) {
      expect(FEATURE_SCENES[slug], slug).toBeTruthy();
      expect(SCENE_KEYS, slug).toContain(sceneForFeature(slug));
    }
    for (const g of HELP_GROUPS) expect(SCENE_KEYS, g.key).toContain(HELP_GROUP_SCENES[g.key]);
    for (const a of HELP_ARTICLES) expect(SCENE_KEYS, a.slug).toContain(sceneForHelp(a));
    for (const p of SOLUTION_PAGES) expect(SCENE_KEYS, p.slug).toContain(sceneForSlug(p.slug));
    // The guides do not all end up with the same picture.
    expect(new Set(HELP_ARTICLES.map(sceneForHelp)).size).toBeGreaterThanOrEqual(12);
  });

  it('picks by page and by icon inside the app', () => {
    expect(sceneForAppPath('/app/loads/calculator')).toBe('loads');
    expect(sceneForAppPath('/app/marketplace/new')).toBe('teams');
    expect(sceneForAppPath('/app/carriers/abc')).toBe('leads');
    expect(sceneForAppPath('/app/follow-ups')).toBe('followups');
    expect(sceneForAppPath('/app')).toBe('desk');
    expect(sceneForEmpty('Phone', '/app')).toBe('dialer');
    expect(sceneForEmpty('Receipt', '/app/carriers')).toBe('invoices');
    // The default icon says nothing, so the page decides.
    expect(sceneForEmpty('Inbox', '/app/invoices')).toBe('invoices');
    expect(sceneForEmpty(undefined, '/app/fleet')).toBe('fleet');
  });

  it('an unknown scene falls back to the desk, and the legal pages carry a picture', () => {
    expect(illustrationHtml('nope', 'x')).toBe(illustrationHtml('desk', 'x'));
    expect(illustrationHtml('desk', 'x')).toMatch(/^<svg class="iso" viewBox="0 0 \d+ \d+" aria-hidden="true"/);
    for (const html of [privacyHtml({}), termsHtml({}), refundsHtml({})]) expect(html).toMatch(/<svg class="iso iso-legal"/);
  });
});
