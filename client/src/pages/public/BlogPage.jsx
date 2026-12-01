import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * Every /blog page. The server renders the page HTML (server/src/lib/blog.js): on the first load it is already in the
 * document (kept in window.__SSR_BLOG__ by main.jsx); on client-side navigation it comes from GET /api/public/blog.
 * Trusted, escaped server content from Markdown files in the repo. Links inside it navigate within the app.
 */
export default function BlogPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [page, setPage] = useState(() => {
    const ssr = typeof window !== 'undefined' ? window.__SSR_BLOG__ : null;
    return ssr && ssr.path === pathname ? { path: pathname, html: ssr.html } : null;
  });

  useEffect(() => {
    if (page?.path === pathname) return undefined;
    let cancelled = false;
    setPage((p) => (p ? { ...p, loading: true } : p));
    fetch(`/api/public/blog?path=${encodeURIComponent(pathname)}`, { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.redirect) { navigate(data.redirect, { replace: true }); return; }
        if (data.title) document.title = data.title;
        setPage({ path: pathname, html: data.html || '' });
      })
      .catch(() => { if (!cancelled) setPage({ path: pathname, error: true }); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/') || href.endsWith('.xml')) return;
    e.preventDefault();
    navigate(href);
  };

  if (!page || (page.path !== pathname && !page.html)) {
    return <div className="blog blog-loading" aria-busy="true"><div /><div /><div /></div>;
  }
  if (page.error) {
    return <div className="blog blog-index"><header className="blog-hero"><h1>This page could not be loaded</h1><p>Check your connection and refresh to try again.</p></header></div>;
  }
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
  return <div onClick={onClick} className={page.loading ? 'blog-fading' : undefined} dangerouslySetInnerHTML={{ __html: page.html }} />;
}
