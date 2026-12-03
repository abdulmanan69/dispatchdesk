import { SOLUTION_SLUGS } from '../../solutionSlugs.js';
import { SOLUTION_PAGES } from '../../../../server/src/content/solutionPages.js';

describe('solution page routes', () => {
  it('the router has a route for every solution page and no others', () => {
    expect([...SOLUTION_SLUGS].sort()).toEqual(SOLUTION_PAGES.map((p) => p.slug).sort());
  });
});
