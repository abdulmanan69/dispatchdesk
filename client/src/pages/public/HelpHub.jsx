import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Search } from 'lucide-react';
import Breadcrumbs from '../../components/Breadcrumbs.jsx';
import { HELP_GROUPS, HELP_ARTICLES, helpImages } from '../../../../server/src/content/helpArticles.js';
import { plain } from './helpRich.jsx';
import Illustration from '../../components/Illustration.jsx';
import { HELP_GROUP_SCENES } from '../../../../server/src/content/illustrations/pick.js';


const TRAIL = [{ name: 'Home', path: '/' }, { name: 'Help Center', path: '/help' }];

/** Words an article can be found by: its title, summary, step titles and step text. */
const haystack = (a) => [a.title, a.description, ...a.steps.flatMap((s) => [s.title, ...s.body.flatMap((b) => [b.p, b.note, ...(b.ol || []), ...(b.ul || [])])])]
  .filter(Boolean).map(plain).join(' ').toLowerCase();

/** The Help Center hub at /help: search, then the articles under the same groups as the app's menu. */
export default function HelpHub() {
  const [q, setQ] = useState('');
  useEffect(() => { document.title = 'Help Center | DispatchDesk Help'; }, []);
  const index = useMemo(() => HELP_ARTICLES.map((a) => ({ a, text: haystack(a) })), []);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = index.filter((x) => words.every((w) => x.text.includes(w))).map((x) => x.a);
  const groups = HELP_GROUPS.map((g) => ({ ...g, articles: hits.filter((a) => a.group === g.key) })).filter((g) => g.articles.length);

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6">
          <Breadcrumbs trail={TRAIL} />
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
          <div>
            <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.025em] text-fg sm:text-[44px]">Help Center</h1>
            <p className="mt-4 text-[17px] leading-7 text-fg-2">Step-by-step guides for every part of DispatchDesk. Each step has a screenshot, and the numbers in the picture match the numbers in the text.</p>
            <label className="relative mt-7 block">
              <span className="sr-only">Search help articles</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help articles"
                className="h-12 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-[15px] text-fg placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              />
            </label>
          </div>
          <Illustration scene="help" className="mx-auto hidden w-full max-w-[280px] lg:mr-0 lg:block" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <p className="sr-only" role="status">{words.length ? `${hits.length} ${hits.length === 1 ? 'article' : 'articles'} found` : ''}</p>
        {groups.length === 0 && (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <h2 className="text-[17px] font-semibold text-fg">No articles match “{q.trim()}”</h2>
            <p className="mt-1.5 text-sm text-fg-2">Try a shorter word, like “email” or “dialer”.</p>
          </div>
        )}
        <div className="space-y-12">
          {groups.map((g) => (
            <section key={g.key} id={g.key} aria-labelledby={`help-${g.key}`} className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <Illustration scene={HELP_GROUP_SCENES[g.key] || 'help'} className="-ml-2 w-24 shrink-0" />
                <div>
                  <h2 id={`help-${g.key}`} className="text-[24px] font-semibold tracking-[-0.02em] text-fg">{g.label}</h2>
                  <p className="mt-1.5 text-[15px] text-fg-2">{g.text}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.articles.map((a) => (
                  <Link key={a.slug} to={`/help/${a.slug}`} className="group rounded-2xl border border-line bg-surface p-5 transition-ui hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <h3 className="text-[15px] font-semibold text-fg">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-fg-2">{a.description}</p>
                    <span className="mt-3 flex items-center justify-between text-[13px]">
                      <span className="inline-flex items-center gap-1 font-medium text-brand-700 dark:text-brand-300">Read the guide<ArrowRight className="size-3.5" aria-hidden /></span>
                      <span className="text-muted">{a.steps.length} steps · {helpImages(a).length} screenshots</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
