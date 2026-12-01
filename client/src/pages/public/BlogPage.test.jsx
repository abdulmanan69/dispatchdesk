import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import BlogPage from './BlogPage.jsx';

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}
const renderAt = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/blog" element={<><BlogPage /><Where /></>} />
      <Route path="/blog/*" element={<><BlogPage /><Where /></>} />
      <Route path="/features/:slug" element={<Where />} />
    </Routes>
  </MemoryRouter>,
);

describe('BlogPage', () => {
  afterEach(() => { delete window.__SSR_BLOG__; vi.unstubAllGlobals(); });

  it('uses the server-rendered page on first load, without fetching', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    window.__SSR_BLOG__ = { path: '/blog/a-post', html: '<article class="blog" data-blog-path="/blog/a-post"><h1>A post</h1><a href="/features/sequences">Sequences</a></article>' };
    renderAt('/blog/a-post');
    expect(screen.getByRole('heading', { name: 'A post' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    // Links inside the post navigate within the app.
    fireEvent.click(screen.getByRole('link', { name: 'Sequences' }));
    expect(screen.getByTestId('where')).toHaveTextContent('/features/sequences');
  });

  it('fetches other pages and follows a redirect for a renamed post', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => ({
      json: async () => (String(url).includes(encodeURIComponent('/blog/old-name'))
        ? { status: 301, redirect: '/blog/new-name' }
        : { status: 200, title: 'New name · DispatchDesk', html: '<div class="blog"><h1>New name</h1></div>' }),
    })));
    renderAt('/blog/old-name');
    expect(await screen.findByRole('heading', { name: 'New name' })).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('/blog/new-name');
    expect(document.title).toBe('New name · DispatchDesk');
  });
});
