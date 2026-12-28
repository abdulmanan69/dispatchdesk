/** Help Center articles (leadsA). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';
const TEAM_NOTE = 'On a team, this page is part of the **Leads & sales** tools. If you do not see it in the menu, ask your team manager to turn it on for you.';

const LEAD_GENERATOR = {
  slug: 'how-to-use-the-lead-generator',
  group: 'leads',
  title: 'How to use Find leads',
  description: 'Find new, scored carrier leads from the FMCSA Census in DispatchDesk with one click, or save a search that runs by hand or on a schedule. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-29',
  feature: 'lead-generator',
  appPath: '/app/lead-generator',
  appLabel: 'Open Find leads',
  intro: '**Find leads** searches the public FMCSA Census. It finds carriers that match your filters, leaves out the ones you already have, scores the rest and adds the best ones to your CRM as leads. Use **Quick search** for a search right now, or save a search as a generator to run it again by hand or on a schedule.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Find leads',
      body: [
        { p: 'In the left menu, click **Find leads**.' },
        { ol: [
          'The tabs at the top switch between **All carriers** (your carrier list), **Find leads** and **Import CSV**.',
          '**Quick search** is the fast way: pick states and click **Find leads**. The next step explains it.',
          'Click **New generator** to save a search you want to run again.',
          'The card at the top shows **Leads generated this month** and **Generator profiles** (how many generators you have) against your plan’s limits, and whether your plan includes scheduled runs.',
          'Each generator has its own card with its filters, its last run and a **Run now** button.',
          '**Run history** lists your latest runs.',
        ] },
        { img: img('how-to-use-the-lead-generator', '01-lead-generator-page.jpg', 1280, 2850, 'The Find leads page with its tabs, the Quick search card, the New generator button, the usage card, a generator card and the Run history marked') },
        { p: 'If you have no generators yet, the page shows **No saved generators** and a **Create your first generator** button.' },
      ],
    },
    {
      title: 'Find leads with one click',
      body: [
        { p: 'You do not need to name or save anything first.' },
        { ol: [
          '**States**: click each state you want, up to 15, or click **Select all** under a region name.',
          '**Fleet up to** and **Authority newer than** set the size and the age of the carriers. **How many** sets how many leads one search may add (100, 150 or 200). Leave **Has MC authority** ticked to get only carriers with an MC number.',
          '**Equipment** is optional. Click the trailer types you book.',
          'Click **Find leads**. A search can take a minute or two.',
          '**More filters and schedule** opens the **New generator** window with these filters filled in.',
        ] },
        { img: img('how-to-use-the-lead-generator', '11-find-leads.jpg', 1280, 1100, 'The Quick search card with the States chips, the fleet, authority and How many fields, the Equipment chips, the Find leads button and More filters and schedule marked') },
        { p: 'When the search ends, a window lists the new leads. It is the same window as in “Run it and look at the new leads” below. The leads are now in your CRM, in the **All Leads** stage of the Pipeline. Nobody is called or emailed.' },
        { p: 'A quick search adds only carriers with a phone number and active authority, and with a lead score of 40 or more.' },
        { p: 'The page remembers your last search. Click **Find leads** again with the same filters and the search continues where the last one stopped, so you get new carriers. In **Run history**, these searches are named **Quick search**.' },
      ],
    },
    {
      title: 'Start from a playbook and name it',
      body: [
        { p: 'Click **New generator**. The **New generator** window opens.' },
        { ol: [
          'Under **Start from playbooks**, click a card to fill in the filters for a common kind of lead. You can click more than one card. Click a card again to turn it off. You can change every filter afterwards.',
          'Type a **Name** you will recognise later, like “Georgia and Tennessee new MCs”.',
        ] },
        { img: img('how-to-use-the-lead-generator', '02-playbook-and-name.jpg', 1280, 702, 'The New generator window with the playbook cards and the Name field marked') },
        { p: 'A playbook is optional. [How to choose lead filters and playbooks](/help/how-to-choose-lead-filters) explains each one.' },
      ],
    },
    {
      title: 'Pick states, cargo, fleet size and authority age',
      body: [
        { ol: [
          '**States**: the states are grouped by region: **Northeast**, **Southeast**, **Midwest**, **Southwest** and **West**. Click each state you want, up to 15, or click **Select all** under a region name to take its states at once. A generator needs at least one state.',
          '**Cargo hauled**: click the cargo types you want, up to 12. A carrier matches if it hauls any of them. Leave all off for any cargo.',
          '**Fleet from** and **Fleet up to** set the number of trucks.',
          '**Authority older than** and **Authority newer than** set how long ago the carrier registered with FMCSA.',
          'Tick what a lead must have: **Has a phone number**, **Has an email**, **Has MC authority**, **Active authority only (FMCSA licensing)**.',
        ] },
        { img: img('how-to-use-the-lead-generator', '03-states-cargo-fleet.jpg', 1280, 855, 'The States chips, the Cargo hauled chips, the fleet and authority age fields and the four requirement checkboxes marked') },
        { note: 'Keep **Active authority only (FMCSA licensing)** on unless you have a reason not to. With it on, every lead is checked against FMCSA licensing before it is saved, and only carriers with active authority are added.' },
      ],
    },
    {
      title: 'Narrow it down with More filters',
      body: [
        { p: '**More filters** holds seven groups: **Location**, **Operation**, **Size and equipment**, **Authority and safety**, **Contact quality**, **Authenticity** and **Insurer**. Click a group to open it.' },
        { ol: [
          'A group shows how many of its filters are on, for example **(1 on)**.',
          'A playbook turns on the filters it needs. Here **New MC launch** set the MC age in **Authority and safety**.',
          'Groups with nothing on stay closed until you click them.',
        ] },
        { img: img('how-to-use-the-lead-generator', '04-more-filters.jpg', 1280, 301, 'The More filters groups, with the Operation and Authority and safety groups showing filters turned on, and the closed Insurer group marked') },
        { p: 'Every filter in these groups is explained in [How to choose lead filters and playbooks](/help/how-to-choose-lead-filters).' },
      ],
    },
    {
      title: 'Choose what happens to new leads',
      body: [
        { ol: [
          '**Leads per run**: how many leads one run may add (100, 150 or 200). A run adds fewer when fewer carriers match or your plan’s monthly limit is reached.',
          '**Minimum lead score**: carriers that score below this are skipped. See [How to read the lead score and tiers](/help/how-to-read-the-lead-score).',
          '**Pipeline stage**: put new leads in **Lead** or **Prospecting**.',
          '**Add to prospect list**: pick one of your lists, or **New list…** to make one. Choose **No list** to skip this.',
          '**Enroll in sequence**: new leads start this sequence right away. Only active sequences are listed.',
          '**Run on a schedule**: turn it on and pick **Daily** or **Weekly**. Leave it off to run the generator by hand.',
        ] },
        { img: img('how-to-use-the-lead-generator', '05-delivery-and-schedule.jpg', 1280, 407, 'The Leads per run, Minimum lead score, Pipeline stage, Add to prospect list and Enroll in sequence fields and the Run on a schedule switch marked') },
        { note: 'A scheduled run only adds leads and sends you a notification. It never places calls for you.' },
      ],
    },
    {
      title: 'Preview the matches, then create the generator',
      body: [
        { ol: [
          'Click **Preview matches**. You need at least one state for this.',
          'The line above the table says how many carriers were scanned and how many were left out, with the reason.',
          'The **Lead** column shows each carrier’s tier (A, B or C) and score. Best leads come first.',
          'The small labels under the name are the reasons behind the score.',
          '**Check** opens the full carrier check for that carrier.',
          'Happy with it? Click **Create generator**. When you edit a generator, this button says **Save**.',
        ] },
        { img: img('how-to-use-the-lead-generator', '06-preview-matches.jpg', 1280, 1152, 'The preview table in the New generator window with the Preview matches button, the counts line, a lead score, the signal labels, the Check button and the Create generator button marked') },
        { p: 'A preview looks at the first part of the list only. It saves nothing and does not count against your plan.' },
      ],
    },
    {
      title: 'Read the generator card',
      body: [
        { ol: [
          'The card sums up the generator: **Playbook**, **Fleet**, **Authority**, **Cargo**, **Requires**, **Each run**, **List** and **Sequence**.',
          'The pencil opens the generator so you can change it.',
          'The bin deletes it.',
          'The badge shows how the last run ended and how many leads it added. A scheduled generator also shows when the next run is due.',
          'The switch turns scheduled runs on or off. It reads **Runs daily** or **Runs weekly** when on and **Manual** when off.',
          '**Run now** runs the generator right away.',
        ] },
        { img: img('how-to-use-the-lead-generator', '07-generator-card.jpg', 880, 892, 'A generator card with its summary rows, the edit and delete buttons, the last run line, the schedule switch and the Run now button marked') },
      ],
    },
    {
      title: 'Run it and look at the new leads',
      body: [
        { p: 'Click **Run now**. A run can take a minute or two. When it ends, a window shows what it found.' },
        { ol: [
          'How the run ended, and how many carriers it read, found already in your CRM, scored too low or skipped for authority. A second line lists other reasons carriers were left out.',
          'A plain sentence about the run. Here it also says the leads were enrolled in the sequence.',
          'Each new lead with its tier and score. Click a name to open the carrier.',
          '**Priority**: tier A leads are marked **Hot**, tier B leads **High**, tier C leads **Normal**.',
          '**Open call queue** takes you to **Prospecting**.',
          '**Done** closes the window.',
        ] },
        { img: img('how-to-use-the-lead-generator', '08-run-result.jpg', 1280, 1460, 'The run result window with the counts, the run message, a lead score, the Priority column, the Open call queue button and the Done button marked') },
        { p: 'If the generator has no sequence, the window also shows **Enroll these leads** so you can put them into a sequence now.' },
        { p: 'A run reads part of the FMCSA list each time. The next run continues where the last one stopped, so you keep getting new carriers and not the same ones.' },
      ],
    },
    {
      title: 'Check the Run history',
      body: [
        { p: '**Run history** shows your last 50 runs, newest first.' },
        { ol: [
          '**Trigger**: **Scheduled** or **Manual**.',
          '**Status**: **Completed**, **Plan limit** (your monthly limit was reached), **All matches checked** (the run reached the end of the list) or **Failed**.',
          '**Added** is how many leads were saved. **Scanned** is how many carriers the run read.',
          '**Note** explains the result. Hold the mouse over it to read all of it.',
        ] },
        { img: img('how-to-use-the-lead-generator', '09-run-history.jpg', 1280, 706, 'The Run history table with the Trigger, Status, Added, Scanned and Note columns marked') },
        { p: 'When you see **All matches checked** and few new leads, widen the filters: add states, allow a longer authority age, or ask for fewer contact details.' },
      ],
    },
    {
      title: 'Change or delete a generator',
      body: [
        { p: 'Click the pencil on a card to change a generator, then **Save**. If you change the filters or the minimum score, the next run starts again from the top of the list.' },
        { p: 'To remove a generator, click the bin on its card.' },
        { ol: [
          'Click **Delete** to confirm. Leads it already created stay in your CRM.',
          '**Cancel** keeps the generator.',
        ] },
        { img: img('how-to-use-the-lead-generator', '10-delete.jpg', 1056, 496, 'The Delete generator question with the Delete and Cancel buttons marked') },
      ],
    },
  ],
  goodToKnow: [
    'Every run skips carriers that are already in your CRM, carriers a teammate already has, phone numbers of carriers you marked do not call, and email addresses on your do-not-email list.',
    'Each new lead gets a lead score, a tier and a note that says where the score came from. It is added to the list and the sequence you chose, and your “carrier created” automations run for it.',
    'With **Active authority only (FMCSA licensing)** on, a run adds nothing if FMCSA licensing cannot be reached. The run shows **Failed**, and you can try again a few minutes later.',
    'FMCSA limits how fast its data can be read. When it slows a search down, DispatchDesk waits and tries again by itself. If the search still has to stop early, it keeps the leads it found and the run says so. Click **Find leads** again a minute later and the search continues from there.',
    'Leads from **Quick search** count toward the leads you can generate each month. A quick search does not count as one of your generators.',
    'The number of generators, the leads you can generate each month and the total number of carriers depend on your plan. **Run on a schedule** needs a plan that includes scheduled runs. See **Billing** in the app or [the pricing page](/pricing).',
    'A scheduled generator runs about once a day or once a week, counted from the time you turned the schedule on. You get a notification when a scheduled run adds leads, or when it ends in any way other than **Completed**.',
    TEAM_NOTE,
  ],
  related: ['how-to-choose-lead-filters', 'how-to-read-the-lead-score', 'how-to-find-carriers', 'how-to-use-sequences'],
};

const LEAD_FILTERS = {
  slug: 'how-to-choose-lead-filters',
  group: 'leads',
  title: 'How to choose lead filters and playbooks',
  description: 'What each playbook and each lead filter does in the DispatchDesk Find leads and Find carriers, so your searches bring back carriers worth calling.',
  published: '2026-12-23',
  updated: '2026-12-29',
  feature: 'lead-generator',
  appPath: '/app/lead-generator',
  appLabel: 'Open Find leads',
  intro: 'Filters decide which carriers a search brings back. Find leads and Find carriers share the same lead filters, and Find leads adds playbooks: ready-made sets of filters for common kinds of leads. This guide explains each one.',
  lead: LEAD,
  steps: [
    {
      title: 'Start from a playbook',
      body: [
        { p: 'Open **Find leads**, click **New generator** and look at **Start from playbooks**.' },
        { ol: [
          'There are nine playbooks. Each card says who it finds and, in small print, which filters it sets.',
          'Click a card to use it. It replaces the filters, keeps your states and name, and suggests a minimum lead score. Click it again to turn it off.',
          '**Owner-operators by equipment** also asks for the **Equipment you book**. Click each type you work with.',
        ] },
        { img: img('how-to-choose-lead-filters', '01-playbooks.jpg', 1280, 633, 'The nine playbook cards with Owner-operators by equipment chosen and the Equipment you book choices marked') },
        { p: 'You can choose more than one card. The filters then widen to cover every playbook you chose: a range runs from the lowest minimum to the highest maximum, and a requirement such as a phone stays only when every chosen playbook has it. The lowest of their minimum scores is suggested.' },
        { ul: [
          '**New MC launch**: 1 to 5 trucks, MC granted 30 to 120 days ago, with a cell phone or an email.',
          '**Broker-ready 90-180 days**: 1 to 10 trucks, MC granted 90 to 180 days ago, with a phone.',
          '**Owner-operators by equipment**: 1 to 3 trucks, interstate and for-hire, with the equipment you pick.',
          '**Underused trucks**: 1 to 10 trucks that ran under 60,000 miles per truck last year.',
          '**Growing small fleets**: 4 to 15 trucks with an MCS-150 updated in the last 6 months.',
          '**Reefer specialists**: 1 to 10 trucks, reefer.',
          '**Flatbed specialists**: 1 to 10 trucks, flatbed.',
          '**Hotshot / box truck**: 1 to 5 trucks, straight trucks only.',
          '**All active small carriers**: 1 to 10 trucks with a phone. The widest search.',
        ] },
        { p: 'A playbook also changes what the lead score weighs most. For example, **New MC launch** gives more weight to how much the carrier needs a dispatcher. With several playbooks the score uses the average of their weights.' },
      ],
    },
    {
      title: 'Set the main filters',
      body: [
        { ol: [
          '**States**: up to 15, grouped by region. Required.',
          '**Cargo hauled**: up to 12 cargo types from the carrier’s FMCSA record. A carrier matches if it lists any of them.',
          '**Fleet from** and **Fleet up to**: the number of trucks (power units).',
          '**Authority older than** and **Authority newer than**: how long ago the carrier registered with FMCSA, from 1 month to 5 years.',
          '**Has a phone number**, **Has an email**, **Has MC authority** and **Active authority only (FMCSA licensing)**.',
        ] },
        { img: img('how-to-choose-lead-filters', '02-main-filters.jpg', 1280, 855, 'The States, Cargo hauled, fleet size and authority age filters and the four requirement checkboxes marked') },
        { p: '**Has a phone number** only counts numbers that can be real. Placeholder numbers do not pass.' },
      ],
    },
    {
      title: 'Location and Operation',
      body: [
        { ol: [
          '**ZIP prefixes**: the first 3 to 5 digits of a ZIP code, separated by commas. Use it to stay inside one metro area.',
          '**Counties**: 3-digit county FIPS codes. They apply inside the states you chose.',
          '**Interstate only** keeps carriers that cross state lines. **For-hire only (authorized for hire)** leaves out private fleets that haul their own goods.',
          '**Hazmat**: **Any**, **Hazmat carriers only** or **No hazmat**.',
        ] },
        { img: img('how-to-choose-lead-filters', '03-location-and-operation.jpg', 1280, 351, 'The Location group with ZIP prefixes and Counties, and the Operation group with Interstate only, For-hire only and Hazmat marked') },
      ],
    },
    {
      title: 'Size and equipment, Authority and safety',
      body: [
        { ol: [
          '**Drivers min** and **Drivers max**: the number of drivers on the FMCSA record.',
          '**CDL drivers min**: at least this many drivers with a CDL.',
          '**Miles per truck max**: yearly miles per truck from the MCS-150. Under 60,000 means trucks sit idle.',
          '**Equipment**: Dry van, Reefer, Flatbed, Car hauler, Tanker, Hotshot or Box truck. FMCSA does not record equipment, so it is worked out from cargo types and vehicle counts.',
          '**MC age from (days)** and **MC age up to (days)**: days since the MC was granted. 0 to 90 is a new authority, 90 to 180 is broker-ready.',
          '**MCS-150 updated within**: keeps carriers that updated their FMCSA form lately, which is a sign of an active business.',
          '**Leave out Unsatisfactory safety ratings** is on to begin with. **Leave out Conditional safety ratings** is off until you tick it.',
        ] },
        { img: img('how-to-choose-lead-filters', '04-size-and-authority.jpg', 1280, 451, 'The Size and equipment group and the Authority and safety group with the driver, mileage, equipment, MC age, MCS-150 and safety rating filters marked') },
      ],
    },
    {
      title: 'Contact quality and Authenticity',
      body: [
        { ol: [
          '**Has a cell phone** and **Has a cell phone or an email** keep carriers you can reach directly.',
          '**Leave out shared contacts** is on to begin with. A phone or email used by 3 or more carriers usually belongs to a dispatch service or an agent, so that carrier likely has a dispatcher already.',
          '**Email type**: **Any email**, **Leave out free email (Gmail, Yahoo, Outlook)** or **Leave out company email domains**.',
          '**Leave out shared addresses (virtual offices, registration agents)** is on to begin with. It skips carriers registered at an address many carriers share.',
          '**Leave out carriers linked to inactive or revoked carriers** is off to begin with. A shared phone, email or address with a shut-down carrier can also be a family business, so it only lowers the score unless you tick this.',
        ] },
        { img: img('how-to-choose-lead-filters', '05-contact-and-authenticity.jpg', 1280, 352, 'The Contact quality group and the Authenticity group with the cell phone, shared contacts, Email type, shared addresses and linked carriers filters marked') },
      ],
    },
    {
      title: 'Insurer',
      body: [
        { p: 'This filter looks at the company on the carrier’s current primary liability (BIPD) policy, from FMCSA insurance filings.' },
        { ol: [
          'Choose **Insurer is one of these** or **Insurer is not one of these**.',
          'Type an insurer name or pick one from the list, then click **Add**. You can add up to 20.',
          'Your insurers show below. Click the x on one to remove it.',
        ] },
        { img: img('how-to-choose-lead-filters', '06-insurer.jpg', 1280, 310, 'The Insurer group with the rule choice, the insurer name field with the Add button, and the added insurer marked') },
        { p: 'Progressive includes United Financial and Artisan & Truckers, the names it files under.' },
      ],
    },
  ],
  goodToKnow: [
    'In **Find carriers**, the same seven groups sit under **Lead filters** in the **Search the census** card. Playbooks are in Find leads only.',
    'Start wide. If a run ends with **All matches checked** and few leads, add states, widen the authority age or drop a contact requirement.',
    'Changing the filters or the minimum score of a saved generator makes its next run start again from the top of the list.',
    'If FMCSA cannot answer a shared contact, shared address, MC age or insurer lookup, the carrier is kept and the check is skipped for it. Only the active authority check must succeed.',
    'Equipment is a best guess from FMCSA cargo types and vehicle counts. Confirm it on the first call.',
  ],
  related: ['how-to-use-the-lead-generator', 'how-to-read-the-lead-score', 'how-to-find-carriers'],
};

const LEAD_SCORE = {
  slug: 'how-to-read-the-lead-score',
  group: 'leads',
  title: 'How to read the lead score and tiers',
  description: 'What the DispatchDesk lead score from 0 to 100 means, how tiers A, B and C are set, and what the small signal labels under a carrier name tell you.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'lead-generator',
  appPath: '/app/lead-generator',
  appLabel: 'Open Find leads',
  intro: 'Every carrier found by Find leads or Find carriers gets a lead score from 0 to 100 and a tier: A, B or C. The score comes only from public FMCSA data. It tells you who to call first. It is not a safety rating.',
  lead: LEAD,
  steps: [
    {
      title: 'Read the tier, the score and the signals',
      body: [
        { p: 'You see the score in Find leads preview and run results, and in the **Find carriers** results.' },
        { ol: [
          '**Tier A** (green) is a score of 75 or more: the best fit.',
          '**Tier B** (amber) is 55 to 74: a good fit.',
          '**Tier C** (gray) is under 55: a weak fit.',
          'The small labels under the name are the signals: the reasons behind the score. Hold the mouse over one to see its points.',
          'Red and amber labels are warnings and always come first. **Shared contact** means the same phone or email is on other carriers too, so this carrier may already have a dispatcher.',
        ] },
        { img: img('how-to-read-the-lead-score', '01-score-and-signals.jpg', 1280, 774, 'A list of leads with a tier A, a tier B and a tier C score, the signal labels and a red Shared contact warning marked') },
        { p: 'The score adds up four parts:' },
        { ul: [
          '**Need** (up to 35 points): how much the carrier needs a dispatcher now. A new MC, a broker-ready MC of 90 to 180 days, a recently updated MCS-150 and underused trucks add points. A shared contact or a dispatch email address takes points away.',
          '**Fit** (up to 25): owner-operators and small fleets, interstate for-hire carriers, known equipment, and carriers in your own time zone.',
          '**Reachability** (up to 25): a cell phone counts most, then a phone, an email, a deliverable address and a named officer.',
          '**Quality** (up to 15): active authority with insurance on file and a clean record add points. A Conditional or Unsatisfactory rating, an earlier revocation, a high crash rate or a shared address take points away.',
        ] },
        { p: 'A playbook moves weight between the four parts. The total is always out of 100.' },
      ],
    },
    {
      title: 'Sort and filter your list by score',
      body: [
        { p: 'Saved leads keep their score. Open **Carrier list**.' },
        { ol: [
          'Click the **Lead score** column to sort by it. Carriers without a score come last.',
          'Each carrier shows its tier and score.',
          'Use **Any lead tier** to show one tier only.',
        ] },
        { img: img('how-to-read-the-lead-score', '02-carrier-list.jpg', 1280, 1192, 'The Carrier list sorted by the Lead score column, with a score and the lead tier filter marked') },
      ],
    },
    {
      title: 'See the score on a carrier’s page',
      body: [
        { ol: [
          'Under the carrier’s name you see the tier, the score and the three strongest reasons.',
          'Leads added by Find leads also get a priority from their tier: tier A shows **Hot**, tier B shows **High priority**.',
        ] },
        { img: img('how-to-read-the-lead-score', '03-carrier-page.jpg', 1280, 682, 'A carrier page header with the lead score line and the Hot badge marked') },
        { p: 'Find leads also adds a note to each new lead that lists every signal with its points.' },
      ],
    },
  ],
  goodToKnow: [
    'In Find leads, **Minimum lead score** skips carriers below the score you pick. **55+ (tiers A and B)** is a good place to start.',
    'The score is worked out when the lead is found or saved. It does not change later by itself.',
    'Carriers you add by hand or import from CSV have no lead score.',
    'A low score does not mean a bad carrier, and a high score does not replace vetting. Use **Carrier check** before you sign anyone.',
    'Some labels only inform and add no points, like the equipment types after the first one, **Hazmat** and the insurer name.',
  ],
  related: ['how-to-use-the-lead-generator', 'how-to-choose-lead-filters', 'how-to-use-carrier-check'],
};

const CARRIER_CHECK = {
  slug: 'how-to-use-carrier-check',
  group: 'leads',
  title: 'How to use Carrier check',
  description: 'Look up any carrier in DispatchDesk by USDOT, MC, name, phone or email and read its FMCSA authority, insurance, safety and inspection record before you book.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-check',
  appPath: '/app/carrier-check',
  appLabel: 'Open Carrier check',
  intro: 'Carrier check looks up any carrier in FMCSA’s public records and puts the answer on one page: operating authority, insurance, safety rating, roadside inspections, crashes and other carriers that share its contact details. Use it before you call, sign or book a carrier.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Carrier check and search',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Carrier check**.' },
        { ol: [
          '**Search** looks up one carrier.',
          '**Bulk check** takes a list of numbers. See [How to check many carriers at once](/help/how-to-bulk-check-carriers).',
          'Type a USDOT number, an MC number, a company name, a phone number or an email address.',
          'Click **Check carrier**.',
        ] },
        { img: img('how-to-use-carrier-check', '01-carrier-check-page.jpg', 1280, 906, 'The Carrier check page with the Search and Bulk check tabs, the search box and the Check carrier button marked') },
        { p: 'How the box reads what you type:' },
        { ul: [
          'Text with an @ is an email address.',
          'A number that starts with MC, MX or FF is a docket number. A number that starts with DOT or USDOT is a USDOT number.',
          'Ten or more digits are a phone number.',
          'A shorter number is tried as a USDOT number and as an MC number.',
          'Anything else is a company name. Type at least two characters.',
        ] },
      ],
    },
    {
      title: 'Pick the carrier from the results',
      body: [
        { p: 'An exact USDOT or MC number opens the carrier straight away. A name, phone or email shows a list of up to 25 carriers.' },
        { ol: [
          'Each row shows the name, USDOT and MC numbers, city, trucks and the date the USDOT number was added. Click a row to open it.',
          'The badge on the right is the operating authority from FMCSA licensing.',
          'A red badge such as **Authority inactive** tells you the carrier cannot haul for hire right now.',
        ] },
        { img: img('how-to-use-carrier-check', '02-search-results.jpg', 1280, 675, 'Three carriers matching a name search, with a result row, an Active badge and an Authority inactive badge marked') },
      ],
    },
    {
      title: 'Read the top of the profile',
      body: [
        { ol: [
          '**All N results** takes you back to the list.',
          'The links **Summary**, **Authority**, **Insurance**, **Safety**, **Inspections**, **Company**, **Fleet**, **Related** and **Sources** jump to that part of the page.',
          'The carrier’s name, USDOT and MC numbers, and how old its MC is.',
          'Badges for the authority and the safety rating.',
          '**Save as lead** adds the carrier to your list. If you already have it, the button reads **Open in my list**.',
          '**Refresh** asks FMCSA again. **Data as of** shows when this copy was read.',
        ] },
        { img: img('how-to-use-carrier-check', '03-profile-header.jpg', 1280, 343, 'The top of a carrier profile with the back link, the section links, the carrier name, the badges, Save as lead and Refresh marked') },
      ],
    },
    {
      title: 'Start with the verdict and the checklist',
      body: [
        { p: 'The **Summary** answers the question first, then shows the reason for each part.' },
        { ol: [
          'The verdict: **No red flags**, **Review before booking** or **Do not book**. While inspections and related carriers are still loading it reads **Checking**.',
          '**Operating authority**: is the authority active, and since when.',
          '**Insurance**: the liability (BIPD) insurance on file and the insurer.',
          '**Safety rating**: the FMCSA rating. Most small carriers are not rated.',
          '**Inspections and crashes**: out-of-service rates against the national average, and crashes.',
          '**Identity and contact**: other carriers that share this carrier’s phone, email or address.',
          'Labels that sum up the main facts.',
        ] },
        { img: img('how-to-use-carrier-check', '04-verdict-and-checklist.jpg', 1280, 690, 'The Summary with a No red flags verdict, the five checklist rows and the fact labels marked') },
        { p: 'Click a checklist row to jump to the section with the details. One failed row makes the verdict **Do not book**. A warning with no failed row makes it **Review before booking**.' },
      ],
    },
    {
      title: 'Check authority and insurance',
      body: [
        { ol: [
          '**Authority** shows the **Status**, the **MC age (authority since)** and **Revoked before**.',
          '**History** lists each authority event with its date, such as an application received, a grant or a revocation.',
          '**Insurance** shows what FMCSA requires and what is on file: **BIPD required**, **BIPD on file**, **Cargo** and **Bond**.',
          '**Policies on file** lists each policy with the insurer, the policy number and the date it took effect.',
          '**Cancellations and replacements** lists older policies and when they ended.',
        ] },
        { img: img('how-to-use-carrier-check', '05-authority-and-insurance.jpg', 1280, 841, 'The Authority and Insurance sections with the status, the authority history, the required and filed insurance, the policies and the cancellations marked') },
      ],
    },
    {
      title: 'Look at safety, inspections and crashes',
      body: [
        { ol: [
          '**Safety rating** shows the FMCSA rating: Satisfactory, Conditional, Unsatisfactory or **Not rated**.',
          'Four tiles for the last 24 months: **Inspections**, **Vehicle OOS**, **Driver OOS** and **Crashes**. OOS means out of service.',
          'The **Out-of-service rate** table sets the carrier’s vehicle and driver rates next to the national average. A rate needs 5 or more inspections.',
          '**Violations by category** shows what inspectors wrote up most.',
          '**Inspection reports** lists the latest inspections. Click one to open its violations. **Show all N reports** shows the whole list.',
        ] },
        { img: img('how-to-use-carrier-check', '06-safety-and-inspections.jpg', 1280, 1703, 'The Safety rating and Inspections and crashes sections with the rating, the four tiles, the out-of-service table, violations by category and the inspection reports marked') },
        { p: 'The section also shows **Inspections by year**, **Where it was inspected** and **Trucks and trailers seen at inspections**. When the carrier has crashes on record, they are listed too.' },
      ],
    },
    {
      title: 'Check the company, fleet and compliance',
      body: [
        { ol: [
          '**Company and contact**: legal name, USDOT status, officers, dockets, phone, email and both addresses.',
          '**Operation and cargo**: interstate or intrastate, for hire or private, hazmat, and the cargo the carrier reported.',
          '**Fleet and equipment**: power units, and trucks, tractors and trailers owned or leased.',
          '**Drivers and mileage**: drivers, CDL holders and the yearly mileage the carrier reported.',
          '**Compliance**: when the MCS-150 form was last updated, and whether a USDOT number or authority was revoked before.',
        ] },
        { img: img('how-to-use-carrier-check', '07-company-fleet-compliance.jpg', 1280, 1062, 'The Company and contact, Operation and cargo, Fleet and equipment, Drivers and mileage and Compliance sections marked') },
      ],
    },
    {
      title: 'Look for related carriers',
      body: [
        { p: '**Related carriers** lists other carriers that have the same phone, email or street address in the FMCSA census.' },
        { ol: [
          'The related carrier, with its numbers, start date and city.',
          'What it shares: for example **Same phone**.',
          '**Check** opens that carrier’s own profile.',
        ] },
        { img: img('how-to-use-carrier-check', '08-related-carriers.jpg', 1280, 357, 'The Related carriers section with one related carrier, its Same phone label and the Check button marked') },
        { note: 'A shared detail is a reason to ask, not proof of a problem. Family fleets and separate authorities of one company share details too.' },
      ],
    },
    {
      title: 'See where the data comes from',
      body: [
        { ol: [
          '**Sources** lists each FMCSA data set, the date of its data and whether it answered.',
          '**SAFER snapshot** opens the carrier’s page on FMCSA’s own SAFER site in a new tab.',
        ] },
        { img: img('how-to-use-carrier-check', '09-sources.jpg', 1280, 800, 'The Sources section with the list of FMCSA data sets and the SAFER snapshot button marked') },
        { p: 'If a source did not answer, its section says so. Click **Refresh** to try again.' },
      ],
    },
  ],
  goodToKnow: [
    'Carrier check reads public FMCSA data. It is a help for your own vetting, not a guarantee. Look at the SAFER snapshot before you book a load.',
    '**Save as lead** counts toward your plan’s limits for leads saved per day and carriers in your list. See **Billing** or [the pricing page](/pricing).',
    'On other pages, such as **Find carriers** and **New authority**, the **Check** button opens the same profile in a window. **Open full page** takes you here.',
    'BASIC percentiles and the live allowed-to-operate status show only when your DispatchDesk workspace has an FMCSA web key set up.',
    'A saved carrier keeps its profile for 24 hours. Click **Refresh** when you need the newest data.',
    'If you look up many new carriers within a minute, the app asks you to wait a moment before the next one.',
  ],
  related: ['how-to-bulk-check-carriers', 'how-to-read-a-readiness-report', 'how-to-find-carriers', 'how-to-use-new-authority'],
};

const BULK_CHECK = {
  slug: 'how-to-bulk-check-carriers',
  group: 'leads',
  title: 'How to check many carriers at once',
  description: 'Paste up to 25 USDOT or MC numbers into Carrier check in DispatchDesk and see each carrier’s authority, insurance and USDOT status in one table.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-check',
  appPath: '/app/carrier-check',
  appLabel: 'Open Carrier check',
  intro: 'When you have a list of carriers to vet, you do not need to look them up one by one. Bulk check takes up to 25 USDOT or MC numbers and shows the main facts for each carrier in one table.',
  lead: LEAD,
  steps: [
    {
      title: 'Paste your numbers',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Carrier check**.' },
        { ol: [
          'Click the **Bulk check** tab.',
          'Paste or type your numbers, one per line. Commas, semicolons and tabs work too, so you can paste a column from a spreadsheet.',
          'The button counts what you entered. Click **Check N carriers**.',
          'You can check up to 25 numbers at a time.',
        ] },
        { img: img('how-to-bulk-check-carriers', '01-paste-numbers.jpg', 1280, 702, 'The Bulk check tab with six numbers typed in the box, the Check 6 carriers button and the 25 at a time note marked') },
        { p: 'A plain number is tried as a USDOT number and as an MC number. Write “MC” before a number, like “MC 2135517” or “MC-2139240”, to look it up as an MC number only.' },
      ],
    },
    {
      title: 'Read the results',
      body: [
        { p: 'The **Results** table has one row for each line you entered, in the same order.' },
        { ol: [
          '**Authority**: the operating authority from FMCSA licensing, such as **Active**, **Authority inactive** or **Authority pending**.',
          '**Insurance**: **On file** or **None on file**.',
          '**USDOT**: the status of the USDOT number.',
          '**Trucks** and the date the **MCS-150** form was last updated.',
          '**No FMCSA record** means FMCSA has no carrier with that number. **Not a USDOT or MC number** means the line was not a number.',
          '**Check** opens the carrier’s full profile.',
        ] },
        { img: img('how-to-bulk-check-carriers', '02-results.jpg', 1280, 478, 'The Results table with the Authority, Insurance, USDOT, Trucks and MCS-150 columns, a No FMCSA record row and the Check button marked') },
      ],
    },
    {
      title: 'Open one carrier',
      body: [
        { ol: [
          'After you click **Check**, the carrier’s full profile opens on the **Search** tab.',
          'Read the verdict and the checklist first. [How to use Carrier check](/help/how-to-use-carrier-check) explains every section.',
          'Click **Bulk check** to go back to the tab. Your results are not kept there, so open the carriers you need in new browser tabs or run the check again.',
        ] },
        { img: img('how-to-bulk-check-carriers', '03-open-one-carrier.jpg', 1280, 1176, 'A carrier profile opened from the bulk results, with the carrier name, the No red flags verdict and the Bulk check tab marked') },
      ],
    },
  ],
  goodToKnow: [
    'Bulk check takes USDOT and MC numbers only. To search by name, phone or email, use the **Search** tab.',
    'Authority and insurance are checked live against FMCSA licensing each time.',
    'Bulk check does not save anything to your list. Open a carrier and click **Save as lead** to keep it.',
    'If you paste more than 25 numbers, only the first 25 are checked.',
  ],
  related: ['how-to-use-carrier-check', 'how-to-read-a-readiness-report', 'how-to-find-carriers'],
};

const FIND_CARRIERS = {
  slug: 'how-to-find-carriers',
  group: 'leads',
  title: 'How to use Find carriers',
  description: 'Search the public FMCSA Company Census in DispatchDesk by state, city, name or number, read the lead score, and save the carriers you want to your list.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'lead-generator',
  appPath: '/app/discover',
  appLabel: 'Open Find carriers',
  intro: 'Find carriers is a live search of the public FMCSA Company Census. You pick a state, a city, a name or a number, look at the carriers that match, and save the ones you want to your list. Use it when you want to choose leads by hand. For a saved search that runs again and again, use Find leads.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Find carriers',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Find carriers**.' },
        { ol: [
          'The labels at the top show the data sources and whether they are available.',
          '**Search the census** is where you set your search.',
          '**Quick lookup** finds one carrier by its USDOT or MC number.',
          '**Results** shows the carriers after you search.',
        ] },
        { img: img('how-to-find-carriers', '01-find-carriers-page.jpg', 1280, 1970, 'The Find carriers page with the data source labels, the Search the census card, the Quick lookup card and the empty Results card marked') },
        { p: TEAM_NOTE },
      ],
    },
    {
      title: 'Set your search',
      body: [
        { p: 'Fill in at least one of **State**, **City**, **Company name contains**, **USDOT** or **MC**. Everything else is optional.' },
        { ol: [
          '**State** and **City**: where the carrier is based.',
          '**Company name contains**: part of the carrier’s name.',
          '**USDOT** and **MC**: an exact number.',
          '**Trucks min** and **Trucks max**: the fleet size.',
          '**Registered ≥ months ago** and **Registered ≤ months ago**: how long ago the carrier registered with FMCSA. For carriers in their first year, type 12 in the second box.',
          '**Order**: **Newest registrations first**, **Best leads first (each page)** or **USDOT number**.',
          '**Active authority only**, **Has MC number (for-hire)** and **Has email on file**. The first two are on when you open the page.',
        ] },
        { img: img('how-to-find-carriers', '02-search-fields.jpg', 736, 1326, 'The Search the census card with the state and city, name, number, trucks, registered, order fields and the three checkboxes marked') },
        { note: '**Best leads first (each page)** sorts the carriers on the page you are looking at by lead score. It does not sort the whole census.' },
      ],
    },
    {
      title: 'Add lead filters and search',
      body: [
        { ol: [
          '**Lead filters** are the same seven groups as in Find leads: **Location**, **Operation**, **Size and equipment**, **Authority and safety**, **Contact quality**, **Authenticity** and **Insurer**.',
          'Click a group to open it. The number next to **Lead filters** shows how many filters are on.',
          'Click **Find leads**.',
        ] },
        { img: img('how-to-find-carriers', '03-lead-filters.jpg', 736, 924, 'The Lead filters groups in the search card with one filter on, and the Find leads button marked') },
        { p: 'Each filter is explained in [How to choose lead filters and playbooks](/help/how-to-choose-lead-filters).' },
      ],
    },
    {
      title: 'Read the results',
      body: [
        { p: 'The title of the results card shows the source and the time the data was read. You get up to 50 carriers on a page.' },
        { ol: [
          '**Lead**: the tier and the lead score. See [How to read the lead score and tiers](/help/how-to-read-the-lead-score).',
          '**Carrier**: the name, the USDOT and MC numbers, and the reasons behind the score.',
          '**Phone**: click the number to save the carrier and call it. See the next steps.',
          '**Email** and **Location**.',
          '**Trucks**, **Equipment** and **Authority**. The authority comes from FMCSA licensing.',
          '**Registered**: the date the carrier registered with FMCSA.',
          '**In your list** means you already saved this carrier. Click it to open the carrier.',
          '**Check** opens the full Carrier check for this carrier in a window.',
        ] },
        { img: img('how-to-find-carriers', '04-results.jpg', 1280, 1077, 'The results table with the Lead, Carrier, Phone, Email, Location, Trucks, Equipment, Authority and Registered columns, an In your list link and the Check button marked') },
      ],
    },
    {
      title: 'See what was hidden and move between pages',
      body: [
        { ol: [
          'With **Active authority only** on, carriers without active authority are hidden. The line tells you how many. Untick the box and search again to see them.',
          'Your lead filters can hide carriers too. The line tells you how many and why.',
          'The note explains the **Equipment** column. Equipment is worked out from the cargo the carrier reported, and it stays blank when that is not clear.',
          '**Previous** and **Next** move between pages.',
        ] },
        { img: img('how-to-find-carriers', '05-notices-and-pages.jpg', 1280, 1077, 'The results card with the hidden carriers lines at the top, and the equipment note and the Previous and Next buttons at the bottom marked') },
      ],
    },
    {
      title: 'Select carriers and save them',
      body: [
        { ol: [
          'Tick the carriers you want. Carriers already in your list cannot be selected.',
          'The box in the header selects every carrier on the page.',
          'To start outreach right away, pick one of your active sequences in **Add to sequence**. Leave it on **Don’t add to a sequence** to only save.',
          'Click **Save N to my list**, or **Save N and add to sequence**.',
        ] },
        { img: img('how-to-find-carriers', '06-select-and-save.jpg', 1280, 600, 'Three carriers ticked in the results, with the select all box, the Add to sequence menu and the Save 3 and add to sequence button marked') },
        { p: 'When you save, DispatchDesk reads each carrier from FMCSA again, checks its authority, leaves out carriers you already have, and stores the lead score with the carrier.' },
      ],
    },
    {
      title: 'Start working the new leads',
      body: [
        { ol: [
          'If you picked a sequence, a line shows how many carriers were added to it.',
          '**Dismiss** hides the line.',
          '**Start** opens the Power dialer with that sequence.',
          'The saved carriers now show **In your list**.',
        ] },
        { img: img('how-to-find-carriers', '07-added-to-sequence.jpg', 1280, 647, 'The results after saving, with the carriers added to sequence line, the Dismiss and Start buttons and an In your list link marked') },
        { p: 'You can also click a phone number in the **Phone** column. DispatchDesk saves that carrier to your list first, then starts the call with your calling app, so the call is logged on the carrier.' },
      ],
    },
    {
      title: 'Look up one carrier by number',
      body: [
        { ol: [
          'In **Quick lookup**, type a USDOT number, or an MC number that starts with “MC”, like “MC-123456”.',
          'Click **Look up**.',
          'You see the name, the numbers, the phone, the city, the authority and the number of trucks.',
          'Click **Save to my list**. If you already have the carrier, the button reads **Open in CRM**.',
        ] },
        { img: img('how-to-find-carriers', '08-quick-lookup.jpg', 736, 732, 'The Quick lookup card with an MC number typed in, the Look up button, the carrier found and the Save to my list button marked') },
      ],
    },
    {
      title: 'Decide about carriers without active authority',
      body: [
        { p: 'DispatchDesk checks the authority again when you save. If a carrier’s authority is not active, it asks before saving.' },
        { ol: [
          'The window names the carrier and what FMCSA licensing shows.',
          '**Save anyway** saves the carrier to your list.',
          '**Cancel** leaves it out.',
        ] },
        { img: img('how-to-find-carriers', '09-authority-not-active.jpg', 1056, 576, 'The Authority is not active window with the reason, the Save anyway button and the Cancel button marked') },
        { p: 'If FMCSA licensing does not answer, the window reads **Operating authority not verified** and gives the same two choices.' },
      ],
    },
  ],
  goodToKnow: [
    'Every search reads live FMCSA data. Nothing is loaded in advance.',
    'Saving counts toward your plan’s limits for leads saved per day and carriers in your list. See **Billing** or [the pricing page](/pricing).',
    'On a team, a label with a teammate’s name on a row means that teammate already has the carrier. DispatchDesk asks before you save it.',
    'A carrier you save here starts in **All Leads**, and any automation you set for new carriers runs.',
    'Only active sequences show in **Add to sequence**.',
    'You can save up to 200 carriers in one go.',
  ],
  related: ['how-to-use-the-lead-generator', 'how-to-choose-lead-filters', 'how-to-read-the-lead-score', 'how-to-use-carrier-check', 'how-to-use-sequences'],
};

const NEW_AUTHORITY = {
  slug: 'how-to-use-new-authority',
  group: 'leads',
  title: 'How to use New authority',
  description: 'Find carriers that registered with FMCSA in the last 7 to 180 days in DispatchDesk, check each one, and add the ones you want to your list or a sequence.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'lead-generator',
  appPath: '/app/new-authority',
  appLabel: 'Open New authority',
  intro: 'New authority lists carriers by how long ago they registered with FMCSA, one state at a time. New carriers often have no dispatcher yet, and many brokers only start to work with them after 90 or 180 days. This page helps you reach them at the right moment.',
  lead: LEAD,
  steps: [
    {
      title: 'Open New authority',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **New authority**.' },
        { ol: [
          'The card at the top holds the time window and the filters.',
          'The list below stays empty until you pick a state. It shows **Pick a state**.',
        ] },
        { img: img('how-to-use-new-authority', '01-new-authority-page.jpg', 1280, 694, 'The New authority page with the filter card and the empty list that asks you to pick a state marked') },
        { p: TEAM_NOTE },
      ],
    },
    {
      title: 'Pick a window and a state',
      body: [
        { ol: [
          'Click a window. **Last 7 days**, **Last 30 days**, **Last 90 days** and **Last 180 days** show carriers that registered in that time. **Reaching 90 days** and **Reaching 180 days** show carriers that reach that age in the next 7 days.',
          'Pick a **State**. This is required. The page remembers your state for next time in this browser.',
          '**Equipment or cargo** narrows the list to one equipment type (reefer, flatbed, tanker or car hauler) or one cargo class.',
          'Tick **Has an email on file** to show only carriers with an email address.',
        ] },
        { img: img('how-to-use-new-authority', '02-window-and-state.jpg', 1280, 203, 'The filter card with the six window buttons, the State menu, the Equipment or cargo menu and the Has an email on file checkbox marked') },
        { note: 'Use **Reaching 90 days** and **Reaching 180 days** to call a carrier just before more brokers open up to it.' },
      ],
    },
    {
      title: 'Read the list',
      body: [
        { p: 'The list shows up to 50 carriers on a page, newest first.' },
        { ol: [
          'The title repeats your window and state. Under it you see the source, the time it was read and the newest record in that state.',
          '**Carrier**: the name, the USDOT and MC numbers and the email. It says “docket pending” when the MC number is not active yet.',
          '**Registered**: the date and how many days ago.',
          '**Phone**: click it to save the carrier and call it with your calling app.',
          '**Authority**: the operating authority from FMCSA licensing. New carriers are often still **Authority pending**.',
          '**Location** and **Trucks**.',
          '**Status**: **New** means the carrier is not in your list.',
          '**In your list** means you already have it. Click it to open the carrier.',
        ] },
        { img: img('how-to-use-new-authority', '03-results.jpg', 1280, 853, 'The list of carriers registered in the last 90 days in Texas with the title, the columns, a New status and an In your list link marked') },
      ],
    },
    {
      title: 'Check a carrier before you add it',
      body: [
        { p: 'Each row has three buttons on the right.' },
        { ol: [
          '**Check** opens the full Carrier check for this carrier in a window.',
          'The clipboard button opens the readiness report. See [How to read a carrier readiness report](/help/how-to-read-a-readiness-report).',
          'The person button adds this one carrier to your list. It is hidden for carriers you already have.',
        ] },
        { img: img('how-to-use-new-authority', '04-row-actions.jpg', 1180, 422, 'Three rows of the list with the Check button, the readiness report button and the add to my list button marked') },
      ],
    },
    {
      title: 'Add several carriers at once',
      body: [
        { ol: [
          'Tick the carriers you want.',
          'To start outreach right away, pick one of your active sequences in **Add to sequence**. Leave it on **No sequence** to only add them.',
          'Click **Add N to my list**.',
        ] },
        { img: img('how-to-use-new-authority', '05-select-and-add.jpg', 1280, 469, 'Two carriers ticked in the list, with the Add to sequence menu and the Add 2 to my list button marked') },
        { p: 'You can add up to 50 carriers at a time. The **Add to sequence** menu shows only when you have an active sequence.' },
      ],
    },
    {
      title: 'See what was added',
      body: [
        { ol: [
          'A message tells you how many carriers were added, and how many went into the sequence. It also says when some were already in your list or over your plan’s limit.',
          'The carriers you added now show **In your list**.',
        ] },
        { img: img('how-to-use-new-authority', '06-added.jpg', 1280, 896, 'The list after adding two carriers, with the Added 2 to your list message and the two In your list links marked') },
        { p: 'New carriers start in **All Leads**. DispatchDesk reads each one from FMCSA again before it saves it.' },
      ],
    },
    {
      title: 'When a teammate already has the carrier',
      body: [
        { p: 'On a team, DispatchDesk warns you before two people work the same carrier.' },
        { ol: [
          'The window tells you who has the carrier.',
          '**Add anyway** adds it to your list too.',
          '**Cancel** leaves it with your teammate.',
        ] },
        { img: img('how-to-use-new-authority', '07-teammate-has-it.jpg', 1056, 536, 'The Teammates already have this window with the name of the teammate, the Add anyway button and the Cancel button marked') },
      ],
    },
    {
      title: 'Read the notes and move between pages',
      body: [
        { ol: [
          'A label with a teammate’s name in **Status** means that teammate already has the carrier.',
          'The note under the list explains the dates and the authority.',
          '**Previous** and **Next** move between pages.',
        ] },
        { img: img('how-to-use-new-authority', '08-notes-and-pages.jpg', 1280, 243, 'The bottom of the list with a teammate label in the Status column, the note about dates and authority and the Previous and Next buttons marked') },
        { p: 'If a window is empty you see **No carriers in this window**. Try a wider window or another state.' },
      ],
    },
  ],
  goodToKnow: [
    '**Registered** is the date the USDOT number was added to the FMCSA census. The MC authority can be granted later, so always look at the **Authority** column.',
    'The list shows carriers with an active USDOT number, an MC number and a phone number. Carriers without a phone or an MC number are not listed.',
    'Authority is shown, not filtered. You can add a carrier whose authority is still pending and follow up when it turns active.',
    'When you click a phone number, the carrier is saved to your list first, so the call is logged on it. The call starts in your calling app only after your click.',
    'Adding carriers counts toward your plan’s limits. See **Billing** or [the pricing page](/pricing).',
    'Any automation you set for new carriers runs for carriers you add here.',
  ],
  related: ['how-to-read-a-readiness-report', 'how-to-use-carrier-check', 'how-to-find-carriers', 'how-to-use-the-lead-generator', 'how-to-use-sequences'],
};

const READINESS = {
  slug: 'how-to-read-a-readiness-report',
  group: 'leads',
  title: 'How to read a carrier readiness report',
  description: 'Open the readiness report for a new carrier in DispatchDesk and read its registration dates, the 90 and 180 day marks and eight checks from FMCSA data.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-check',
  appPath: '/app/new-authority',
  appLabel: 'Open New authority',
  intro: 'The readiness report is a short summary of one new carrier, built only from public FMCSA data. It tells you how old the registration is, when the carrier reaches 90 and 180 days, and whether the basics are in place: USDOT, MC, authority, insurance and contact details.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the report',
      body: [
        { p: 'Open **New authority**, pick a window and a state, and find the carrier. See [How to use New authority](/help/how-to-use-new-authority).' },
        { ol: [
          'Click the clipboard button at the end of the carrier’s row.',
        ] },
        { img: img('how-to-read-a-readiness-report', '01-open-the-report.jpg', 1280, 208, 'A row in the New authority list with the readiness report button at the end of the row marked') },
      ],
    },
    {
      title: 'Read the dates and the broker note',
      body: [
        { ol: [
          'The MC number, the USDOT number, the city and the number of trucks.',
          '**Registered (census)** is the date the carrier registered and how many days ago. **90 days** and **180 days** are the dates it reaches those ages.',
          'The sentence under the dates says what the age means for brokers. Many brokers ask for 90 or 180 days of authority before they set up a carrier.',
          '**This carrier is in your list.** shows when you already saved it. On a team, you see a teammate’s name here when they have it.',
        ] },
        { img: img('how-to-read-a-readiness-report', '02-dates-and-broker-note.jpg', 1280, 569, 'The top of a readiness report with the carrier numbers, the three date boxes, the broker note and the in your list notice marked') },
      ],
    },
    {
      title: 'Go through the eight checks',
      body: [
        { p: 'A green tick means OK. An amber triangle means look closer. A red cross means a problem. A gray question mark means the answer is not known. The source of each check is on the right.' },
        { ol: [
          '**USDOT registration active**: the USDOT number is active in the census.',
          '**MC docket status**: the MC number and its status. A carrier with no MC number shows **MC number** with a red cross.',
          '**Operating authority**: active, pending or inactive, from FMCSA licensing.',
          '**Liability insurance (BIPD) on file**: the amount on file with FMCSA.',
          '**Cargo insurance on file**: the cargo insurance on file with FMCSA.',
          '**Out-of-service order**: whether FMCSA has put the carrier out of service.',
          '**Authority age for broker setups**: amber under 90 days, with the date the carrier reaches the next mark.',
          '**Contact details**: whether a phone, an email and an address are on file. A missing phone is a red cross.',
        ] },
        { img: img('how-to-read-a-readiness-report', '03-checks.jpg', 1280, 881, 'The eight checks of a readiness report, from USDOT registration to contact details, each marked with its number') },
        { note: '**Cargo insurance on file** and **Out-of-service order** need a live FMCSA connection. When your DispatchDesk workspace does not have one, these two checks show as unknown. Check them on FMCSA’s site with the links at the bottom of the report.' },
      ],
    },
    {
      title: 'Check the sources and share the summary',
      body: [
        { ol: [
          'The lines at the bottom name each source and when it was read. The two links open the carrier on FMCSA’s SAFER and licensing sites in a new tab.',
          '**Copy summary** copies a plain text version of the report.',
          '**Email summary** opens a new email to the carrier with the summary in it. You see this button only when the carrier is in your list and has an email address.',
          '**Done** closes the report.',
        ] },
        { img: img('how-to-read-a-readiness-report', '04-sources-and-buttons.jpg', 1280, 354, 'The bottom of a readiness report with the source lines, the Copy summary button, the Email summary button and the Done button marked') },
        { p: 'Nothing is sent by itself. The email opens as a draft with the subject “Authority snapshot for” and the carrier’s name. You read it, change it and send it yourself.' },
      ],
    },
  ],
  goodToKnow: [
    'The registration date is the date the USDOT number was added. The MC authority can be granted later, so read **Operating authority** too.',
    'The report is a quick first look for new carriers. For the full record, with inspections, crashes and related carriers, use [Carrier check](/help/how-to-use-carrier-check).',
    'If FMCSA licensing does not answer, **Operating authority** shows as unknown. Open the report again in a few minutes.',
    'The report reads public FMCSA data. It is a help for your own vetting, not a guarantee.',
  ],
  related: ['how-to-use-new-authority', 'how-to-use-carrier-check', 'how-to-bulk-check-carriers'],
};

const IMPORT_CSV = {
  slug: 'how-to-import-carriers-from-csv',
  group: 'leads',
  title: 'How to import carriers from CSV',
  description: 'Bring a carrier list from a spreadsheet, a load board or another CRM into DispatchDesk with a CSV file. Duplicates are found by USDOT, MC or phone.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/import',
  appLabel: 'Open Import CSV',
  intro: 'If you already have carriers in a spreadsheet, a load board export or another CRM, you can bring them into DispatchDesk in one go. Save the list as a CSV file, upload it, and DispatchDesk matches the columns, finds duplicates and adds the rest to your list.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Import CSV',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Import CSV**. You can also click **Import** on the **Carrier list** page, or the **Import CSV** tab at the top of the **Find leads** page.' },
        { ol: [
          '**Download template** saves an empty CSV file with the right column names.',
          '**Upload** is where you choose your file and the two options.',
          '**Recognised columns** lists the column names DispatchDesk understands.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '01-import-page.jpg', 1280, 957, 'The Import carriers from CSV page with the Download template button, the Upload card and the Recognised columns card marked') },
        { p: TEAM_NOTE },
      ],
    },
    {
      title: 'Get your file ready',
      body: [
        { p: 'The first row of the file must hold the column names. Capital letters do not matter. The file needs a company name column or a USDOT column.' },
        { ol: [
          '**Company name**: “company”, “legal name”, “carrier name” or “name”.',
          '**USDOT** and **MC**: the carrier’s numbers.',
          '**Phone / Email** and **Address**: street, city, state and ZIP go in their own columns.',
          '**Equipment**, **Fleet** and **Authority**: for example “Dry Van, Reefer”, the number of trucks and drivers, and an authority status of active, inactive or pending.',
          '**Extras**: a contact name and notes.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '02-recognised-columns.jpg', 656, 1076, 'The Recognised columns card with the company name, the numbers, the contact and address, the equipment, fleet and authority, and the extras marked') },
        { p: 'Columns that DispatchDesk does not know are left out. Nothing else in the row is lost.' },
      ],
    },
    {
      title: 'Choose your file',
      body: [
        { ol: [
          'Click the box and choose your .csv file, or drop the file on it. A file can have up to 5,000 rows and be up to 10 MB.',
          'DispatchDesk shows how many rows it found and the column names it read. Check that they look right.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '03-choose-file.jpg', 1104, 1094, 'The Upload card after a file was chosen, with the file name and the box that shows 7 data rows and the column names marked') },
      ],
    },
    {
      title: 'Set the two options and import',
      body: [
        { ol: [
          '**When a carrier already exists** says what to do with duplicates.',
          '**Put new carriers in** picks the pipeline stage for new carriers.',
          'Click **Import**.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '04-options.jpg', 1104, 392, 'The When a carrier already exists menu, the Put new carriers in menu and the Import button marked') },
      ],
    },
    {
      title: 'Choose what happens to duplicates',
      body: [
        { p: 'A row is a duplicate when its USDOT number, MC number or phone matches a carrier in your list, or an earlier row in the same file.' },
        { ol: [
          '**Skip it** leaves your carrier as it is.',
          '**Update it from the file** writes the values from the file onto your carrier. Every filled cell replaces the value you had. Empty cells in the file change nothing, and the company name is never changed.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '05-duplicate-choice.jpg', 1008, 346, 'The When a carrier already exists menu open with the Skip it and Update it from the file choices marked') },
      ],
    },
    {
      title: 'Choose the stage for new carriers',
      body: [
        { ol: [
          'Pick **All Leads**, **Prospecting**, **Sequence**, **Opportunities**, **Trials** or **Customers**. Every new carrier from the file starts in that stage.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '06-stage-choice.jpg', 1008, 602, 'The Put new carriers in menu open with the six pipeline stages from All Leads to Customers marked') },
      ],
    },
    {
      title: 'Read the import results',
      body: [
        { ol: [
          '**Created**: new carriers added to your list.',
          '**Updated**: carriers you already had that were updated.',
          '**Skipped (duplicates)**: rows that matched a carrier you already have.',
          '**Errors**: rows that could not be imported.',
          '**Mapped** shows which of your columns went to which field. **Ignored** lists the columns that were left out.',
          'The table gives the line number in your file and the problem for each row with an error. A row needs a company name or a USDOT number.',
          '**View carrier list** opens your list. **Open Prospecting** opens the **Prospecting** page with today’s calls. Imported carriers show there only if you put them in the **Prospecting** stage.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '07-results.jpg', 1280, 679, 'The Import results card with the Created, Updated, Skipped and Errors numbers, the mapped columns, the problem table and the two buttons marked') },
      ],
    },
    {
      title: 'Find the new carriers',
      body: [
        { p: 'Open **Carrier list**.' },
        { ol: [
          'Search by name, MC, USDOT or phone.',
          'The imported carriers are in your list with the details from the file. They have no lead score.',
        ] },
        { img: img('how-to-import-carriers-from-csv', '08-carrier-list.jpg', 1280, 1879, 'The Carrier list with the search box and the first of the imported carriers marked') },
      ],
    },
  ],
  goodToKnow: [
    'Imported carriers are marked with the source “CSV import”. They are not checked against FMCSA. Use [Carrier check](/help/how-to-use-carrier-check) before you sign one.',
    'An email address that is not valid is left out. The rest of the row is still imported.',
    'A row with a USDOT number and no company name is imported with the name “USDOT” and the number.',
    'A contact name becomes the carrier’s main contact. Notes are saved as a note on the carrier.',
    'New carriers stop at your plan’s carrier limit. Rows over the limit are listed as errors. See **Billing** or [the pricing page](/pricing).',
    'Automations for new carriers do not run for imported carriers.',
  ],
  related: ['how-to-use-carrier-check', 'how-to-find-carriers', 'how-to-use-the-lead-generator', 'how-to-use-sequences'],
};

export const ARTICLES = [LEAD_GENERATOR, LEAD_FILTERS, LEAD_SCORE, FIND_CARRIERS, CARRIER_CHECK, BULK_CHECK, NEW_AUTHORITY, READINESS, IMPORT_CSV];
