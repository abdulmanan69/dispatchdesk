import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cx } from './ui.jsx';

const ToastCtx = createContext(null);
let nextId = 1;

/**
 * In-app navigation from outside the router (toasts render above RouterProvider). The app shell listens for
 * 'dd:navigate' and cancels the event when it handled it; otherwise this falls back to a full page load.
 */
export function navigateTo(href) {
  const handled = !window.dispatchEvent(new CustomEvent('dd:navigate', { detail: { href }, cancelable: true }));
  if (!handled) window.location.assign(href);
}

/**
 * const toast = useToast();
 * toast.success('Saved'); toast.error(err); toast.info('Heads up', { action: { label: 'See plans', href: '/app/billing' } })
 * An action is { label, href } (in-app link) or { label, onClick }.
 */
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const dismiss = useCallback((id) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const push = useCallback((type, message, ms = 4500, action = null) => {
    const id = nextId++;
    setItems((xs) => {
      // The same message twice (two handlers reporting one failure) shows once; a link the first one lacked is added.
      const same = xs.find((x) => x.type === type && x.message === message);
      if (same) return action && !same.action ? xs.map((x) => (x === same ? { ...x, action } : x)) : xs;
      return [...xs.slice(-4), { id, type, message, action }];
    });
    if (ms) setTimeout(() => dismiss(id), action ? Math.max(ms, 8000) : ms);
    return id;
  }, [dismiss]);
  const api = useMemo(() => ({
    success: (m, opts) => push('success', m, 4500, opts?.action),
    // A plan-limit or trial-ended error (402) passed as the error object always gets a link to Billing.
    error: (m, opts) => push('error', typeof m === 'string' ? m : m?.message || 'Something went wrong', 7000,
      opts?.action || (typeof m === 'object' && m?.status === 402 ? { label: 'See plans', href: '/app/billing' } : null)),
    info: (m, opts) => push('info', m, 4500, opts?.action),
    dismiss,
  }), [push, dismiss]);
  const icons = { success: CheckCircle2, error: AlertCircle, info: Info };
  const tone = { success: 'bg-c-green-soft text-c-green', error: 'bg-c-red-soft text-c-red', info: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300' };
  const edge = { success: 'before:bg-c-green', error: 'before:bg-c-red', info: 'before:bg-brand-500' };
  return (
    <ToastCtx.Provider value={api}>
      {children}
      {/* Above the floating dock on wider screens; clear of the home indicator on phones. */}
      <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 sm:bottom-16" aria-live="polite">
        {items.map((t) => {
          const Icon = icons[t.type];
          return (
            <div key={t.id} role={t.type === 'error' ? 'alert' : 'status'} className={cx('glass dd-pop pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl py-3 pl-4 pr-3 text-sm before:absolute before:inset-y-0 before:left-0 before:w-1', edge[t.type])}>
              <span className={cx('grid size-6 shrink-0 place-content-center rounded-full', tone[t.type])}><Icon className="size-3.5" aria-hidden /></span>
              <div className="min-w-0 flex-1 pt-0.5">
                <span className="break-words">{t.message}</span>
                {t.action && (
                  <button type="button" className="mt-1.5 block text-[13px] font-medium text-brand-700 hover:underline dark:text-brand-300"
                    onClick={() => { dismiss(t.id); if (t.action.onClick) t.action.onClick(); else if (t.action.href) navigateTo(t.action.href); }}>
                    {t.action.label}
                  </button>
                )}
              </div>
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="rounded-md p-1 text-muted transition-ui hover:bg-surface-2 hover:text-fg"><X className="size-4" /></button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
