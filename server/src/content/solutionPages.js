/**
 * SEO solution pages at /<slug> (keyword plan: dispatchdeskcrm-seo-keyword-cluster.md). Plain data, no imports.
 * One source for the client pages, page titles, descriptions, sitemap, breadcrumbs and the HTML for crawlers.
 * Paragraphs and bullets may hold site links as [text](/path).
 */
export const SOLUTION_PAGES = [
  {
    slug: 'truck-dispatcher-software',
    parent: null,
    label: 'Truck dispatcher software',
    keyword: 'truck dispatcher software',
    seoTitle: 'Truck dispatcher software for independent dispatchers',
    description: 'Truck dispatcher software for independent dispatchers: find carriers in FMCSA data, call and follow up, sign them, and run their loads, invoices and statements.',
    eyebrow: 'For independent truck dispatchers',
    h1: 'Truck dispatcher software for finding, signing and running carriers',
    intro: 'Find carriers, sign them and keep their trucks loaded and paid, without a spreadsheet, a phone log and a folder of rate cons. DispatchDesk is truck dispatcher software for independent dispatchers: a sales CRM for winning carriers and a dispatch desk for running their loads.',
    outcomes: [
      { title: 'Find carriers worth calling', text: 'New carriers come from the public FMCSA census, checked for active authority and insurance and scored 0 to 100 with reasons.' },
      { title: 'Follow up without relying on memory', text: 'Calls, emails and texts line up in sequences and follow-ups, timed to each carrier’s local clock.' },
      { title: 'Keep trucks moving', text: 'Loads, rate cons, trips and driver location links sit with the carrier, so planning the next load starts from what you already know.' },
      { title: 'Know what you earned', text: 'Invoices fill in from the load, and reports show gross, dispatch fees and estimated profit by carrier, broker and lane.' },
    ],
    sections: [
      {
        heading: 'What truck dispatcher software should cover',
        paragraphs: [
          'A dispatch service does two jobs. Sales means finding carriers, calling them, following up and getting the agreement signed. Operations means booking loads, tracking trucks, invoicing brokers and showing each carrier what it made.',
          'Trucking dispatch software for a dispatch service has to handle both. In DispatchDesk, both sides live on one carrier record, keyed to its USDOT and MC numbers.',
        ],
      },
      {
        heading: 'The sales side: from lead to signed carrier',
        paragraphs: [
          'Each step hands the carrier to the next one, so nobody falls between a call and a contract.',
        ],
        bullets: [
          'Lead generator: carriers from the FMCSA Company Census, filtered by state, fleet size, cargo and authority age',
          'Carrier check: authority, insurance, safety rating, inspections and identity, summed up in one verdict',
          'Power dialer: calls through the phone service you already pay for, with the outcome logged by one key',
          'Sequences and follow-ups: the next call, email or text, in the carrier’s time zone',
          'Onboarding: one link to e-sign your dispatch agreement and upload the W-9, insurance certificate and authority letter',
        ],
      },
      {
        heading: 'The dispatch side: loads, trucks and money',
        paragraphs: [
          'Paste a load board row into the rate calculator to see rate per mile with deadhead, fuel at the weekly EIA average and the carrier’s net after your fee. Drop in a rate con and the load fields fill in. The fleet map shows each truck’s status and trip, and a PIN-protected link shares a driver’s location with the driver’s consent.',
          'Once a load delivers, its invoice draft is built from the load, detention included. Recording the payment marks the load paid, and each carrier opens its weekly statement from a private portal link.',
        ],
      },
      {
        heading: 'Freight dispatcher software for your kind of desk',
        paragraphs: [
          'The same freight dispatcher software fits different desks. These pages go deeper on each one:',
        ],
        bullets: [
          '[Truck dispatcher CRM](/truck-dispatcher-crm): carrier records, the pipeline and documents with expiry dates',
          '[Best CRM for truck dispatchers](/best-crm-for-truck-dispatchers): how a spreadsheet, a general CRM, a TMS, a load board and a dispatcher CRM compare',
          '[Truck dispatch software for small fleets](/truck-dispatch-software-for-small-fleets): the fleet map, the week board and carrier statements',
          '[Dispatch software for owner operators](/dispatch-software-for-owner-operators): rate checks, broker checks and invoices for one-truck carriers',
          '[Truck dispatching software for beginners](/truck-dispatching-software-for-beginners): the getting-started checklist, playbooks and training',
          '[FMCSA carrier leads](/fmcsa-carrier-leads): where the data comes from and what the lead generator leaves out',
          '[Carrier outreach software](/carrier-outreach-software): sequences, the power dialer and email from your own mailbox',
          '[Rate confirmation software](/rate-confirmation-software): from a PDF or a photo to a saved load',
          '[Trucking dispatch invoicing software](/trucking-dispatch-invoicing-software): invoices, detention and profit reports',
          '[Trucking detention software](/trucking-detention-software): the detention clock, the notice to the broker and TONU',
        ],
      },
    ],
    features: ['lead-generator', 'power-dialer', 'pipeline', 'loads-and-brokers', 'fleet-map', 'invoices'],
    guides: ['truck-dispatcher-crm', 'load-board-vs-crm', 'how-to-start-a-truck-dispatching-business'],
    related: ['truck-dispatcher-crm', 'fmcsa-carrier-leads', 'carrier-outreach-software'],
    faq: [
      { q: 'Is there a free trial?', a: 'Yes. Every Pro feature is free for 14 days, and you do not need a card to start.' },
      { q: 'Which phone service do I need?', a: 'The one you already use. Calls go through Google Voice, 8x8, RingCentral, Dialpad, Teams, Zoom Phone, Twilio or your phone app, and each one starts from your click.' },
      { q: 'Is there a mobile app?', a: 'No. DispatchDesk is a web app with a Chrome extension. Driver location links, the carrier onboarding link and the carrier portal open in a phone’s browser.' },
      { q: 'Can I move my carriers over from a spreadsheet?', a: 'Yes. Save the sheet as a CSV, import it, pick the pipeline stage for new carriers, and review what was created, updated and skipped.' },
    ],
  },
  {
    slug: 'truck-dispatcher-crm',
    parent: 'truck-dispatcher-software',
    label: 'Truck dispatcher CRM',
    keyword: 'truck dispatcher CRM',
    seoTitle: 'Truck dispatcher CRM: carrier pipeline and follow-ups',
    description: 'A truck dispatcher CRM keyed to USDOT and MC: a pipeline from lead to signed carrier, follow-ups in local time, documents with expiry dates, and loads.',
    eyebrow: 'For independent dispatch services',
    h1: 'A truck dispatcher CRM built around USDOT and MC numbers',
    intro: 'Know where every carrier stands, what you promised them and which documents expire next. DispatchDesk is a truck dispatcher CRM where each carrier’s sales history and dispatch work share one record.',
    outcomes: [
      { title: 'One record per carrier', text: 'Search by name, USDOT, MC or phone and open the carrier with its calls, documents, loads and lanes.' },
      { title: 'A pipeline you can read at a glance', text: 'Each stage is a column, from new lead to signed customer, and a card moves by drag and drop or from the keyboard.' },
      { title: 'No promised call-back missed', text: 'Follow-ups come due in the carrier’s local time and wait under Overdue if the day slips past.' },
      { title: 'Paperwork that does not lapse quietly', text: 'The agreement, W-9, COI and permits are kept with their expiry dates.' },
    ],
    sections: [
      {
        heading: 'Why dispatch needs its own CRM fields',
        paragraphs: [
          'A carrier is more than a name and a phone number. It has a USDOT and an MC number, an authority status, insurance, equipment, lanes, a dispatch fee and a stack of documents. A truck dispatcher CRM should know those fields before you start, not after you build them.',
          'DispatchDesk files carriers under their USDOT and MC numbers. Importing a CSV checks each row against the carriers you already have, so the same fleet does not end up on your list twice.',
        ],
      },
      {
        heading: 'Moving a carrier through the pipeline',
        paragraphs: [
          'New leads come from the lead generator, the New authority list, a carrier check, the Chrome extension or an import. In the power dialer, pressing 4 for Interested moves the carrier to Opportunities. When the carrier agrees, Send agreement creates one link to e-sign your dispatch agreement and upload documents from a phone, and the signed record stays on the carrier’s page.',
        ],
        bullets: [
          'Calls with their outcomes and notes',
          'Your dispatch fee and the carrier’s lanes',
          'Agreement, W-9, COI and permits with expiry dates',
          'Brokers, loads and lane history',
        ],
      },
      {
        heading: 'Follow-ups that keep their promise',
        paragraphs: [
          'A follow-up has a priority, a reminder lead time and, if you want, a repeat. Choose a preset like In 2 days and it is set in the carrier’s local time, with yours shown beside it. When you complete one with an outcome, a repeating follow-up books the next one by itself.',
        ],
      },
      {
        heading: 'The dispatch side on the same record',
        paragraphs: [
          'Signing a carrier does not send it off to another system. Its loads, brokers and lane history sit on the customer’s page, invoices draft from its delivered loads, and its weekly statements go out through a private portal link.',
          'On a team, sales signs the carrier and the manager hands it to a dispatcher. If someone leaves, the carrier, its calls and its files stay with the team.',
        ],
      },
    ],
    features: ['pipeline', 'carrier-check', 'follow-ups', 'carrier-onboarding', 'loads-and-brokers'],
    guides: ['truck-dispatcher-crm', 'carrier-follow-up-system', 'carrier-onboarding-checklist'],
    related: ['best-crm-for-truck-dispatchers', 'carrier-outreach-software', 'fmcsa-carrier-leads'],
    faq: [
      { q: 'What happens to duplicates when I import carriers?', a: 'A duplicate is a row with the same USDOT, MC or phone as a carrier you already have. You choose to skip it, or update it, which fills in what is empty or has changed.' },
      { q: 'Can I track when a carrier’s insurance expires?', a: 'Yes. The COI is kept on the customer’s page with its expiry date, next to the agreement, the W-9 and any permits.' },
      { q: 'Can I vet a carrier before it goes into the CRM?', a: 'Yes. Carrier check reads FMCSA public records for authority, insurance, safety rating, inspections and identity, gives a verdict, and lets you save the carrier as a lead from the result.' },
      { q: 'Where do I see the follow-ups due today?', a: 'On Today, beside appointments, check calls and overdue invoices. The Follow-ups page also lists them under Today, with anything missed under Overdue.' },
    ],
  },
  {
    slug: 'best-crm-for-truck-dispatchers',
    parent: 'truck-dispatcher-software',
    label: 'Best CRM for truck dispatchers',
    keyword: 'best CRM for truck dispatchers',
    seoTitle: 'Best CRM for truck dispatchers: how to choose',
    description: 'Compare a spreadsheet, a general CRM, a TMS, a load board and a dispatcher CRM for truck dispatching, with a checklist and when a simpler tool is enough.',
    eyebrow: 'Dispatchers comparing tools',
    h1: 'Best CRM for truck dispatchers: five kinds of tool compared',
    intro: 'Pick the tool that fits how many carriers you work and how you find new ones, not the one with the longest feature list. DispatchDesk is one option on this page: a CRM and dispatch desk made for independent truck dispatchers.',
    outcomes: [
      { title: 'A fair comparison', text: 'Each kind of tool is judged by what it was built for, so you can see where it fits and where it strains.' },
      { title: 'A short checklist', text: 'Six questions that sort out which tool your desk needs today.' },
      { title: 'An honest answer on size', text: 'If a spreadsheet already does the job, this page says so.' },
    ],
    sections: [
      {
        heading: 'Five kinds of tool dispatchers use',
        paragraphs: [
          'These are not either-or choices. You will still find freight on a load board whatever CRM you pick.',
        ],
        bullets: [
          'A spreadsheet: free and flexible. It has no reminders, no call log and no duplicate check, and it is only as current as your last edit.',
          'A general-purpose CRM: pipelines, reminders and email are there, but it has no idea what a USDOT number, an MC number or a load is. You build those fields, and the links between them, yourself.',
          'A TMS built for carriers or brokers: shaped around the company that hauls or sells the freight, with its trucks, drivers and billing. Finding and signing carriers as a dispatch service is not what it was designed around.',
          'A load board: where you find freight and post trucks. It does not track your carrier relationships, follow-ups or agreements.',
          'A dispatcher CRM: built around the carrier as your customer, from the FMCSA lead to the signed agreement, the loads and the invoices.',
        ],
      },
      {
        heading: 'Where a dispatcher CRM like DispatchDesk fits',
        paragraphs: [
          'DispatchDesk keeps the carrier at the center. Leads come from the public FMCSA census with a score and reasons. Calls go through your own phone service, and one key logs each outcome. Signed carriers get rate checks, loads, invoices and weekly statements on the same record.',
          'The trade-off is focus. It is made for dispatch services, so a carrier running its own fleet, or a broker selling freight, may be better served by a tool built for that job.',
        ],
      },
      {
        heading: 'How to choose: a checklist',
        paragraphs: [
          'Answer these before you compare feature lists. The tool that matches your answers is the one you will open every day.',
        ],
        bullets: [
          'How many carriers do you work now, and how many do you want in six months?',
          'Where will new carriers come from: referrals, a list you build, or public FMCSA data?',
          'Do you need to log calls and schedule call-backs, or is a calendar enough?',
          'Will you send outreach email in volume, or only one message at a time?',
          'Do you invoice brokers yourself, and do your carriers expect weekly statements?',
          'Will anyone else work the desk with you, now or later?',
        ],
      },
      {
        heading: 'When a simpler tool is enough',
        paragraphs: [
          'If you dispatch one or two trucks for people you already know, and you are not looking for more carriers, a spreadsheet and a calendar can carry you. Add a load board for freight and you have what the work needs.',
          'The time to move on tends to announce itself. Call-backs slip, the same carrier shows up twice, or nobody notices an insurance certificate has expired. At that point a CRM is worth the time it takes to set up.',
        ],
      },
    ],
    features: ['pipeline', 'lead-generator', 'power-dialer', 'invoices'],
    guides: ['load-board-vs-crm', 'truck-dispatcher-crm'],
    related: ['truck-dispatcher-crm', 'truck-dispatcher-software', 'truck-dispatching-software-for-beginners'],
    faq: [
      { q: 'Can I make a general-purpose CRM work for dispatching?', a: 'Yes, if you add custom fields for USDOT, MC, equipment and fees, and keep loads somewhere else. The effort goes into the setup and into keeping the two in step.' },
      { q: 'Does a CRM replace a load board?', a: 'No. A load board is where you find freight; a CRM is where you keep track of carriers, calls and agreements. DispatchDesk’s rate calculator reads a row you paste from a load board.' },
      { q: 'Is DispatchDesk a TMS?', a: 'No. It is a sales CRM and dispatch desk for the dispatch service. It tracks loads, invoices and statements, but it is organized around winning and serving carriers.' },
      { q: 'What should I look for if I plan to hire?', a: 'Roles and shared records. In DispatchDesk, a team has manager, sales and dispatcher roles, and a carrier’s calls and files stay with the team when a member leaves.' },
    ],
  },
  {
    slug: 'truck-dispatch-software-for-small-fleets',
    parent: 'truck-dispatcher-software',
    label: 'Software for small fleets',
    keyword: 'truck dispatch software for small fleets',
    seoTitle: 'Truck dispatch software for small fleets',
    description: 'Truck dispatch software for small fleets: every truck on a live map, a week board of trips, loads from booked to paid, and weekly statements for fleet owners.',
    eyebrow: 'Dispatchers for small fleets',
    h1: 'Truck dispatch software for small fleets of a few trucks each',
    intro: 'See every truck you dispatch, what it is hauling this week and what each fleet owner is owed. DispatchDesk gives dispatchers who serve small fleets a fleet map, a load board and weekly carrier statements in the same CRM where they sign those fleets.',
    outcomes: [
      { title: 'Every truck on one map', text: 'Status, location and available time for each truck, across all your carriers.' },
      { title: 'The week laid out', text: 'A week board shows every carrier’s trips, so an empty day is easy to spot.' },
      { title: 'Fleet owners who see their numbers', text: 'Each carrier opens a private link to its weekly statements and load documents.' },
      { title: 'Room for a second dispatcher', text: 'Teams split sales and dispatch work, and the records stay with the team.' },
    ],
    sections: [
      {
        heading: 'Plan the next load around the truck',
        paragraphs: [
          'Picture a dispatcher running three carriers with two to four trucks each out of Dallas. A load comes up in Memphis, and the fleet map finds the closest available truck. Click that truck to see its route, the miles left and the delivery time.',
          'Trip planning uses road routes with deadhead and loaded miles, rate per mile, fuel and weather, so the numbers are in front of you before you commit the truck.',
        ],
      },
      {
        heading: 'Loads from booked to paid',
        paragraphs: [
          'Check a load in the rate calculator, then save it with its broker. On the board, each load moves from booked to delivered to paid. The board flags which of the RC, BOL and POD are on file for each load, and reminds you when a rate confirmation is missing.',
        ],
      },
      {
        heading: 'Drivers share location from the browser',
        paragraphs: [
          'Text the driver a live-location link, or send it with Google Voice, and leave Require a PIN switched on. The driver enters the PIN in the phone’s browser and taps Start sharing. Location is shared only with the driver’s consent, and the driver can stop at any time.',
        ],
      },
      {
        heading: 'Statements for each fleet owner',
        paragraphs: [
          'A fleet owner wants to know what the trucks made this week. The carrier portal shows net, gross, rate per mile and your fee for each week, and every week opens into the loads behind it, ready to print or save as a PDF. The owner can call, text or email you from that page.',
        ],
      },
      {
        heading: 'When the desk grows',
        paragraphs: [
          'Invite teammates as managers, sales or dispatchers, and turn on only the work areas each one needs. Sales signs a new fleet, the manager hands it to a dispatcher, and the manager overview and leaderboard show how the work is going.',
        ],
      },
    ],
    features: ['fleet-map', 'loads-and-brokers', 'carrier-onboarding', 'invoices', 'teams'],
    guides: ['rate-per-mile-check-a-load', 'carrier-onboarding-checklist'],
    related: ['trucking-dispatch-invoicing-software', 'rate-confirmation-software', 'dispatch-software-for-owner-operators'],
    faq: [
      { q: 'Can I see trucks from different carriers on one map?', a: 'Yes. The fleet map shows the trucks of every carrier you dispatch, each with its status, location and trip.' },
      { q: 'What does a fleet owner see in the carrier portal?', a: 'Its own weekly statements and load documents. Nothing else in your workspace is visible through that link.' },
      { q: 'What if a driver forwards the location link?', a: 'With Require a PIN on, a forwarded link will not open without the PIN. Once the driver starts sharing, the link works only on that one phone.' },
      { q: 'How do I give a second dispatcher access?', a: 'Open Team, invite them by email and choose their role. Switch on Sees team data only if they should see the whole team’s pipeline.' },
    ],
  },
  {
    slug: 'dispatch-software-for-owner-operators',
    parent: 'truck-dispatcher-software',
    label: 'Software for owner-operators',
    keyword: 'dispatch software for owner operators',
    seoTitle: 'Dispatch software for owner operators and dispatchers',
    description: 'Dispatch software for owner operators and dispatchers who book them: rate per mile with deadhead and fuel, broker checks, loads, invoices and location links.',
    eyebrow: 'Owner-operators and their dispatchers',
    h1: 'Dispatch software for owner operators and their dispatchers',
    intro: 'Book loads that still pay after fuel and deadhead, with brokers you have checked. DispatchDesk is built for independent dispatchers who work with owner-operators, and an owner-operator who books its own freight can use the same load, broker and invoice tools.',
    outcomes: [
      { title: 'Know the real rate', text: 'Rate per mile loaded and all-in, fuel at the weekly EIA average, and the net after any dispatch fee.' },
      { title: 'Book with brokers you checked', text: 'Each broker shows its FMCSA check, its terms and how fast it pays.' },
      { title: 'Get paid without chasing paper', text: 'Invoices fill in from the delivered load and go out from your own mailbox.' },
    ],
    sections: [
      {
        heading: 'Built for dispatchers, and honest about it',
        paragraphs: [
          'DispatchDesk is made for the dispatch service. The lead generator, the power dialer and the dispatch agreement exist to find and sign owner-operators as customers. If you are an owner-operator booking your own freight, those parts will sit unused.',
          'The load side still works for a single truck: the rate calculator, broker checks, the load board, invoices and reports.',
        ],
      },
      {
        heading: 'For dispatchers who work with owner-operators',
        paragraphs: [
          'An owner-operator is a one-truck business, so the carrier record often comes down to one truck, one driver and one phone. The lead generator can filter for small fleets, such as up to three trucks, and the score gives extra weight to a real cell phone.',
          'After signing, a live-location link shows where the truck is without calling the driver mid-drive. Each week, the carrier portal shows the owner-operator the net, the gross, the rate per mile and your fee.',
        ],
      },
      {
        heading: 'For owner-operators booking their own loads',
        paragraphs: [
          'Say you run one dry van out of Georgia and book off load boards. Paste the load row into the rate calculator, type your truck’s MPG, and see what is left after fuel before you call the broker. After delivery, draft the invoice from the load and record the payment when it lands.',
        ],
        bullets: [
          'Rate calculator with deadhead and fuel',
          'Broker FMCSA check, terms and days to pay',
          'Rate con import from a PDF, a photo or pasted text',
          'Invoices with detention and the broker’s terms',
          'Estimated profit by month, broker and lane',
        ],
      },
      {
        heading: 'Calculators for between calls',
        paragraphs: [
          'The dispatch tools hold quick calculators for rate per mile and profit, factoring fees and detention, plus time zones and calling hours. Press Ctrl+K to open the command palette and jump to any of them.',
        ],
      },
    ],
    features: ['loads-and-brokers', 'carrier-check', 'invoices', 'fleet-map', 'dispatch-tools'],
    guides: ['how-to-find-owner-operators-to-dispatch', 'rate-per-mile-check-a-load'],
    related: ['truck-dispatch-software-for-small-fleets', 'rate-confirmation-software', 'trucking-dispatch-invoicing-software'],
    faq: [
      { q: 'Can an owner-operator use DispatchDesk without a dispatcher?', a: 'Yes, for loads, broker checks, invoices and reports. Because it is built for dispatch services, its lead and outreach tools are aimed at finding carriers, not freight.' },
      { q: 'How does the rate calculator price fuel?', a: 'It fills in the weekly EIA average fuel price. Add the truck’s MPG and your dispatch fee, if any, to see the carrier’s net.' },
      { q: 'Can I check a broker before I book?', a: 'Yes. Each broker row shows its FMCSA check and terms, and once you have invoiced it, how fast it has paid you.' },
    ],
  },
  {
    slug: 'truck-dispatching-software-for-beginners',
    parent: 'truck-dispatcher-software',
    label: 'Dispatching software for beginners',
    keyword: 'truck dispatching software for beginners',
    seoTitle: 'Truck dispatching software for beginners',
    description: 'Truck dispatching software for beginners: a getting-started checklist, lead generator playbooks, starter email templates, call scripts, training and community.',
    eyebrow: 'New truck dispatchers',
    h1: 'Truck dispatching software for beginners, step by step',
    intro: 'Know what to set up on day one, which carriers to call first and what to say to them. DispatchDesk is a CRM and dispatch desk for independent truck dispatchers, with a getting-started checklist, ready-made playbooks and templates, and training for people new to the work.',
    outcomes: [
      { title: 'A clear first week', text: 'A seven-step checklist puts the setup in the order you need it.' },
      { title: 'Carriers to call', text: 'A lead generator playbook sets the filters and the scoring for you.' },
      { title: 'Words to start with', text: 'Starter email templates you can edit, and a library of call scripts.' },
      { title: 'Answers when you are stuck', text: 'Training lessons, a community to ask in, and an AI dispatcher that cites your own documents.' },
    ],
    sections: [
      {
        heading: 'Start with the checklist',
        paragraphs: [
          'After you confirm your email, the dashboard shows a Getting started checklist of seven steps. The first is Choose how you call: pick the phone service you already have, such as Google Voice, and save your calling settings. Finished steps are ticked off the next time you open the app.',
          'From then on, start each morning on Today. Appointments, check calls, follow-ups and overdue invoices appear there as they come due.',
        ],
      },
      {
        heading: 'Find your first carriers with a playbook',
        paragraphs: [
          'Knowing who to call is the hard part at the start. The New MC launch playbook looks for carriers whose MC number is one to four months old, sets the filters and decides what the score weighs most. Pick your states, preview the matches, then create the generator.',
          'Every lead arrives with a score from 0 to 100 and the reasons behind it, so you can work from the top of the list down.',
        ],
      },
      {
        heading: 'Starter templates and scripts',
        paragraphs: [
          'In Email, Add starter templates gives you ready-made carrier emails to rewrite in your own words, with merge fields that fill in the carrier’s name and company. The power dialer keeps a call scripts library to read from while you talk.',
          'The AI dispatcher drafts broker emails, call scripts and objection replies from the training documents you upload, and cites them as sources. It never invents rates.',
        ],
      },
      {
        heading: 'Learn the work as you go',
        paragraphs: [
          'Training has lessons that save your progress one lesson at a time. The dispatch tools hold the numbers you will check daily: rate per mile and profit, factoring fees, detention, and time zones with calling hours.',
        ],
      },
    ],
    features: ['lead-generator', 'email', 'power-dialer', 'ai-dispatcher', 'dispatch-tools'],
    guides: ['how-to-start-a-truck-dispatching-business', 'how-to-find-carriers-fmcsa-census', 'truck-dispatcher-business-plan'],
    related: ['fmcsa-carrier-leads', 'carrier-outreach-software', 'best-crm-for-truck-dispatchers'],
    faq: [
      { q: 'Do I need dispatching experience to use it?', a: 'No. The checklist, playbooks and starter templates give you a starting point and the lessons explain the work. Learning the trade, signing carriers and talking to brokers is still up to you.' },
      { q: 'What should I set up first?', a: 'Follow the Getting started checklist from the top. Its first step is choosing how you call.' },
      { q: 'Can I ask other dispatchers questions?', a: 'Yes. In Community, write a post with a title, a category and your question, and you get a notification when someone answers.' },
      { q: 'Do I need my own AI key?', a: 'Only if AI is off on your account. Then add your own provider key and click Test; calls made with it are billed by your provider and do not count against your plan.' },
    ],
  },
  {
    slug: 'fmcsa-carrier-leads',
    parent: null,
    label: 'FMCSA carrier leads',
    keyword: 'FMCSA carrier leads',
    seoTitle: 'FMCSA carrier leads for truck dispatchers',
    description: 'FMCSA carrier leads from the public Company Census, checked for active authority and insurance, scored 0 to 100 with reasons. No purchased lists, no guessing.',
    eyebrow: 'Dispatchers looking for carriers',
    h1: 'FMCSA carrier leads, checked and scored before you call',
    intro: 'Get carrier leads that have already passed authority and insurance checks, each with a score and the reasons for it. DispatchDesk’s lead generator reads public FMCSA data and turns it into a call list inside your own CRM; it does not sell lists.',
    outcomes: [
      { title: 'Public data, plainly sourced', text: 'Each lead is saved with a note naming where its data came from.' },
      { title: 'Active authority only', text: 'Carriers without active authority and insurance on file are not saved.' },
      { title: 'A score you can read', text: 'Need, fit, reach and quality add up to 100, and every lead shows why it scored what it did.' },
      { title: 'Straight into outreach', text: 'New leads join a prospect list and can start a sequence.' },
    ],
    sections: [
      {
        heading: 'Where the data comes from',
        paragraphs: [
          'The starting point is the FMCSA Company Census, the public register of motor carriers published on data.transportation.gov. The lead generator asks it for the states you choose, newest registrations first.',
          'Authority and insurance come from FMCSA’s licensing and insurance records, including its newer Motus system. Authority history gives the real age of an MC number, and roadside inspections show who is actually on the road. When FMCSA’s QCMobile check is set up, the leads about to be saved are checked for permission to operate, and any carrier out of service is dropped.',
        ],
      },
      {
        heading: 'What the lead generator leaves out',
        paragraphs: [
          'The run summary says how many carriers were left out and why. Links to inactive or revoked carriers lower a score instead of removing the lead.',
        ],
        bullets: [
          'Carriers already in your CRM, or being worked by a teammate',
          'Numbers on your do-not-call list',
          'Carriers outside your filters, such as fleet size, equipment or safety rating',
          'Carriers whose best possible score is below your minimum',
          'Carriers on a phone or email shared by three or more carriers, which usually means a dispatch service already works with them',
          'Carriers at addresses shared by many others, like registration agents and virtual offices',
          'Carriers without active authority and insurance on file, or whose authority data does not answer',
        ],
      },
      {
        heading: 'How the score works',
        paragraphs: [
          'Each lead is scored out of 100 in four groups. Need, worth up to 35 points, rewards a new or broker-ready MC. Fit, up to 25, rewards small fleets and your equipment. Reach, up to 25, rewards a real cell phone. Quality, up to 15, rewards active authority and a clean record.',
          'A lead at 75 or more is tier A, and 55 or more is tier B. A playbook such as New MC launch moves weight between the groups.',
        ],
      },
      {
        heading: 'Carrier leads for truck dispatchers, not a list for sale',
        paragraphs: [
          'DispatchDesk does not sell lead lists. The lead generator reads free public data on your behalf, inside your account, with your filters. On paid plans, scheduled runs add new leads daily or weekly, and leads can be exported as a CSV.',
        ],
      },
      {
        heading: 'Contacting carriers is your responsibility',
        paragraphs: [
          'Public data tells you a carrier exists, not that it wants your call. You decide who to contact and how, and the rules on calls, texts and email apply to you. DispatchDesk offers guards, not legal advice: calling-hours and do-not-call guards in the dialer, unsubscribe links and a suppression list for email, and no call is placed without your click.',
        ],
      },
    ],
    features: ['lead-generator', 'carrier-check', 'market-map', 'chrome-extension', 'sequences'],
    guides: ['how-to-find-carriers-fmcsa-census', 'how-to-find-owner-operators-to-dispatch', 'how-to-get-clients-as-a-truck-dispatcher'],
    related: ['carrier-outreach-software', 'truck-dispatcher-crm', 'truck-dispatching-software-for-beginners'],
    faq: [
      { q: 'Does DispatchDesk sell carrier lists?', a: 'No. It reads public FMCSA data inside your account and saves only the carriers that pass your filters and its checks.' },
      { q: 'Why did a carrier I expected not show up?', a: 'It may already be in your CRM, share a phone with other carriers, lack active authority or insurance, or score below your minimum. The run summary gives the counts and the reasons.' },
      { q: 'How new are the carriers?', a: 'The census is read newest registrations first. The New MC launch playbook targets MCs one to four months old, and the New authority list shows recent registrations by state.' },
      { q: 'Is this page legal advice on cold outreach?', a: 'No. You are responsible for following the rules that apply to your calls, texts and emails; DispatchDesk only provides the guards described above.' },
      { q: 'Can I check one carrier instead of running a search?', a: 'Yes. Carrier check takes a USDOT or MC number, or up to 25 at once, and returns five checks and a verdict.' },
    ],
  },
  {
    slug: 'carrier-outreach-software',
    parent: null,
    label: 'Carrier outreach software',
    keyword: 'carrier outreach software',
    seoTitle: 'Carrier outreach software: calls, email, follow-ups',
    description: 'Carrier outreach software for truck dispatchers: call, email and text sequences, a power dialer with one-key outcomes, and follow-ups in local time.',
    eyebrow: 'Dispatchers who sell to carriers',
    h1: 'Carrier outreach software that keeps every follow-up on time',
    intro: 'Call, email and text carriers on a schedule, so no lead goes cold between touches. DispatchDesk is a truck dispatch CRM with email automation, a power dialer and follow-ups, sending from your own mailbox and calling through your own phone service.',
    outcomes: [
      { title: 'Every touch on schedule', text: 'Sequences line up calls, emails, texts and tasks inside each carrier’s business hours.' },
      { title: 'Calls without the busywork', text: 'Press C to call, then one number key to log what happened.' },
      { title: 'Promises kept', text: 'Each call-back lands under Today on the day it is due.' },
      { title: 'Your name in the inbox', text: 'Emails go out from your own address, with merge fields and unsubscribe links.' },
    ],
    sections: [
      {
        heading: 'A truck dispatcher follow-up system built from sequences',
        paragraphs: [
          'A sequence is a cadence of steps, for example a call on day one, an email the next day, then a text. It keeps to business hours in each carrier’s time zone, skips weekends, and has daily limits and a cooldown. Enrolled carriers move through the steps on their own: emails send from your connected mailbox, while calls and texts wait in your queue.',
        ],
      },
      {
        heading: 'The power dialer',
        paragraphs: [
          'Pick who to work, whether today’s queue, a sequence or a prospect list, and press Start. The queue is ordered by priority and each carrier’s local time, behind calling-hours and do-not-call guards. Calls go through Google Voice, 8x8, RingCentral, Dialpad, Teams, Zoom Phone, Twilio or your phone app, and nothing is dialed until you say so.',
        ],
        bullets: [
          '1 No answer, 2 Busy, 3 Voicemail',
          '4 Interested, 5 Not interested',
          '6 Call back, 7 Follow up, 8 Converted',
          'C calls the carrier, S skips to the next one',
        ],
      },
      {
        heading: 'Trucking sales follow-up that does not rely on memory',
        paragraphs: [
          'Logging an outcome lets you set the next follow-up date on the spot. Follow-ups sort into overdue, today and upcoming, with priority, repeats and a reminder lead time. Call, email or text straight from the row, or snooze it to later today, tomorrow or next week.',
        ],
      },
      {
        heading: 'Email automation from your own mailbox',
        paragraphs: [
          'Connect a Google, Microsoft or SMTP mailbox; it is checked before it is saved, and passwords and tokens are stored encrypted. Gmail is for one-to-one mail, so sequences, bulk sends and truck posts need SMTP or Outlook.',
          'Starter templates give you emails to edit, with merge fields for the company and first name. Automations take care of routine steps, such as enrolling every new carrier in your outreach sequence. Unsubscribe links and a suppression list keep email away from carriers who opted out.',
        ],
      },
      {
        heading: 'Calling from any web page',
        paragraphs: [
          'Found a carrier on SAFER or a load board? The Chrome extension lists every phone, USDOT and MC number on the page, calls through your provider and adds the carrier to your CRM. Alt+Shift+D opens the power dialer and Google Voice side by side.',
        ],
      },
    ],
    features: ['sequences', 'power-dialer', 'follow-ups', 'email', 'chrome-extension'],
    guides: ['carrier-follow-up-sequence', 'power-dialer-for-dispatchers', 'carrier-follow-up-system'],
    related: ['fmcsa-carrier-leads', 'truck-dispatcher-crm', 'truck-dispatching-software-for-beginners'],
    faq: [
      { q: 'Can I send sequences from a Gmail account?', a: 'No. A connected Gmail mailbox sends one-to-one email only. Connect an SMTP or Outlook mailbox for sequences, bulk email and truck posts.' },
      { q: 'Does the dialer place calls automatically?', a: 'No. Every call starts when you press C or click Call, and it goes through your own phone service.' },
      { q: 'Will sequence emails go out at night or on weekends?', a: 'No. They send in business hours in each carrier’s time zone, skip weekends, and stay within your mailbox’s and your plan’s daily limits.' },
      { q: 'What happens when a carrier says yes on the call?', a: 'Press 4 for Interested and the carrier moves to Opportunities. From its page, send your dispatch agreement as one link to sign and upload documents.' },
    ],
  },
  {
    slug: 'rate-confirmation-software',
    parent: 'truck-dispatcher-software',
    label: 'Rate confirmation software',
    keyword: 'rate confirmation software for dispatchers',
    seoTitle: 'Rate confirmation software for dispatchers',
    description: 'Rate confirmation software for dispatchers: drop a rate con PDF or photo to fill in the load, check the broker against FMCSA, and track the RC, BOL and POD.',
    eyebrow: 'Dispatchers booking loads',
    h1: 'Rate confirmation software for dispatchers: from PDF to load',
    intro: 'Turn a rate con into a complete load without retyping it, and see which paperwork each load still needs. DispatchDesk is a CRM and dispatch desk for independent truck dispatchers, and its rate confirmation import reads a PDF, a photo or pasted text.',
    outcomes: [
      { title: 'No retyping', text: 'The load fields fill in from the rate con.' },
      { title: 'Read on your device', text: 'The file is read in your browser, and only its text is sent.' },
      { title: 'Broker checked', text: 'The broker’s MC, phone and email from the rate con can be checked against FMCSA.' },
      { title: 'Paperwork tracked', text: 'The load board marks whether the RC, BOL and POD are on file.' },
    ],
    sections: [
      {
        heading: 'How the import works',
        paragraphs: [
          'Drop a PDF or a photo of the rate con, or paste its text. The load fields fill in for you to check, and you can attach the file to the load as its rate confirmation.',
        ],
        bullets: [
          'A PDF: its text is read in the browser',
          'A scan or a phone photo: OCR runs on your device',
          'Pasted text: copied straight from the rate con',
          'In every case, only the text is sent to fill in the load',
        ],
      },
      {
        heading: 'Check the broker on the rate con',
        paragraphs: [
          'A rate con names the broker, and the details printed on it should match FMCSA. Check the broker’s MC, phone and email from the rate con against FMCSA before the truck rolls.',
          'Each broker page also adds up your loads with it, the revenue and the average rate per mile, next to its terms and how fast it pays your invoices.',
        ],
      },
      {
        heading: 'Check the numbers, then save the load',
        paragraphs: [
          'Before you accept, the rate calculator shows rate per mile loaded and all-in with deadhead, fuel at the weekly EIA price and the carrier’s net after your fee. Say a dispatcher in Ohio gets a rate con for a reefer load to Atlanta: drop the PDF, check the fields, confirm the broker and save the load.',
        ],
      },
      {
        heading: 'RC, BOL and POD on every load',
        paragraphs: [
          'The load board moves each load from booked to delivered to paid. It shows whether the rate confirmation, the bill of lading and the proof of delivery are on file. Drag a load to Booked without a rate con and you get a reminder. When you email the invoice, the POD and BOL go with it.',
        ],
      },
    ],
    features: ['loads-and-brokers', 'carrier-check', 'invoices', 'dispatch-tools'],
    guides: ['rate-per-mile-check-a-load'],
    related: ['trucking-dispatch-invoicing-software', 'trucking-detention-software', 'truck-dispatch-software-for-small-fleets'],
    faq: [
      { q: 'Is my rate con file uploaded so it can be read?', a: 'No. A PDF’s text is read in your browser, and a scan or photo is read by OCR on your device; only the text is sent to fill in the load. The file is saved with the load when you attach it as its rate confirmation.' },
      { q: 'Does it work with a phone photo of a rate con?', a: 'Yes. A photo or a scan is read by OCR on your device, and the load fields fill in from the text it finds.' },
      { q: 'Which load documents does the board track?', a: 'The rate confirmation, the bill of lading and the proof of delivery. A load without its rate confirmation gets a reminder.' },
      { q: 'Can my carrier see the load documents?', a: 'Yes, through the carrier portal: a private link that shows the carrier its own load documents and weekly statements, and nothing else.' },
    ],
  },
  {
    slug: 'trucking-dispatch-invoicing-software',
    parent: 'truck-dispatcher-software',
    label: 'Dispatch invoicing software',
    keyword: 'trucking dispatch invoicing software',
    seoTitle: 'Trucking dispatch invoicing software with detention',
    description: 'Trucking dispatch invoicing software: invoices from the load with detention, payments recorded, weekly carrier statements, profit reports and broker pay speed.',
    eyebrow: 'Dispatchers who bill brokers',
    h1: 'Trucking dispatch invoicing software, from delivered load to paid',
    intro: 'Bill every delivered load, spot what is late and see which carriers, brokers and lanes earn. DispatchDesk is a CRM and dispatch desk for independent truck dispatchers, with invoices, detention, carrier statements and profit reports built on the load record.',
    outcomes: [
      { title: 'Invoices without retyping', text: 'Line haul, detention, broker terms and the remit-to come from the load.' },
      { title: 'Detention that gets billed', text: 'A clock with free time runs from check-ins or the times you enter.' },
      { title: 'Carriers who see their week', text: 'Weekly statements open from a private portal link.' },
      { title: 'Profit by lane', text: 'Gross, dispatch fees and estimated profit by month, carrier, broker and lane.' },
    ],
    sections: [
      {
        heading: 'From delivered load to paid invoice',
        paragraphs: [
          'Open Invoices, click New invoice and create a draft next to the delivered load. Email it from your connected mailbox with the POD and BOL attached. When the broker pays, record the payment; paid in full marks the load paid.',
          'The cards at the top of Invoices show what is open, what is past due and what you have collected.',
        ],
      },
      {
        heading: 'Detention tracking software for trucking',
        paragraphs: [
          'Detention is easy to lose when nobody writes the times down. The detention clock runs from the driver’s check-ins or the times you enter, with free time taken into account. You can email the broker a detention notice, and the detention goes onto the invoice.',
          'If a truck is ordered and then not used, record the TONU on the load. See [trucking detention software](/trucking-detention-software) for how the clock, the notice and TONU work.',
        ],
      },
      {
        heading: 'Carrier statements and the portal',
        paragraphs: [
          'Each carrier gets its statements through a private link: net, gross, rate per mile and your fee, week by week. A week opens into its loads, ready to print or save as a PDF. The link shows that carrier’s statements and load documents and nothing else in your workspace.',
        ],
      },
      {
        heading: 'Truck dispatcher profit reports',
        paragraphs: [
          'Reports add up your gross, your dispatch fees and estimated profit after fuel and other costs. Pick a date range to see it month by month, then compare carriers, brokers and lanes. You might find a lane that pays well per mile but runs through a broker that pays slowly.',
          'Under Broker payments, the Pays in column shows how fast each broker pays, measured from your own invoices, and a past-due invoice turns it red.',
        ],
      },
    ],
    features: ['invoices', 'loads-and-brokers', 'carrier-onboarding', 'dispatch-tools'],
    guides: ['rate-per-mile-check-a-load', 'truck-dispatcher-business-plan'],
    related: ['rate-confirmation-software', 'trucking-detention-software', 'truck-dispatch-software-for-small-fleets'],
    faq: [
      { q: 'Can detention go on the same invoice as the line haul?', a: 'Yes. Detention from the load fills into the invoice draft along with the line haul and the broker’s terms.' },
      { q: 'Where does the broker pay speed come from?', a: 'From your own invoices to that broker, not from outside data. A past-due invoice turns the figure red.' },
      { q: 'Can I print a weekly carrier statement?', a: 'Yes. In the carrier portal, each week opens into its loads, ready to print or save as a PDF.' },
      { q: 'Is the profit figure exact?', a: 'It is an estimate after fuel and other costs, so it is only as good as the costs you record. Keep your books in your accounting system as well.' },
    ],
  },
  {
    slug: 'trucking-detention-software',
    parent: 'truck-dispatcher-software',
    label: 'Trucking detention software',
    keyword: 'trucking detention software',
    seoTitle: 'Trucking detention software for dispatchers',
    description: 'Trucking detention software for dispatchers: a clock per stop with free time, a detention notice to the broker, TONU on the load and detention on the invoice.',
    eyebrow: 'Dispatchers with trucks at the dock',
    h1: 'Trucking detention software: track the clock and bill detention pay',
    intro: 'Record when the truck arrived and left, see when free time ended, and put the detention on the invoice. DispatchDesk is a CRM and dispatch desk for independent truck dispatchers, with detention tracking for dispatchers and TONU built into every load.',
    outcomes: [
      { title: 'Times on the load', text: 'Arrival and departure are kept for the pickup and the delivery.' },
      { title: 'Free time counted', text: 'The clock uses the free time on the load, or 2 hours when it is blank.' },
      { title: 'A notice in one click', text: 'A drafted email to the broker, sent from your own mailbox.' },
      { title: 'Billed with the load', text: 'Detention hours and a TONU go onto the broker invoice.' },
    ],
    sections: [
      {
        heading: 'Detention pay depends on the times you can show',
        paragraphs: [
          'Detention is only paid when you can show the times. A broker will ask when the truck arrived, when the appointment was, when free time ended and when the truck left. If those times live in a text thread or in the driver’s memory, the detention pay is hard to claim.',
          'DispatchDesk keeps the times on the load, next to the appointment and the rate. It records times and amounts. Whether detention or a TONU is paid depends on the rate confirmation and the broker.',
        ],
      },
      {
        heading: 'How detention tracking works',
        paragraphs: [
          'Each load has a Stops & detention tab with one card for the pickup and one for the delivery.',
        ],
        bullets: [
          'Set Free time before detention (hours) and Detention rate ($/hr) on the load. The [rate confirmation import](/rate-confirmation-software) fills them in when the rate con states them.',
          'When the truck gets to a stop, click Arrived now. A driver who shares location through your driver link can check in at the stop instead.',
          'When the truck leaves, click Departed now. Click Enter a time to record a time afterwards.',
          'The badge on each stop reads Not arrived, In free time, On detention or Departed. While detention is running, the card shows the time and the amount so far.',
          'Click Put … h on the load to copy the recorded hours into the load’s Detention hours.',
        ],
      },
      {
        heading: 'How the clock is counted',
        paragraphs: [
          'The clock starts at the later of the arrival and the start of the appointment, so a truck that arrives early is not on detention early. Free time comes from the load, and 2 hours are used when it is blank. Billable time runs from the end of free time to the departure, or to now while the truck is still on site. The amount is the billable hours times the load’s detention rate per hour.',
          'On the Today board, the At the dock tab lists the trucks that have arrived and not left, with the free time that is left or how long detention has been running. Detention that is running also shows in the urgent group.',
        ],
      },
      {
        heading: 'The detention notice to the broker',
        paragraphs: [
          'Click Detention notice for pickup, or for delivery, and an email to the broker opens with the facts already written: the load, the facility, the arrival time, the appointment, when free time ended and the rate. Read it, change what you want and click Send now.',
          'The email goes out from your own mailbox, and nothing is sent until you click. The notice button needs a broker on the load, and sending needs a connected mailbox.',
        ],
      },
      {
        heading: 'TONU: truck ordered, not used',
        paragraphs: [
          'When the broker cancels after your truck was dispatched, record the TONU on the same tab. Type the TONU amount from the rate confirmation or from what the broker agreed, write an evidence note and click Record TONU. Recording a TONU cancels the load, so do it only when the load will not move.',
          'A canceled load normally cannot be invoiced. A load with a TONU can: open its Invoices tab and click Invoice the broker.',
        ],
      },
      {
        heading: 'Detention on the invoice',
        paragraphs: [
          'Once the detention hours and the rate are on the load, the broker invoice gets a detention line next to the line haul. See [trucking dispatch invoicing software](/trucking-dispatch-invoicing-software) for invoices, payments and carrier statements.',
          'The step-by-step guide with screenshots is [How to track detention and record a TONU](/help/how-to-track-detention-and-tonu). For a quick sum without a load, the detention calculator is one of the [dispatch tools](/features/dispatch-tools).',
        ],
      },
    ],
    features: ['loads-and-brokers', 'invoices', 'dispatch-tools', 'fleet-map'],
    guides: ['rate-per-mile-check-a-load'],
    related: ['trucking-dispatch-invoicing-software', 'rate-confirmation-software', 'truck-dispatch-software-for-small-fleets'],
    faq: [
      { q: 'How much free time does the detention clock use?', a: 'The free time on the load, from the field Free time before detention (hours). When that field is blank, 2 hours are used.' },
      { q: 'Does detention start early when the truck arrives before its appointment?', a: 'No. The clock starts at the later of the arrival and the start of the appointment, so an early truck is not on detention until free time has run out after the appointment starts.' },
      { q: 'Can the driver record the arrival?', a: 'Yes. A driver who shares location through your driver link can check in at a stop, and that time shows on the load as a driver check-in. You can also click Arrived now and Departed now yourself.' },
      { q: 'Which time zone are the stop times in?', a: 'The times on each stop card are shown in the facility’s local time. When you enter a time by hand, you type it in your own time zone.' },
      { q: 'What do I need before I send a detention notice?', a: 'A broker on the load and a connected mailbox. The notice is a draft you read first, and it is sent from your own mailbox when you click Send now.' },
      { q: 'Does DispatchDesk make the broker pay detention?', a: 'No. It records the times and the amounts and drafts the notice. Whether detention or a TONU is paid depends on the rate confirmation and the broker.' },
    ],
  },
];

export const SOLUTION_BY_SLUG = Object.fromEntries(SOLUTION_PAGES.map((p) => [p.slug, p]));
