import { describe, it, expect } from 'vitest';
import { HELP_BY_SLUG } from '../src/content/helpArticles.js';
import { FEATURE_PAGES, FEATURE_BY_SLUG } from '../src/content/featurePages.js';
import { FEATURE_GUIDES } from '../src/content/help/featureGuides.js';
import { featurePageHtml } from '../src/content/featureHtml.js';
import { HELP_FOR_PATH } from '../../client/src/helpLinks.js';
import { config } from '../src/config.js';

describe('links into the help center', () => {
  it('the "?" beside each app page title points at an article that exists and names that page', () => {
    for (const [appPath, slug] of Object.entries(HELP_FOR_PATH)) {
      expect(HELP_BY_SLUG[slug], `${appPath} -> ${slug}`).toBeTruthy();
      expect(HELP_BY_SLUG[slug].appPath, slug).toBe(appPath);
    }
  });

  it('every feature page links to its guides, by their real titles', () => {
    for (const f of FEATURE_PAGES) {
      const guides = FEATURE_GUIDES[f.slug];
      expect(guides?.length, f.slug).toBeGreaterThanOrEqual(1);
      const html = featurePageHtml(f.slug, { appUrl: config.appUrl });
      for (const [slug, title] of guides) {
        expect(HELP_BY_SLUG[slug]?.title, `${f.slug} -> ${slug}`).toBe(title);
        expect(html).toContain(`${config.appUrl}/help/${slug}`);
      }
    }
    for (const k of Object.keys(FEATURE_GUIDES)) expect(FEATURE_BY_SLUG[k], k).toBeTruthy();
  });
});
