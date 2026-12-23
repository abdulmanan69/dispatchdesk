import { describe, it, expect } from 'vitest';
import { HELP_ARTICLES, HELP_BY_SLUG } from '../src/content/helpArticles.js';
import { FEATURE_BY_SLUG } from '../src/content/featurePages.js';
import { FEATURE_GUIDES } from '../src/content/help/featureGuides.js';
import { HELP_SLUGS } from '../src/content/help/slugs.js';
import { featurePageHtml } from '../src/content/featureHtml.js';
import { HELP_FOR_PATH, helpFor } from '../../client/src/helpLinks.js';
import { config } from '../src/config.js';

describe('links into the help center', () => {
  it('the list of published slugs matches the articles (run tools/help-shots/slugs.mjs after adding one)', () => {
    expect([...HELP_SLUGS].sort()).toEqual(HELP_ARTICLES.map((a) => a.slug).sort());
  });

  it('the "?" beside an app page title opens that page\'s guide, and shows only when the guide is published', () => {
    for (const [appPath, slug] of Object.entries(HELP_FOR_PATH)) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      const a = HELP_BY_SLUG[slug];
      expect(helpFor(appPath), appPath).toBe(a ? `/help/${slug}` : null);
      if (a) expect(a.appPath, slug).toBe(appPath);
    }
    expect(helpFor('/app/admin')).toBe(null);
  });

  it('feature pages link to their published guides, by their real titles', () => {
    for (const [feature, guides] of Object.entries(FEATURE_GUIDES)) {
      expect(FEATURE_BY_SLUG[feature], feature).toBeTruthy();
      const html = featurePageHtml(feature, { appUrl: config.appUrl });
      for (const [slug, title] of guides) {
        const a = HELP_BY_SLUG[slug];
        if (a) expect(a.title, `${feature} -> ${slug}`).toBe(title);
        expect(html.includes(`${config.appUrl}/help/${slug}"`), `${feature} -> ${slug}`).toBe(!!a);
      }
    }
  });
});
