const KEY = 'dd_theme';
const LOOK_KEY = 'dd_look';

export function storedTheme() {
  try { return localStorage.getItem(KEY) || 'system'; } catch { return 'system'; }
}

export function applyTheme(theme = storedTheme()) {
  try { localStorage.setItem(KEY, theme); } catch { /* storage unavailable */ }
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', !!dark);
  document.documentElement.dataset.theme = theme;
}

export function watchSystemTheme() {
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
  mq?.addEventListener?.('change', () => { if (storedTheme() === 'system') applyTheme('system'); });
}

/**
 * The rest of the look (Settings, Appearance): accent color, background, text size and motion. It applies to the
 * signed-in app only, so the public site keeps the brand look. Each choice is an attribute on <html> that index.css
 * reads; the default of each choice sets no attribute. The swatch is the 600 step of the ramp in index.css.
 */
export const ACCENTS = [
  { value: 'teal', label: 'Teal', swatch: '#0f7d73' },
  { value: 'blue', label: 'Blue', swatch: '#2563eb' },
  { value: 'violet', label: 'Violet', swatch: '#7c3aed' },
  { value: 'pink', label: 'Pink', swatch: '#be185d' },
  { value: 'orange', label: 'Orange', swatch: '#c2410c' },
  { value: 'green', label: 'Green', swatch: '#15803d' },
];
export const BACKGROUNDS = ['glow', 'soft', 'plain'];
export const TEXT_SIZES = ['small', 'default', 'large'];
export const DEFAULT_LOOK = { accent: 'teal', appBackground: 'glow', textSize: 'default', reduceMotion: false };

/** The look fields of an account (or of anything shaped like one), with defaults for missing or unknown values. */
export function lookOf(source) {
  const s = source || {};
  return {
    accent: ACCENTS.some((a) => a.value === s.accent) ? s.accent : DEFAULT_LOOK.accent,
    appBackground: BACKGROUNDS.includes(s.appBackground) ? s.appBackground : DEFAULT_LOOK.appBackground,
    textSize: TEXT_SIZES.includes(s.textSize) ? s.textSize : DEFAULT_LOOK.textSize,
    reduceMotion: !!s.reduceMotion,
  };
}

export function storedLook() {
  try { return lookOf(JSON.parse(localStorage.getItem(LOOK_KEY) || '{}')); } catch { return { ...DEFAULT_LOOK }; }
}

/** Remember the account's look so public/theme-init.js can apply it before the first paint of an app page. */
export function saveLook(source) {
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(lookOf(source))); } catch { /* storage unavailable */ }
}

const setAttr = (name, value) => {
  const root = document.documentElement;
  if (value) root.setAttribute(name, value); else root.removeAttribute(name);
};

export function applyLook(source = storedLook()) {
  const look = lookOf(source);
  setAttr('data-accent', look.accent === DEFAULT_LOOK.accent ? '' : look.accent);
  setAttr('data-bg', look.appBackground === DEFAULT_LOOK.appBackground ? '' : look.appBackground);
  setAttr('data-size', look.textSize === DEFAULT_LOOK.textSize ? '' : look.textSize);
  setAttr('data-motion', look.reduceMotion ? 'reduce' : '');
}

/** Back to the brand look (leaving the signed-in app). The saved choice stays in storage. */
export function clearLook() {
  for (const name of ['data-accent', 'data-bg', 'data-size', 'data-motion']) document.documentElement.removeAttribute(name);
}
