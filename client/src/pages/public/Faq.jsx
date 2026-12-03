import { ChevronDown } from 'lucide-react';

/** Questions and answers as an accordion. The server writes the same list as FAQPage data for search engines. */
export default function Faq({ items, title = 'Questions', id = 'questions', className = '' }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="text-[24px] font-semibold tracking-[-0.02em] text-fg">{title}</h2>
      <div className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface">
        {items.map((f, i) => (
          <details key={f.q} className="group px-5 py-4" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[15px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mt-2 text-[15px] leading-7 text-fg-2">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
