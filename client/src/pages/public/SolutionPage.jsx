import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui.jsx';
import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import { NotFound } from '../../context/routes.jsx';
import { Chip, CtaBand } from './sections.jsx';
import { areaBySlug } from './featureIcons.js';
import Faq from './Faq.jsx';
import Illustration from '../../components/Illustration.jsx';
import { sceneForSlug } from '../../../../server/src/content/illustrations/pick.js';

import { SOLUTION_BY_SLUG } from '../../../../server/src/content/solutionPages.js';

const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
/** Text with [label](/path) site links as router links. */
function Rich({ text }) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(text.slice(last, m.index));
    out.push(<Link key={m.index} to={m[2]} className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** One solution page at /<slug> (server/src/content/solutionPages.js): an audience or job, and the features that do it. */
export default function SolutionPage() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const p = SOLUTION_BY_SLUG[pathname.replace(/^\/+|\/+$/g, '')];
  const guideSlugs = p?.guides || [];
  const guides = useQuery({
    queryKey: ['blog-live', guideSlugs.join(',')],
    queryFn: () => api.get(`/api/public/blog/live?slugs=${encodeURIComponent(guideSlugs.join(','))}`),
    enabled: guideSlugs.length > 0,
    staleTime: 5 * 60_000,
  });
  useEffect(() => { if (p) document.title = `${p.seoTitle} · DispatchDesk`; }, [p]);
  if (!p) return <NotFound />;

  const parent = p.parent ? SOLUTION_BY_SLUG[p.parent] : null;
  const trail = [{ name: 'Home', path: '/' }, ...(parent ? [{ name: parent.label, path: `/${parent.slug}` }] : []), { name: p.label, path: `/${p.slug}` }];
  const features = p.features.map(areaBySlug).filter(Boolean);
  const related = (p.related || []).map((r) => SOLUTION_BY_SLUG[r]).filter(Boolean);
  const liveGuides = guideSlugs.map((g) => guides.data?.items?.find((x) => x.slug === g)).filter(Boolean);

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <div aria-hidden className="pub-hero-bg absolute inset-0 -z-10" />
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 lg:pb-16">
          <Breadcrumbs trail={trail} />
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,48rem)_minmax(0,1fr)]">
          <div>
            <p className="text-[13px] font-semibold text-c-teal">{p.eyebrow}</p>
            <h1 className="mt-3 text-[34px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[46px]">{p.h1}</h1>
            <p className="mt-5 text-[18px] leading-8 text-fg-2">{p.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" to={user ? '/app' : '/register'}>{user ? 'Open your desk' : 'Start free trial'}</Button>
              <Button size="lg" variant="secondary" to="/features">See all features</Button>
            </div>
            <p className="mt-3 text-sm text-muted">14 days of every Pro feature, no card needed.</p>
          </div>
          <Illustration scene={sceneForSlug(p.slug)} className="mx-auto w-full max-w-[300px] lg:mr-0" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {p.outcomes.map((o) => (
            <li key={o.title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-c-green-soft text-c-green"><Check className="size-4" aria-hidden /></span>
              <h2 className="mt-4 text-[15px] font-semibold text-fg">{o.title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-fg-2">{o.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 max-w-3xl space-y-12">
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-fg">{s.heading}</h2>
              {(s.paragraphs || []).map((t) => <p key={t} className="mt-4 text-[17px] leading-8 text-fg-2"><Rich text={t} /></p>)}
              {s.bullets?.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {s.bullets.map((b) => <li key={b} className="flex gap-3 text-[16px] leading-7 text-fg-2"><Check className="mt-1.5 size-4 shrink-0 text-c-green" aria-hidden /><span><Rich text={b} /></span></li>)}
                </ul>
              )}
            </section>
          ))}
        </div>

        <section aria-labelledby="features" className="mt-16">
          <h2 id="features" className="text-[24px] font-semibold tracking-[-0.02em] text-fg">The features behind it</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Link key={f.slug} to={`/features/${f.slug}`} className="group rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                <Chip icon={f.icon} hue={f.hue} />
                <h3 className="mt-4 text-[15px] font-semibold text-fg">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-fg-2">{f.text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand-700 dark:text-brand-300">How it works<ArrowRight className="size-3.5" aria-hidden /></span>
              </Link>
            ))}
          </div>
        </section>

        {liveGuides.length > 0 && (
          <section aria-labelledby="guides" className="mt-16">
            <h2 id="guides" className="text-[24px] font-semibold tracking-[-0.02em] text-fg">Guides</h2>
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface">
              {liveGuides.map((g) => (
                <li key={g.slug}>
                  <Link to={`/blog/${g.slug}`} className="group flex items-start justify-between gap-4 px-5 py-4 transition-ui hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-fg group-hover:underline group-hover:underline-offset-2">{g.title}</span>
                      <span className="mt-1 block text-sm leading-6 text-fg-2">{g.excerpt}</span>
                    </span>
                    <span className="shrink-0 pt-0.5 text-xs text-muted">{g.readMinutes} min read</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Faq items={p.faq} className="mt-16 max-w-3xl" />

        {related.length > 0 && (
          <section aria-labelledby="related-solutions" className="mt-16">
            <h2 id="related-solutions" className="text-[24px] font-semibold tracking-[-0.02em] text-fg">Related</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} to={`/${r.slug}`} className="group rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                  <p className="text-[12px] font-semibold text-c-teal">{r.eyebrow}</p>
                  <h3 className="mt-2 text-[15px] font-semibold text-fg">{r.label}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-fg-2">{r.intro.split('. ')[0].replace(/\.?$/, '.')}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-brand-700 dark:text-brand-300">Read more<ArrowRight className="size-3.5" aria-hidden /></span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <CtaBand user={user} />
    </>
  );
}
