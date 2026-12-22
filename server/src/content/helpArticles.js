/**
 * Help Center articles shown at /help and /help/<slug>.
 * One source for the client pages (imported by client/src/pages/public), the server's page titles, descriptions,
 * sitemap, structured data (TechArticle and BreadcrumbList) and the page text written into the HTML for crawlers.
 * Plain data only: no imports, so the client build can bundle it (the Dockerfile copies this file into the client stage).
 *
 * Writing rules: every sentence is checked against the app code. UI labels are written exactly as the app shows
 * them, in **bold**. Screenshots come from the fictional "Northline Dispatch" demo workspace only.
 *
 * Text may use **bold** and [label](/path) links. A step's `body` is a list of blocks:
 *   { p: 'text' } | { ol: ['item'] } | { ul: ['item'] } | { note: 'text' } | { img: { src, alt, w, h } }
 * The numbers in an `ol` match the numbered orange circles in the screenshot that follows it.
 */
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

export const HELP_ARTICLES = [
  {
    slug: 'how-to-use-sequences',
    group: 'sales',
    title: 'How to use Sequences',
    description: 'Set up a follow-up plan of calls, emails, texts and tasks in DispatchDesk, add carriers to it, and work each day’s steps. With screenshots.',
    published: '2026-12-22',
    updated: '2026-12-22',
    feature: 'sequences',
    appPath: '/app/sequences',
    appLabel: 'Open Sequences',
    intro: 'A sequence is a follow-up plan you set up once. For example: call on Day 1, email on Day 2, text on Day 4, call again on Day 7. You add carriers to it, and DispatchDesk puts every step on the right day, inside business hours in each carrier’s own time zone.',
    lead: 'The orange numbers in each screenshot match the numbered steps above it.',
    steps: [
      {
        title: 'Open Sequences',
        body: [
          { p: 'In the left menu, under **Sales**, click **Sequences**.' },
          { ol: [
            'Click **New sequence** to make one.',
            'Each sequence card shows its steps by day. **Start** opens today’s work for that sequence in the Power dialer.',
          ] },
          { img: img('how-to-use-sequences', '01-sequences-page.jpg', 1280, 478, 'The Sequences page with the New sequence button and the Start button on a sequence card marked') },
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
          { img: img('how-to-use-sequences', '02-settings.jpg', 1280, 607, 'The sequence Settings card with the name, business hours, window hours, Skip weekends and Max emails per day marked') },
        ],
      },
      {
        title: 'Add the steps',
        body: [
          { p: 'A new sequence starts with a few example steps. Change them to fit how you work.' },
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
          { img: img('how-to-use-sequences', '03-steps.jpg', 1280, 1530, 'The Steps card with the Day and Type fields, the Written by choice, the email subject and body, and the Add step button marked') },
        ],
      },
      {
        title: 'Connect a mailbox for email steps',
        body: [
          { p: 'Email steps go out from your own email address. Go to **Email**, open the **Mailboxes** tab and click **Connect mailbox**.' },
          { ol: [
            'Sign in with your provider in one click. For sequence emails, choose **Microsoft**.',
            'Or connect with an app password: Gmail, Outlook, Zoho, GoDaddy and more.',
          ] },
          { note: 'A mailbox connected with Google one-click sign-in sends one-to-one email only. It does not send sequence emails. To send sequence emails from a Gmail address, connect it with an app password instead.' },
          { img: img('how-to-use-sequences', '04-connect-mailbox.jpg', 1280, 1053, 'The Connect a mailbox window with the one-click sign-in tiles and the app password providers marked') },
          { p: 'If you connect with an app password, also turn on **Detect replies and bounces** (1). Then when a carrier replies to one of your sequence emails, their sequence stops on its own, so nobody gets a “just following up” email after they already answered you.' },
          { img: img('how-to-use-sequences', '05-detect-replies.jpg', 1280, 1201, 'The app password form with the Detect replies and bounces switch marked') },
        ],
      },
      {
        title: 'Add carriers to the sequence',
        body: [
          { p: 'From the **Carrier list**:' },
          { ol: [
            'Tick the carriers you want.',
            'Choose **Enroll in sequence**.',
            'Click **Apply**.',
          ] },
          { img: img('how-to-use-sequences', '06-enroll-from-carrier-list.jpg', 1280, 697, 'The Carrier list with carriers ticked, the Enroll in sequence action chosen and the Apply button marked') },
          { p: 'Then pick your sequence (1) and click **Enroll** (2).' },
          { img: img('how-to-use-sequences', '07-choose-sequence.jpg', 1056, 574, 'The Enroll carriers in a sequence window with the Sequence field and the Enroll button marked') },
          { p: 'You can also add one carrier from their own page (**Enroll in sequence**), or from the sequence’s **Enrollments** tab (**Enroll carriers**).' },
        ],
      },
      {
        title: 'Work today’s steps',
        body: [
          { p: 'Each morning, open the **Power dialer**:' },
          { ol: [
            'Pick your sequence. Everyone due today is lined up, with their local time.',
            'Press **Start** and work them one by one. Every call starts from your click, through your own phone service (Google Voice, RingCentral, 8x8, Dialpad or your phone app).',
          ] },
          { img: img('how-to-use-sequences', '08-power-dialer.jpg', 1280, 1213, 'The Power dialer start screen with the sequence chosen in the call list and the Start button marked') },
          { p: 'After each call, press one key to log what happened: **1** No answer, **2** Busy, **3** Voicemail, **4** Interested, **5** Not interested, **6** Call back, **7** Follow up, **8** Converted, **9** Wrong number, **0** Do not call. DispatchDesk does the rest:' },
          { ul: [
            '**No answer, Busy or Voicemail:** the carrier moves on to the next step, and a call-back follow-up is scheduled.',
            '**Interested:** the carrier moves to Opportunities and the sequence ends.',
            '**Not interested** or **Do not call:** the sequence stops.',
            '**Wrong number:** the sequence stops if it still has calls or texts left.',
          ] },
          { p: 'Email steps don’t need you at all. They send on their own on their day, from your mailbox, as long as the carrier has an email address and isn’t marked do-not-email.' },
          { p: 'Prefer a list? Open **Prospecting**:' },
          { ol: [
            '**Today’s calls** shows every call and text due today from all your sequences and follow-ups, sorted by urgency and the carrier’s local time.',
            'Click **Log call** or **Text** right from the list.',
            'Or click **Start dialer** to go through them one by one.',
          ] },
          { img: img('how-to-use-sequences', '09-todays-calls.jpg', 1280, 1213, 'The Prospecting page with the Today’s calls tab, the Log call and Text buttons, and the Start dialer button marked') },
        ],
      },
      {
        title: 'See where every carrier is',
        body: [
          { p: 'Open your sequence to see each carrier, which step they’re on and when it’s due.' },
          { ol: [
            'Click the **Enrollments** tab.',
            '**Enroll carriers** adds more.',
            '**Step done**, **Pause** or **Stop** changes one carrier.',
            '**Start** opens today’s steps in the dialer.',
          ] },
          { img: img('how-to-use-sequences', '10-enrollments.jpg', 1280, 1016, 'The Enrollments tab of a sequence with the Enroll carriers button, the Step done, Pause and Stop buttons, and the Start button marked') },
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
