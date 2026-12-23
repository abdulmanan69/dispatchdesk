import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui.jsx';
import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import { NotFound } from '../../context/routes.jsx';
import { CtaBand } from './sections.jsx';
import { areaBySlug } from './featureIcons.js';
import { Rich } from './helpRich.jsx';
import { HELP_BY_SLUG, helpCrumbs, helpNeighbors } from '../../../../server/src/content/helpArticles.js';
import Illustration from '../../components/Illustration.jsx';
import { sceneForHelp } from '../../../../server/src/content/illustrations/pick.js';

const P = 'text-[16px] leading-7 text-fg-2';

/** One block of a step. `first` is the article's first screenshot, which loads at once; the others load when near. */
function Block({ b, first }) {
  if (b.p) return <p className={P}><Rich text={b.p} /></p>;
  if (b.note) {
    return (
      <p className="flex gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[15px] leading-6 text-fg-2">
        <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
        <span><Rich text={b.note} /></span>
      </p>
    );
  }
  if (b.ol) {
    return (
      <ol className="space-y-2.5">
        {b.ol.map((x, i) => (
          <li key={x} className="flex gap-3">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F97316] text-[12px] font-semibold text-white tabular" aria-hidden>{i + 1}</span>
            <span className={P}><span className="sr-only">{i + 1}. </span><Rich text={x} /></span>
          </li>
        ))}
      </ol>
    );
  }
  if (b.ul) {
    return (
      <ul className="space-y-2">
        {b.ul.map((x) => <li key={x} className={`${P} flex gap-3`}><span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-line-strong" aria-hidden /><span><Rich text={x} /></span></li>)}
      </ul>
    );
  }
  if (b.img) {
    return (
      <img
        src={b.img.src} alt={b.img.alt} width={b.img.w} height={b.img.h}
        loading={first ? 'eager' : 'lazy'} decoding="async"
        className="h-auto w-full rounded-xl border border-line"
      />
    );
  }
  return null;
}

/** One help article at /help/<slug> (server/src/content/helpArticles.js). */
export default function HelpArticle() {
  const { slug } = useParams();
  const { user } = useAuth();
  const a = HELP_BY_SLUG[slug];
  useEffect(() => { if (a) document.title = `${a.title} | DispatchDesk Help`; }, [a]);
  if (!a) return <NotFound />;

  const { prev, next } = helpNeighbors(slug);
  const related = (a.related || []).map((r) => HELP_BY_SLUG[r]).filter(Boolean);
  const feature = a.feature ? areaBySlug(a.feature) : null;
  const firstImg = a.steps.flatMap((s) => s.body).find((b) => b.img)?.img;

  return (
    <>
      <article className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
        <Breadcrumbs trail={helpCrumbs(slug)} />
        <header className="mt-10 sm:grid sm:grid-cols-[minmax(0,1fr)_150px] sm:items-start sm:gap-6">
          <Illustration scene={sceneForHelp(a)} className="-ml-2 mb-2 w-28 sm:order-2 sm:m-0 sm:w-full" />
          <div className="min-w-0">
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[40px]">{a.title}</h1>
          <p className="mt-4 text-[17px] leading-8 text-fg-2"><Rich text={a.intro} /></p>
          {a.lead && <p className="mt-3 text-[15px] leading-7 text-muted">{a.lead}</p>}
          {a.appPath && user && <div className="mt-6"><Button to={a.appPath} variant="secondary">{a.appLabel || 'Open in the app'}</Button></div>}
          </div>
        </header>

        <nav aria-label="Steps in this article" className="mt-8 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[13px] font-semibold text-fg">In this article</h2>
          <ol className="mt-3 space-y-1.5 text-[15px]">
            {a.steps.map((s, i) => (
              <li key={s.title}><a href={`#step-${i + 1}`} className="text-fg-2 underline-offset-2 hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">Step {i + 1}: {s.title}</a></li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-14">
          {a.steps.map((s, i) => (
            <section key={s.title} id={`step-${i + 1}`} aria-labelledby={`step-${i + 1}-title`} className="scroll-mt-24">
              <h2 id={`step-${i + 1}-title`} className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-fg">
                <span className="font-mono text-[13px] font-medium text-muted">Step {i + 1}</span>
                <span className="mt-1 block">{s.title}</span>
              </h2>
              <div className="mt-4 space-y-5">
                {s.body.map((b, j) => <Block key={j} b={b} first={b.img === firstImg} />)}
              </div>
            </section>
          ))}
        </div>

        {a.goodToKnow?.length > 0 && (
          <section aria-labelledby="good-to-know" className="mt-14 rounded-2xl border border-line bg-surface p-6">
            <h2 id="good-to-know" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">Good to know</h2>
            <ul className="mt-4 space-y-2.5">
              {a.goodToKnow.map((x) => <li key={x} className="flex gap-3 text-[15px] leading-7 text-fg-2"><span className="mt-[11px] size-1.5 shrink-0 rounded-full bg-line-strong" aria-hidden /><span><Rich text={x} /></span></li>)}
            </ul>
          </section>
        )}

        {(related.length > 0 || feature) && (
          <section aria-labelledby="related-articles" className="mt-14">
            <h2 id="related-articles" className="text-[20px] font-semibold tracking-[-0.02em] text-fg">Related articles</h2>
            <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link to={`/help/${r.slug}`} className="group flex items-center justify-between gap-4 px-5 py-4 transition-ui hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <span className="text-[15px] font-semibold text-fg group-hover:underline group-hover:underline-offset-2">{r.title}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
              {feature && (
                <li>
                  <Link to={`/features/${feature.slug}`} className="group flex items-center justify-between gap-4 px-5 py-4 transition-ui hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <span className="text-[15px] font-semibold text-fg group-hover:underline group-hover:underline-offset-2">About this feature: {feature.title}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              )}
            </ul>
          </section>
        )}

        <nav aria-label="More help articles" className="mt-10 grid gap-4 sm:grid-cols-2">
          {prev ? (
            <Link to={`/help/${prev.slug}`} className="rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              <span className="inline-flex items-center gap-1 text-[13px] text-muted"><ArrowLeft className="size-3.5" aria-hidden />Previous</span>
              <span className="mt-1.5 block text-[15px] font-semibold text-fg">{prev.title}</span>
            </Link>
          ) : (
            <Link to="/help" className="rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              <span className="inline-flex items-center gap-1 text-[13px] text-muted"><ArrowLeft className="size-3.5" aria-hidden />Help Center</span>
              <span className="mt-1.5 block text-[15px] font-semibold text-fg">All help articles</span>
            </Link>
          )}
          {next && (
            <Link to={`/help/${next.slug}`} className="rounded-2xl border border-line bg-surface p-5 text-right transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              <span className="inline-flex items-center gap-1 text-[13px] text-muted">Next<ArrowRight className="size-3.5" aria-hidden /></span>
              <span className="mt-1.5 block text-[15px] font-semibold text-fg">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
      <CtaBand user={user} />
    </>
  );
}
