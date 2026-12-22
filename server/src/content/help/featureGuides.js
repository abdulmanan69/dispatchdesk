/**
 * The step-by-step Help Center guides linked from each /features/<slug> page.
 * Kept apart from the articles so a feature page does not load every article's text.
 * A test checks that each slug and title here matches an article in ../helpArticles.js.
 */
export const FEATURE_GUIDES = {
  'lead-generator': [['how-to-use-the-lead-generator', 'How to use the Lead generator'], ['how-to-use-new-authority', 'How to use New authority']],
  'carrier-check': [['how-to-use-carrier-check', 'How to use Carrier check']],
  'power-dialer': [['how-to-use-the-power-dialer', 'How to use the Power dialer'], ['how-to-set-up-calling', 'How to set up calling']],
  sequences: [['how-to-use-sequences', 'How to use Sequences']],
  'follow-ups': [['how-to-use-follow-ups', 'How to use Follow-ups']],
  email: [['how-to-use-email', 'How to use Email'], ['how-to-connect-your-mailbox', 'How to connect your mailbox']],
  pipeline: [['how-to-use-the-pipeline', 'How to use the Pipeline'], ['how-to-use-the-carrier-list', 'How to use the Carrier list']],
  'carrier-onboarding': [['how-to-use-customers', 'How to use Customers'], ['how-to-send-a-dispatch-agreement', 'How to send a dispatch agreement to sign']],
  'loads-and-brokers': [['how-to-use-loads', 'How to use Loads'], ['how-to-use-brokers', 'How to use Brokers']],
  invoices: [['how-to-use-invoices', 'How to use Invoices']],
  'fleet-map': [['how-to-use-the-fleet-map', 'How to use the Fleet map']],
  'market-map': [['how-to-use-the-market-page', 'How to use the Market page']],
  'chrome-extension': [['how-to-install-the-browser-extension', 'How to install and connect the browser extension']],
  'ai-dispatcher': [['how-to-use-the-ai-dispatcher', 'How to use the AI dispatcher']],
  teams: [['how-to-use-teams', 'How to set up and manage a team']],
  'dispatch-tools': [['how-to-use-dispatch-tools', 'How to use Dispatch tools']],
};
