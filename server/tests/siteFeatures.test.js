import { describe, it, expect } from 'vitest';
import { offSectionRedirect } from '../src/lib/siteFeatures.js';

describe('switched-off public sections', () => {
  const off = { marketplace: false, trainingProgram: false };
  const on = { marketplace: true, trainingProgram: true };

  it('redirects the marketplace and its listings home, and training to the features page, when they are off', () => {
    expect(offSectionRedirect('/marketplace', off)).toBe('/');
    expect(offSectionRedirect('/marketplace/', off)).toBe('/');
    expect(offSectionRedirect('/marketplace/abc123', off)).toBe('/');
    expect(offSectionRedirect('/training', off)).toBe('/features');
    expect(offSectionRedirect('/training/', off)).toBe('/features');
  });

  it('serves the pages normally when the sections are on', () => {
    expect(offSectionRedirect('/marketplace', on)).toBeNull();
    expect(offSectionRedirect('/marketplace/abc123', on)).toBeNull();
    expect(offSectionRedirect('/training', on)).toBeNull();
  });

  it('leaves other paths alone', () => {
    expect(offSectionRedirect('/', off)).toBeNull();
    expect(offSectionRedirect('/features/market-map', off)).toBeNull();
    expect(offSectionRedirect('/marketplaces', off)).toBeNull();
    expect(offSectionRedirect('/app/training', off)).toBeNull();
    expect(offSectionRedirect('/training/lesson-1', off)).toBeNull();
  });
});
