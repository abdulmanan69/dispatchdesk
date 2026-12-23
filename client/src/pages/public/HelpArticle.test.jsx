import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import HelpArticle from './HelpArticle.jsx';
import HelpHub from './HelpHub.jsx';
import { HELP_ARTICLES, helpImages } from '../../../../server/src/content/helpArticles.js';

vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => ({ user: null }) }));

const at = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/help" element={<HelpHub />} />
      <Route path="/help/:slug" element={<HelpArticle />} />
    </Routes>
  </MemoryRouter>,
);

describe('help article page', () => {
  it('shows the title, every step and every screenshot with its size and alt text', () => {
    for (const a of HELP_ARTICLES) {
      const { unmount } = at(`/help/${a.slug}`);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(a.title);
      expect(document.title).toBe(`${a.title} | DispatchDesk Help`);
      expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
      for (const [i, s] of a.steps.entries()) expect(document.getElementById(`step-${i + 1}-title`).textContent).toContain(s.title);
      const imgs = [...document.querySelectorAll('article img')];
      const want = helpImages(a);
      expect(imgs.length).toBe(want.length);
      imgs.forEach((el, i) => {
        expect(el.getAttribute('src')).toBe(want[i].src);
        expect(el.getAttribute('alt')).toBe(want[i].alt);
        expect(el.getAttribute('width')).toBe(String(want[i].w));
        expect(el.getAttribute('height')).toBe(String(want[i].h));
        expect(el.getAttribute('loading')).toBe(i === 0 ? 'eager' : 'lazy');
      });
      expect(document.body.textContent).not.toContain('**');
      expect(screen.getByRole('heading', { name: 'Good to know' })).toBeTruthy();
      unmount();
    }
  }, 60000); // renders every article, so it needs more than the default 5 seconds

  it('shows the not-found page for an unknown article', () => {
    at('/help/no-such-article');
    expect(document.querySelector('article')).toBeNull();
  });
});

describe('help hub', () => {
  it('lists every article and filters them by the search words', () => {
    at('/help');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Help Center');
    for (const a of HELP_ARTICLES) expect(screen.getByRole('link', { name: new RegExp(a.title) })).toBeTruthy();
    const box = screen.getByRole('searchbox');
    fireEvent.change(box, { target: { value: 'zzzz-nothing' } });
    expect(screen.queryByRole('link', { name: new RegExp(HELP_ARTICLES[0].title) })).toBeNull();
    expect(screen.getByText(/No articles match/)).toBeTruthy();
    fireEvent.change(box, { target: { value: HELP_ARTICLES[0].title.split(' ').at(-1) } });
    expect(screen.getByRole('link', { name: new RegExp(HELP_ARTICLES[0].title) })).toBeTruthy();
  });
});
