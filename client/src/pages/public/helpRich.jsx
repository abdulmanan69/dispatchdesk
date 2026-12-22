import { Link } from 'react-router';

const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Help article text: **bold** for UI labels and [label](/path) for site links. */
export function Rich({ text }) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    out.push(text.slice(last, m.index));
    out.push(m[1] !== undefined
      ? <strong key={m.index} className="font-semibold text-fg">{m[1]}</strong>
      : <Link key={m.index} to={m[3]} className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">{m[2]}</Link>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** The same text without the marks, for search and card summaries. */
export const plain = (text) => text.replace(TOKEN, (m, bold, label) => bold ?? label);
