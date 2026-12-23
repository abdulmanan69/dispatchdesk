import { HELP_SLUGS } from '../../server/src/content/help/slugs.js';

/** The Help Center article for each app page (dispatchdeskcrm.com/help). The page header shows a "?" link to it. */
export const HELP_FOR_PATH = {
  '/app': 'how-to-use-the-dashboard',
  '/app/lead-generator': 'how-to-use-the-lead-generator',
  '/app/discover': 'how-to-find-carriers',
  '/app/carrier-check': 'how-to-use-carrier-check',
  '/app/carriers': 'how-to-use-the-carrier-list',
  '/app/market': 'how-to-use-the-market-page',
  '/app/new-authority': 'how-to-use-new-authority',
  '/app/import': 'how-to-import-carriers-from-csv',
  '/app/pipeline': 'how-to-use-the-pipeline',
  '/app/prospecting': 'how-to-use-prospecting',
  '/app/dialer': 'how-to-use-the-power-dialer',
  '/app/call-scripts': 'how-to-use-call-scripts',
  '/app/sequences': 'how-to-use-sequences',
  '/app/follow-ups': 'how-to-use-follow-ups',
  '/app/opportunities': 'how-to-use-opportunities',
  '/app/customers': 'how-to-use-customers',
  '/app/today': 'how-to-use-today',
  '/app/brokers': 'how-to-use-brokers',
  '/app/fleet': 'how-to-use-the-fleet-map',
  '/app/loads': 'how-to-use-loads',
  '/app/invoices': 'how-to-use-invoices',
  '/app/reports': 'how-to-use-reports',
  '/app/truck-posts': 'how-to-post-trucks',
  '/app/loads/calculator': 'how-to-use-the-rate-calculator',
  '/app/tools': 'how-to-use-dispatch-tools',
  '/app/email': 'how-to-use-email',
  '/app/templates': 'how-to-use-templates',
  '/app/automations': 'how-to-use-automations',
  '/app/ai': 'how-to-use-the-ai-dispatcher',
  '/app/ai/knowledge': 'how-to-use-the-knowledge-base',
  '/app/training': 'how-to-use-training',
  '/app/community': 'how-to-use-the-community',
  '/app/team': 'how-to-use-teams',
  '/app/billing': 'plans-and-billing',
  '/app/partner': 'how-to-use-the-partner-program',
  '/app/settings': 'how-to-use-settings',
  '/app/notifications': 'how-to-set-up-notifications',
  '/app/extension': 'how-to-install-the-browser-extension',
};

/** Help article address for an app path, or null when the page has none or its guide is not published yet. */
export const helpFor = (pathname) => {
  const slug = HELP_FOR_PATH[String(pathname || '').replace(/\/+$/, '') || '/app'];
  return slug && HELP_SLUGS.has(slug) ? `/help/${slug}` : null;
};
