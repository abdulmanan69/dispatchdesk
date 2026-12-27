/**
 * Help Center articles shown at /help and /help/<slug>.
 * One source for the client pages (imported by client/src/pages/public), the server's page titles, descriptions,
 * sitemap, structured data (TechArticle and BreadcrumbList) and the page text written into the HTML for crawlers.
 * Plain data only. The only imports are the article files in ./help/, so the client build can bundle it
 * (the Dockerfile copies this file and ./help/ into the client stage).
 *
 * Writing rules: every sentence is checked against the app code. UI labels are written exactly as the app shows
 * them, in **bold**. Screenshots come from the fictional "Northline Dispatch" demo workspace only.
 *
 * Text may use **bold** and [label](/path) links. A step's `body` is a list of blocks:
 *   { p: 'text' } | { ol: ['item'] } | { ul: ['item'] } | { note: 'text' } | { img: { src, alt, w, h } }
 * The numbers in an `ol` match the numbered orange circles in the screenshot that follows it.
 */
import { ARTICLES as START } from './help/start.js';
import { ARTICLES as LEADS_A } from './help/leadsA.js';
import { ARTICLES as LEADS_B } from './help/leadsB.js';
import { ARTICLES as SALES_A } from './help/salesA.js';
import { ARTICLES as SALES_B } from './help/salesB.js';
import { ARTICLES as DISPATCH_A } from './help/dispatchA.js';
import { ARTICLES as DISPATCH_B } from './help/dispatchB.js';
import { ARTICLES as DISPATCH_C } from './help/dispatchC.js';
import { ARTICLES as OUTREACH } from './help/outreach.js';
import { ARTICLES as GROW } from './help/grow.js';
import { ARTICLES as ACCOUNT } from './help/account.js';

export const HELP_GROUPS = [
  { key: 'start', label: 'Getting started', text: 'Set up your account, your mailbox, your phone and your team.' },
  { key: 'leads', label: 'Leads', text: 'Find carriers, check them and keep them in one list.' },
  { key: 'sales', label: 'Sales', text: 'Call, follow up and sign carriers.' },
  { key: 'dispatch', label: 'Dispatch', text: 'Loads, brokers, the fleet map, invoices and reports.' },
  { key: 'outreach', label: 'Outreach', text: 'Email, templates, automations and the AI dispatcher.' },
  { key: 'grow', label: 'Grow', text: 'Training, the community and your team.' },
  { key: 'account', label: 'Account', text: 'Billing, settings and the browser extension.' },
];

const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const SEQUENCES = [
  {
    slug: 'how-to-use-sequences',
    group: 'sales',
    title: 'How to use Sequences',
    description: 'Set up a follow-up plan of calls, emails, texts and tasks in DispatchDesk, add carriers to it, and work each day’s steps. With screenshots.',
    published: '2026-12-22',
    updated: '2026-12-27',
    feature: 'sequences',
    appPath: '/app/sequences',
    appLabel: 'Open Sequences',
    intro: 'A sequence is a follow-up plan you set up once. For example: call on Day 1, email on Day 2, text on Day 4, call again on Day 7. You add carriers to it, and DispatchDesk puts every step on the right day, inside business hours in each carrier’s own time zone.',
    lead: 'The orange numbers in each screenshot match the numbered steps above it.',
    steps: [
      {
        title: 'Open Sequences',
        body: [
          { p: 'In the left menu, click **Sequences**. The page has two tabs. **Running** lists who is due today in the sequence you are working. **All sequences** holds your sequences as cards. Click **All sequences**.' },
          { ol: [
            'Click **New sequence** to make one.',
            'Each sequence card shows its steps by day. **Start** opens today’s work for that sequence in the Power dialer.',
          ] },
          { img: img('how-to-use-sequences', '01-sequences-page.jpg', 1280, 566, 'The Sequences page with the New sequence button and the Start button on a sequence card marked') },
        ],
      },
      {
        title: 'Name it and set the timing',
        body: [
          { ol: [
            'Give it a clear name, like “New MC outreach - reefer”.',
            'Keep **Respect business hours in the carrier’s time zone** turned on.',
            'Set the window, for example 9 to 17. Steps then only come due between 9 AM and 5 PM in the carrier’s own time zone, not yours.',
            '**Skip weekends** keeps Saturdays and Sundays quiet.',
            '**Max emails per day** caps how many emails this sequence sends in one day.',
          ] },
          { img: img('how-to-use-sequences', '02-settings.jpg', 1280, 774, 'The sequence Settings card with the name, business hours, window hours, Skip weekends and Max emails per day marked') },
        ],
      },
      {
        title: 'Add the steps',
        body: [
          { p: 'A new sequence starts with a few example steps. Under **Start from a starter** at the top you can click a card, such as **New MC launch** or **Re-engage a quiet lead**, to fill in its steps, days and wording, or **Start blank** for one empty step. Change anything to fit how you work.' },
          { ol: [
            'Every step has a **Day** and a **Type**: Call, Email, Text or Task.',
            'For an Email step, choose who writes it under **Written by**: **Template** (your own words), **AI writes and sends**, or **AI writes, I approve**.',
            'Write the subject and body. Merge fields like {{company}} and {{first_name}} are filled in for each carrier when the email goes out.',
            'Click **Add step** for more steps. Use the arrows to change the order, then click **Create sequence** (or **Save changes**) at the bottom.',
          ] },
          { ul: [
            '**Call** steps show up in your call list on their day. You can add a short script reminder to each one.',
            '**Text** steps: you write the message here, then send it yourself from Google Voice or your phone. DispatchDesk never sends texts.',
            '**Task** steps are reminders for anything else, like “send the rate sheet”.',
          ] },
          { img: img('how-to-use-sequences', '03-steps.jpg', 1280, 1191, 'The Steps card with the Day and Type fields, the Written by choice, the email subject and body, and the Add step button marked') },
        ],
      },
      {
        title: 'Connect a mailbox for email steps',
        body: [
          { p: 'Email steps go out from your own email address. In the left menu, click **Outreach** to open that group, then click **Email**. Open the **Mailboxes** tab and click **Connect mailbox**.' },
          { ol: [
            'Sign in with your provider in one click. For sequence emails, choose **Microsoft**.',
            'Or connect with an app password: Gmail, Outlook, Zoho, GoDaddy and more.',
          ] },
          { note: 'A mailbox connected with Google one-click sign-in sends one-to-one email only. It does not send sequence emails. To send sequence emails from a Gmail address, connect it with an app password instead.' },
          { img: img('how-to-use-sequences', '04-connect-mailbox.jpg', 1280, 1069, 'The Connect a mailbox window with the one-click sign-in tiles and the app password providers marked') },
          { p: 'If you connect with an app password, also turn on **Detect replies and bounces** (1). Then when a carrier replies to one of your sequence emails, their sequence stops on its own, so nobody gets a “just following up” email after they already answered you.' },
          { img: img('how-to-use-sequences', '05-detect-replies.jpg', 1280, 1245, 'The app password form with the Detect replies and bounces switch marked') },
        ],
      },
      {
        title: 'Add carriers to the sequence',
        body: [
          { p: 'In the left menu, click **Carrier list**. Then:' },
          { ol: [
            'Tick the carriers you want.',
            'Choose **Enroll in sequence**.',
            'Click **Apply**.',
          ] },
          { img: img('how-to-use-sequences', '06-enroll-from-carrier-list.jpg', 1280, 861, 'The Carrier list with carriers ticked, the Enroll in sequence action chosen and the Apply button marked') },
          { p: 'Then pick your sequence (1) and click **Enroll** (2).' },
          { img: img('how-to-use-sequences', '07-choose-sequence.jpg', 1016, 534, 'The Enroll carriers in a sequence window with the Sequence field and the Enroll button marked') },
          { p: 'You can also add one carrier from their own page (**Enroll in sequence**), or from the sequence’s **Enrollments** tab (**Enroll carriers**).' },
        ],
      },
      {
        title: 'Work today’s steps',
        body: [
          { p: 'Each morning, open **Sequences**. When a sequence has carriers in it, the page opens on the **Running** tab.' },
          { ol: [
            'The **Running** tab lists everyone due today in dial order, with the carrier, the contact, the truck type, the local time and the step that is due.',
            'When you run more than one sequence, pick one in the list above the table.',
            'On a call step, **Dial** starts the call from your click, through your own phone service. **Log** saves what happened on the call.',
            '**Skip** moves the carrier to the next step without doing this one.',
            'A text or task step has **Done**.',
            'An email step has **Open**, which opens it in the Power dialer.',
            '**Start due today** opens the Power dialer with everyone on this list.',
            'The same people are listed under **Dial order** in the left menu, so you can see who is next from any page. Click a carrier there to put it in the call panel.',
            'The call button in the bottom right corner opens the call panel for the next carrier.',
          ] },
          { img: img('how-to-use-sequences', '11-running.jpg', 1280, 800, 'The Running tab of the Sequences page with the sequence list, the Skip, Log, Dial, Done and Open buttons, Start due today, the Dial order list and the call button marked') },
          { p: 'The call panel stays in place while you move between pages, so you can work a call step from anywhere:' },
          { ol: [
            'The top line shows who is next and the place in the list, such as 1 of 4.',
            '**Talk track** opens your call script with this carrier’s details filled in.',
            'Under **Disposition**, pick what happened on the call. Four common outcomes are buttons, and the list under them holds all of them.',
            '**Note** is optional.',
            '**Dial** starts the call. It starts only when you click.',
            '**Log** saves the call and shows the next carrier. It works once you picked a disposition.',
            '**Skip step** moves the carrier to the next step without a call.',
          ] },
          { img: img('how-to-use-sequences', '12-call-panel.jpg', 1280, 991, 'The call panel for a call step with the top line, Talk track, the Disposition choices, the Note field and the Dial, Log and Skip step buttons marked') },
          { p: 'For a text or task step, the panel shows **Open**, **Done** and **Skip** instead. For an email step it shows **Open** and **Skip**.' },
          { p: 'To go through them one by one on a full screen, click **Start due today**. It opens the **Power dialer**:' },
          { ol: [
            'Pick your sequence. Everyone due today is lined up, with their local time.',
            'Press **Start** and work them one by one. Every call starts from your click, through your own phone service (Google Voice, RingCentral, 8x8, Dialpad or your phone app).',
          ] },
          { img: img('how-to-use-sequences', '08-power-dialer.jpg', 1280, 1058, 'The Power dialer start screen with the sequence chosen in the call list and the Start button marked') },
          { p: 'After each call, press one key to log what happened: **1** No answer, **2** Busy, **3** Voicemail, **4** Interested, **5** Not interested, **6** Call back, **7** Follow up, **8** Converted, **9** Wrong number, **0** Do not call. DispatchDesk does the rest:' },
          { ul: [
            '**No answer, Busy or Voicemail:** the carrier moves on to the next step, and a call-back follow-up is scheduled.',
            '**Interested:** the carrier moves to Opportunities and the sequence ends.',
            '**Not interested** or **Do not call:** the sequence stops.',
            '**Wrong number:** the sequence stops if it still has calls or texts left.',
          ] },
          { p: 'Email steps don’t need you at all. They send on their own on their day, from your mailbox, as long as the carrier has an email address and isn’t marked do-not-email.' },
          { p: 'Prefer one list for all your sequences and follow-ups? In the left menu, click **Sales** to open that group, then click **Prospecting**:' },
          { ol: [
            '**Today’s calls** shows every call and text due today from all your sequences and follow-ups, sorted by urgency and the carrier’s local time.',
            'Click **Log call** or **Text** right from the list.',
            'Or click **Start dialer** to go through them one by one.',
          ] },
          { img: img('how-to-use-sequences', '09-todays-calls.jpg', 1280, 1058, 'The Prospecting page with the Today’s calls tab, the Log call and Text buttons, and the Start dialer button marked') },
        ],
      },
      {
        title: 'See where every carrier is',
        body: [
          { p: 'On the **All sequences** tab, click the name of your sequence to open it. You see each carrier, which step they’re on and when it’s due.' },
          { ol: [
            'Click the **Enrollments** tab.',
            '**Enroll carriers** adds more.',
            '**Step done**, **Pause** or **Stop** changes one carrier.',
            '**Start** opens today’s steps in the dialer.',
          ] },
          { img: img('how-to-use-sequences', '10-enrollments.jpg', 1280, 930, 'The Enrollments tab of a sequence with the Enroll carriers button, the Step done, Pause and Stop buttons, and the Start button marked') },
        ],
      },
    ],
    goodToKnow: [
      'A good first sequence to try: Day 1 call, Day 2 email, Day 4 text, Day 7 call.',
      'Adding a carrier that is in All Leads or Prospecting moves it to the Sequence stage of your pipeline.',
      'A sequence stops for a carrier when they reply (with **Detect replies and bounces** on), when their email bounces, when they unsubscribe, when you archive them, or when you click **Stop**.',
      'Email steps wait if no mailbox that can send sequence emails is connected. You get a notification, and the steps go out after you connect one.',
      'Sequence emails count toward **Max emails per day** for the sequence and toward the daily email limit of your plan. The number of sequences you can have also depends on your plan. See **Billing** in the app.',
      'On a team, Sequences is part of the **Leads & sales** tools. If you do not see it in the menu, ask your team manager to turn it on for you.',
    ],
    related: [],
  },
];

/**
 * Reading order inside each group: it follows the app's menu, with each page's smaller guides right after it.
 * An article that is not listed here comes after the listed ones of its group.
 */
const ORDER = [
  // Getting started
  'getting-started', 'how-to-use-the-dashboard', 'how-to-connect-your-mailbox', 'how-to-set-up-calling', 'how-to-invite-your-team', 'plans-and-billing',
  // Leads
  'how-to-use-the-lead-generator', 'how-to-choose-lead-filters', 'how-to-read-the-lead-score', 'how-to-find-carriers', 'how-to-use-carrier-check', 'how-to-bulk-check-carriers',
  'how-to-use-the-carrier-list', 'how-to-add-a-carrier', 'how-to-bulk-update-carriers', 'how-to-bulk-email-carriers', 'how-to-bulk-enroll-carriers', 'how-to-export-carriers-to-csv',
  'how-to-use-the-carrier-page', 'how-to-update-a-carrier-from-fmcsa', 'how-to-record-call-and-text-consent', 'how-to-use-the-market-page', 'how-to-plan-trip-fuel-cost',
  'how-to-use-new-authority', 'how-to-read-a-readiness-report', 'how-to-import-carriers-from-csv',
  // Sales
  'how-to-use-the-pipeline', 'how-to-use-prospecting', 'how-to-build-prospect-lists', 'how-to-use-the-power-dialer', 'how-to-log-call-outcomes', 'how-to-use-call-scripts',
  'how-to-use-sequences', 'how-to-write-sequence-emails-with-ai', 'how-to-enroll-carriers-in-a-sequence', 'how-to-use-follow-ups', 'how-to-use-opportunities',
  'how-to-send-a-dispatch-agreement', 'how-to-use-customers', 'how-to-set-carrier-rates-and-rules', 'how-to-send-weekly-statements', 'how-to-manage-carrier-documents',
  'how-to-set-up-factoring-for-a-carrier', 'how-to-check-a-load-against-carrier-rules',
  // Dispatch
  'how-to-use-today', 'how-to-use-brokers', 'how-to-check-a-broker-with-fmcsa', 'how-to-negotiate-a-rate-with-ai', 'how-to-use-the-fleet-map', 'how-to-plan-a-trip',
  'how-to-share-a-driver-live-location-link', 'how-to-share-a-load-tracking-link-with-a-broker', 'how-to-log-check-calls-and-hours-left', 'how-to-consolidate-loads-on-one-truck',
  'how-to-find-truck-parking-and-weather-on-the-map', 'how-to-use-loads', 'how-to-import-a-rate-confirmation', 'how-to-track-detention-and-tonu',
  'how-to-set-up-dedicated-lanes-and-load-templates', 'how-to-manage-load-documents', 'how-to-use-invoices', 'how-to-send-an-invoice-to-factoring', 'how-to-add-your-logo-to-invoices',
  'how-to-use-reports', 'how-to-post-trucks', 'how-to-use-the-rate-calculator', 'how-to-use-dispatch-tools',
  // Outreach
  'how-to-use-email', 'how-to-detect-replies-and-bounces', 'how-to-approve-ai-written-emails', 'how-to-manage-your-do-not-email-list', 'how-to-use-templates', 'how-to-use-merge-fields',
  'how-to-use-automations', 'how-to-use-the-ai-dispatcher', 'how-to-use-the-knowledge-base', 'how-to-add-your-own-ai-key',
  // Grow
  'how-to-use-training', 'how-to-use-the-community', 'how-to-use-teams', 'how-to-set-team-roles-and-work-areas', 'how-to-hand-signed-carriers-to-dispatchers', 'how-to-use-team-chat',
  // Account
  'how-to-pay-for-a-plan', 'how-to-use-the-free-trial', 'how-to-use-the-partner-program', 'how-to-use-settings', 'how-to-set-up-notifications', 'how-to-connect-your-calendar',
  'how-to-secure-your-account', 'how-to-export-or-delete-your-account', 'how-to-install-the-browser-extension', 'how-to-call-from-any-website-with-the-extension',
  'how-to-search-and-use-keyboard-shortcuts', 'how-to-install-dispatchdesk-on-your-phone',
];
const rank = (a) => { const i = ORDER.indexOf(a.slug); return i < 0 ? ORDER.length : i; };

const ALL = [...START, ...LEADS_A, ...LEADS_B, ...SALES_A, ...SEQUENCES, ...SALES_B, ...DISPATCH_A, ...DISPATCH_B, ...DISPATCH_C, ...OUTREACH, ...GROW, ...ACCOUNT];
const LIVE = new Set(ALL.map((a) => a.slug));

/**
 * Articles are published group by group, so one may point at a guide that is not written yet.
 * Until that guide exists its link is shown as plain text and it is left out of "Related articles".
 */
const unlink = (t) => t.replace(/\[([^\]]+)\]\(\/help\/([a-z0-9-]+)\)/g, (all, label, slug) => (LIVE.has(slug) ? all : label));
const block = (b) => (b.p ? { p: unlink(b.p) } : b.note ? { note: unlink(b.note) } : b.ol ? { ol: b.ol.map(unlink) } : b.ul ? { ul: b.ul.map(unlink) } : b);
const tidy = (a) => ({
  ...a,
  intro: unlink(a.intro),
  steps: a.steps.map((s) => ({ ...s, body: s.body.map(block) })),
  goodToKnow: (a.goodToKnow || []).map(unlink),
  related: (a.related || []).filter((r) => LIVE.has(r) && r !== a.slug),
});

export const HELP_ARTICLES = ALL
  .map((a, i) => ({ a: tidy(a), i })).sort((x, y) => rank(x.a) - rank(y.a) || x.i - y.i).map((x) => x.a);

export const HELP_BY_SLUG = Object.fromEntries(HELP_ARTICLES.map((a) => [a.slug, a]));
export const HELP_GROUP_BY_KEY = Object.fromEntries(HELP_GROUPS.map((g) => [g.key, g]));

/** Every screenshot of an article, in reading order. */
export const helpImages = (a) => a.steps.flatMap((s) => s.body.filter((b) => b.img).map((b) => b.img));

/** Breadcrumb trail of an article: Help Center › Group › Article. */
export function helpCrumbs(slug) {
  const a = HELP_BY_SLUG[slug];
  if (!a) return null;
  const g = HELP_GROUP_BY_KEY[a.group];
  return [{ name: 'Help Center', path: '/help' }, { name: g.label, path: `/help#${g.key}` }, { name: a.title, path: `/help/${a.slug}` }];
}

/** The articles before and after this one in its group. */
export function helpNeighbors(slug) {
  const a = HELP_BY_SLUG[slug];
  if (!a) return { prev: null, next: null };
  const list = HELP_ARTICLES.filter((x) => x.group === a.group);
  const i = list.indexOf(a);
  return { prev: list[i - 1] || null, next: list[i + 1] || null };
}
