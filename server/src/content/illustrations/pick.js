/**
 * Which illustration scene (scenes.js) a page shows. One place, so every page type picks the same way:
 * feature pages by slug, help guides and solution pages and blog posts by the words in their slug.
 */
import { SCENE_KEYS, sceneMarkup } from './scenes.js';
import { VIEW } from './iso.js';

export const FEATURE_SCENES = {
  'lead-generator': 'leads', 'carrier-check': 'check', 'power-dialer': 'dialer', sequences: 'sequence', 'follow-ups': 'followups',
  email: 'email', pipeline: 'pipeline', 'carrier-onboarding': 'onboarding', 'loads-and-brokers': 'loads', invoices: 'invoices',
  'fleet-map': 'fleet', 'market-map': 'market', 'chrome-extension': 'extension', 'ai-dispatcher': 'ai', teams: 'teams', 'dispatch-tools': 'tools',
};
export const HELP_GROUP_SCENES = { start: 'start', leads: 'leads', sales: 'pipeline', dispatch: 'loads', outreach: 'email', grow: 'teams', account: 'account' };

// First match wins, so the narrower words come first.
const WORDS = [
  [/extension/, 'extension'],
  [/sequence/, 'sequence'],
  [/dialer|call-script|call-outcome|calling|cold-call|phone/, 'dialer'],
  [/carrier-check|fmcsa-check|vetting|verify|safety|authority-check/, 'check'],
  [/lead|prospect|find-carriers|new-authority|import|census|fmcsa/, 'leads'],
  [/follow-up|calendar|notification|reminder|today/, 'followups'],
  [/onboarding|agreement|packet|carrier-documents|consent/, 'onboarding'],
  [/invoic|statement|factoring|payment|paying/, 'invoices'],
  [/plan|billing|trial|pricing|cost|price/, 'pricing'],
  [/fleet|trip|driver|tracking|check-call|parking|weather|eta|consolidated/, 'fleet'],
  [/market|diesel|fuel|rate-calculator|rates/, 'market'],
  [/email|mailbox|template|automation|outreach|review-queue/, 'email'],
  [/ai-|-ai$|negotiat/, 'ai'],
  [/pipeline|opportunit|customer|crm/, 'pipeline'],
  [/load|broker|rate-confirmation|detention|tonu|lane|dispatch-fee|post-truck|owner-operator/, 'loads'],
  [/team|partner|training|community|leaderboard|sales-role/, 'teams'],
  [/tool|calculator/, 'tools'],
  [/setting|security|export|delete|account|password/, 'account'],
  [/getting-started|start|beginner|dashboard|shortcut|install|business/, 'start'],
];
/** Scene for a slug by the words in it, or `fallback`. */
export function sceneForSlug(slug, fallback = 'desk') {
  const s = String(slug || '').toLowerCase();
  for (const [re, scene] of WORDS) if (re.test(s)) return scene;
  return fallback;
}
// Signed-in pages (/app/...), where the page name alone would pick the wrong scene or none.
const APP = [
  [/^(marketplace|community|training|team|partner)/, 'teams'],
  [/^(discover|carriers|lead-generator|new-authority|import)/, 'leads'],
  [/^prospecting/, 'dialer'],
  [/^(brokers|truck-posts)/, 'loads'],
  [/^reports/, 'invoices'],
  [/^ai/, 'ai'],
  [/^admin/, 'account'],
];
/** Scene for a signed-in page by its path, for example "/app/loads/calculator". */
export function sceneForAppPath(path) {
  const s = String(path || '').toLowerCase().replace(/^\/app\/?/, '');
  for (const [re, scene] of APP) if (re.test(s)) return scene;
  return sceneForSlug(s, 'desk');
}
// Icon names (lucide) that say what an empty box is about, whatever page it sits on.
const ICONS = [
  [/phone/, 'dialer'], [/calendar|bell|clock/, 'followups'], [/listordered|workflow/, 'sequence'], [/mail|inbox|shieldoff/, 'email'],
  [/receipt/, 'invoices'], [/package|building|megaphone/, 'loads'], [/mappin|truck/, 'fleet'], [/bot|sparkle/, 'ai'],
  [/shieldcheck/, 'check'], [/search|crosshair|badgeplus/, 'leads'], [/badgecheck|handshake/, 'pipeline'],
  [/users|store|message/, 'teams'], [/key|lock/, 'account'],
];
/** Scene for an empty state: by its icon when the icon says enough, otherwise by the page it is on. */
export function sceneForEmpty(iconName, path) {
  const n = String(iconName || '').toLowerCase();
  if (n && n !== 'inbox') for (const [re, scene] of ICONS) if (re.test(n)) return scene;
  return sceneForAppPath(path);
}
export const sceneForFeature = (slug) => FEATURE_SCENES[slug] || sceneForSlug(slug);
/** A help guide: its linked feature, then the words in its slug, then its group. */
export const sceneForHelp = (a) => (a?.feature && FEATURE_SCENES[a.feature]) || sceneForSlug(a?.slug, HELP_GROUP_SCENES[a?.group] || 'help');

/** A whole <svg> as a string, for pages the server writes as HTML (blog, legal). Decorative: hidden from screen readers. */
export function illustrationHtml(scene, id, cls = 'iso') {
  const key = SCENE_KEYS.includes(scene) ? scene : 'desk';
  return `<svg class="${cls}" viewBox="0 0 ${VIEW.w} ${VIEW.h}" aria-hidden="true" focusable="false">${sceneMarkup(key, id)}</svg>`;
}
export { SCENE_KEYS, sceneMarkup, VIEW };
