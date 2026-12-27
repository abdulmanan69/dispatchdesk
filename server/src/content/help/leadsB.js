/** Help Center articles (leadsB). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });
const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

const CARRIER_LIST = {
  slug: 'how-to-use-the-carrier-list',
  group: 'leads',
  title: 'How to use the Carrier list',
  description: 'Search, filter and sort every carrier in your DispatchDesk pipeline, open a carrier, select many at once and run bulk actions. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'The Carrier list holds every carrier you have saved, from a new lead to a signed customer. Use it to find a carrier fast, narrow the list with filters, and act on many carriers in one go.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Carrier list',
      body: [
        { p: 'In the left menu, click **Carrier list**.' },
        { ol: [
          'Type in the search box to find a carrier.',
          'Narrow the list with **Any activity**, **Any authority**, **Any lead tier** and **Filters**. **All stages**, next to the search box, filters by pipeline stage.',
          'Each row is one carrier. Click a row to open that carrier’s page.',
          'Click **Add carrier** to add one by hand.',
          '**Export CSV** downloads the list as a file. **Import** opens the CSV import page.',
        ] },
        { img: img('how-to-use-the-carrier-list', '01-carrier-list.jpg', 1280, 1192, 'The Carrier list with the search box, the filters, a carrier row, the Add carrier button and the Export CSV and Import buttons marked') },
        { p: 'Each row lets you work the carrier without opening its page. On a narrow screen, scroll the table sideways to reach the columns on the right.' },
        { ul: [
          '**Notes** shows the latest note. Click **Add a note**, type, and press Enter to save it. Shift and Enter together start a new line, and Escape cancels. When the carrier already has a note, the link under it ends with **Add**.',
          '**Contact** shows the phone number and the email address. Click the phone number to call through your own phone service. The call starts only when you click.',
          '**Last call** and **Last activity** show when you last reached the carrier.',
          '**Resources** opens outside pages about the carrier in a new tab: **SAFER**, **SMS** and **Licensing** from FMCSA, **Motus**, **DotLookup**, **DotSearch**, **CarrierSource**, **Google** and **Map**. Some links need the carrier’s USDOT number, so a carrier without one shows fewer.',
        ] },
      ],
    },
    {
      title: 'Search for a carrier',
      body: [
        { p: 'The search looks at the company name, the DBA name, the email address and the city. If you type three or more digits, it also looks for USDOT and MC numbers that start with them, and for phone numbers that contain them.' },
        { ol: [
          'Type a name, an MC number, a USDOT number or a phone number, then press **Enter**. The search also runs when you click outside the box.',
          'Click **Clear** to remove the search and every filter.',
        ] },
        { img: img('how-to-use-the-carrier-list', '02-search.jpg', 1280, 726, 'A search for the word reefer showing two matching carriers, with the search box and the Clear button marked') },
      ],
    },
    {
      title: 'Use the quick filters',
      body: [
        { p: 'The filters work together. Each one you set makes the list shorter.' },
        { ol: [
          '**Stage**: All Leads, Prospecting, Sequence, Opportunities, Trials, Customers or Archived.',
          '**Activity**: **No call**, **No email**, or **No call, email or text**. Use it to find carriers you have not reached yet.',
          'When an activity filter is on, a **Days** box appears. Type 30 to mean “none in the last 30 days”. Leave it empty to mean “never”.',
          '**Authority**: Active, Authority inactive, Authority pending, No MC authority or Not verified.',
          '**Lead tier**: Tier A, Tier B, Tier C or Not scored.',
          '**Clear** removes all of them.',
        ] },
        { img: img('how-to-use-the-carrier-list', '03-quick-filters.jpg', 1280, 864, 'The quick filters set to Prospecting and No email in the last 30 days, with each filter and the Clear button marked') },
        { note: 'Only sent emails count for **No email**. A text counts when you logged it on the carrier.' },
      ],
    },
    {
      title: 'Open more filters',
      body: [
        { ol: [
          'Click **Filters**. The number on the button shows how many filters are on.',
          '**State**: the carrier’s state.',
          '**Equipment**: for example Dry Van, Reefer or Flatbed.',
          '**Tag**: one of your tags.',
          '**Trucks min** and **Trucks max**: fleet size.',
          '**Authority age ≥ (mo)** and **Authority age ≤ (mo)**: how many months ago the authority date is. For example, at most 6 months finds new authorities.',
          '**Assigned to**: Anyone, Me or Unassigned. A team owner, a manager or a team lead can also pick a teammate.',
          '**Source**: Manual, CSV import, FMCSA Census or Lead generator.',
        ] },
        { img: img('how-to-use-the-carrier-list', '04-more-filters.jpg', 1280, 1052, 'The extra filters panel with State set to TX and each filter field marked') },
        { p: 'Your search, filters, sort order and page are kept in the page address. Bookmark the page to come back to the same view later.' },
        { p: 'On a team, one more filter shows next to **Filters**: **My carriers** or **Team**. **Team** needs a role that may see the team’s carriers.' },
      ],
    },
    {
      title: 'Read the columns',
      body: [
        { p: 'On a narrow screen, scroll the table sideways to see every column.' },
        { ol: [
          'The headers **Carrier**, **Lead score**, **Location**, **Trucks** and **Last activity** sort the list when you click them.',
          'Under the name you see the USDOT and MC numbers, **High** or **Hot** priority, and the carrier’s tags.',
          '**Notes** shows the latest note on the carrier, with a link to add a new one right in the list.',
          '**Contact** holds the phone number and, under it, the email address. Click the phone number to call through your own phone service. The call starts only when you click. A carrier marked do-not-call shows **Do not call** here, and one marked do-not-email shows **Do not email** in place of the address.',
          '**Authority** is the operating authority. **Stage** is where the carrier is in your pipeline.',
          '**Last call** and **Last activity** show how long ago you were in touch. Sorting by **Last activity** orders the list by your last call, text or email to the carrier.',
          '**Resources** opens outside pages about the carrier in a new tab: SAFER, SMS, Licensing, Motus, DotLookup, DotSearch, CarrierSource, a Google search and a map of the address.',
        ] },
        { img: img('how-to-use-the-carrier-list', '05-columns.jpg', 1280, 445, 'The full carrier table with the sortable headers, the carrier details, the Notes column, the Contact column, the Authority and Stage columns, the last contact columns and the Resources links marked') },
        { p: 'The list shows the newest carriers first. Click a header (1) once to sort from low to high, and again for high to low. Carriers without a lead score always come last when you sort by **Lead score**.' },
        { img: img('how-to-use-the-carrier-list', '06-sort.jpg', 1280, 549, 'The table sorted by Trucks from high to low, with the Trucks header marked') },
      ],
    },
    {
      title: 'Move between pages and carriers',
      body: [
        { p: 'The list shows 25 carriers per page.' },
        { ol: [
          'The bottom of the list shows how many carriers match and which page you are on.',
          'Use the arrows to go to the previous or next page.',
        ] },
        { img: img('how-to-use-the-carrier-list', '07-pages.jpg', 1280, 393, 'The bottom of the Carrier list with the total and page number and the previous and next page arrows marked') },
        { p: 'When you open a carrier from the list, its page has **Previous** and **Next** buttons that step through the carriers of the page you came from. The keys **[** and **]** do the same.' },
      ],
    },
    {
      title: 'Select carriers',
      body: [
        { ol: [
          'Tick the box in the header to select every carrier on this page.',
          'Or tick single carriers.',
          'When the whole page is ticked and more carriers match, click **Select all … matching carriers** to select them on every page.',
          'The bar shows how many carriers are selected.',
        ] },
        { img: img('how-to-use-the-carrier-list', '08-select.jpg', 1280, 762, 'The Carrier list with every carrier on the page ticked and the link to select all matching carriers marked') },
        { note: 'Selecting all matching carriers works for up to 5,000 carriers. If more match, narrow the filters first. Changing a filter or the page clears the selection.' },
      ],
    },
    {
      title: 'Run a bulk action',
      body: [
        { ol: [
          'Open **Choose action…**.',
          'Pick what to do. Scroll the menu to see the last choices.',
          'Click the button next to it. It reads **Apply**, **Write email** or **Open dialer**, depending on the action.',
          '**Clear selection** unticks everything.',
        ] },
        { img: img('how-to-use-the-carrier-list', '09-bulk-menu.jpg', 1280, 875, 'The bulk action menu open with its actions listed, and the Apply and Clear selection buttons marked') },
        { p: 'The actions are:' },
        { ul: [
          '**Email with a template**: write one email that goes to each selected carrier with their own details filled in.',
          '**Call in the power dialer**: makes a call list from the selected carriers and opens it in the Power dialer. The list takes up to 200 carriers that have a phone number and are not marked do-not-call. Every call still starts from your click.',
          '**Move to stage**: moves them to another pipeline stage.',
          '**Add tag** and **Remove tag**.',
          '**Add to prospect list**: adds them to one of your prospect lists. Carriers in All Leads move to Prospecting.',
          '**Enroll in sequence**: starts a follow-up sequence for them.',
          '**Assign to**: gives them to a dispatcher. Only a team owner, a manager or a team lead can assign to someone else.',
          '**Set do-not-call** and **Set do-not-email**: turn the mark on or off.',
          '**Delete**: removes them for good, after you confirm.',
        ] },
      ],
    },
    {
      title: 'When nothing matches',
      body: [
        { ol: [
          '**No carriers match these filters** means the search or a filter is too narrow.',
          'Click **Clear** to see the full list again.',
        ] },
        { img: img('how-to-use-the-carrier-list', '10-no-match.jpg', 1280, 803, 'The Carrier list with the message No carriers match these filters and the Clear button marked') },
        { p: 'A brand new account shows **No carriers yet** instead, with three ways to start: **Find carriers**, **Import CSV** and **Add manually**.' },
      ],
    },
  ],
  goodToKnow: [
    'How many carriers you can keep depends on your plan. See **Billing** in the app or [the pricing page](/pricing).',
    'On a team you see your own carriers and the ones assigned to you. A teammate’s carrier that you can only view is skipped by bulk actions, and the result message tells you how many were skipped.',
    'A lead score shows for carriers that came from the Lead generator or Find carriers. Carriers you add by hand or import from CSV show a dash.',
    '**Export CSV** uses the search, filters and sort order that are on the screen.',
    'The search box at the very top of the app is a different one: it finds carriers from any page.',
  ],
  related: ['how-to-use-the-carrier-page', 'how-to-add-a-carrier', 'how-to-bulk-update-carriers', 'how-to-export-carriers-to-csv'],
};

const ADD_CARRIER = {
  slug: 'how-to-add-a-carrier',
  group: 'leads',
  title: 'How to add a carrier by hand',
  description: 'Add one carrier to DispatchDesk by typing in its details: name, phone, USDOT and MC numbers, equipment, a contact and a first note.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'Most carriers come into DispatchDesk from the Lead generator, Find carriers or a CSV file. When you meet a carrier another way, such as a referral or a phone call, add it by hand. It takes a minute.',
  lead: LEAD,
  steps: [
    {
      title: 'Click Add carrier',
      body: [
        { p: 'In the left menu, click **Carrier list**.' },
        { ol: ['Click **Add carrier** at the top of the page.'] },
        { img: img('how-to-add-a-carrier', '01-add-carrier-button.jpg', 1280, 504, 'The top of the Carrier list with the Add carrier button marked') },
      ],
    },
    {
      title: 'Fill in the details',
      body: [
        { p: 'Only the company name is required. Add what you know now. You can add the rest later on the carrier’s page.' },
        { ol: [
          '**Company name**: the carrier’s legal name.',
          '**DBA name**, **Phone**, **USDOT number** and **MC number**. The two numbers let you check the carrier with FMCSA later.',
          '**Email** and the address: **Street address**, **City**, **State** and **ZIP**. The state also sets the carrier’s time zone, so you see their local time before you call.',
          '**Fleet size (power units)**, **Drivers**, **Authority status** and **Authority date**.',
          '**Priority** is Normal, High or Hot. **Pipeline stage** is where the carrier starts. It is set to All Leads unless you change it.',
          '**Equipment**: tick every type the carrier runs.',
          '**Contact name** is the person you talk to. **First note** is saved as the first note on the carrier.',
          'Click **Add carrier**. The carrier’s page opens.',
        ] },
        { img: img('how-to-add-a-carrier', '02-carrier-form.jpg', 1280, 1708, 'The Add carrier form filled in, with the name, numbers, address, fleet, priority, equipment, contact and note fields and the Add carrier button marked') },
        { p: 'If you typed a contact name, that person is saved as the carrier’s primary contact, with the phone and email from this form.' },
      ],
    },
    {
      title: 'If the carrier is already in your list',
      body: [
        { p: 'DispatchDesk checks the USDOT number, the MC number and the phone against the carriers you already have. If one matches, it does not save and shows a warning.' },
        { ol: [
          'Click the carrier’s name to open the one you already have.',
          'If only the phone number is the same, for example two companies run from one office, click **Add anyway (same phone only)**.',
        ] },
        { img: img('how-to-add-a-carrier', '03-duplicate-warning.jpg', 1280, 723, 'The Add carrier form with the warning that the carrier looks like one already saved, and the Add anyway button marked') },
        { note: 'A carrier with the same USDOT or MC number as one you already have cannot be added twice. The **Add anyway** button does not show in that case.' },
      ],
    },
  ],
  goodToKnow: [
    'A carrier you add by hand gets the source **Manual**. You can filter the Carrier list by source.',
    'A hand-added carrier has no lead score. The **Lead score** column shows a dash.',
    'How many carriers you can keep depends on your plan. See **Billing** in the app or [the pricing page](/pricing).',
    'If you have an automation that starts when a carrier is added, it runs for carriers you add by hand too.',
    'To change details later, open the carrier and use the pencil next to a field, or **More** and then **Edit details**.',
  ],
  related: ['how-to-use-the-carrier-list', 'how-to-use-the-carrier-page', 'how-to-update-a-carrier-from-fmcsa'],
};

const BULK_UPDATE = {
  slug: 'how-to-bulk-update-carriers',
  group: 'leads',
  title: 'How to update many carriers at once',
  description: 'Select carriers in the Carrier list and change them together: move stage, add or remove a tag, add to a list, set do-not-call or delete.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'You do not have to open carriers one by one to change them. Tick the ones you want in the Carrier list, choose an action and apply it to all of them.',
  lead: LEAD,
  steps: [
    {
      title: 'Select the carriers',
      body: [
        { p: 'Open the **Carrier list**. Use the search and the filters first so the carriers you want are on screen.' },
        { ol: [
          'Tick the box in front of each carrier. The box in the table header ticks every carrier on the page.',
          'A bar appears above the table and shows how many carriers are selected.',
          'Open **Choose action…** to see what you can do with them.',
        ] },
        { img: img('how-to-bulk-update-carriers', '01-select.jpg', 1280, 903, 'Three carriers ticked in the Carrier list, with the bar that shows 3 selected and the Choose action menu') },
        { p: 'The menu has these choices: **Email with a template**, **Call in the power dialer**, **Move to stage**, **Add tag**, **Remove tag**, **Add to prospect list**, **Enroll in sequence**, **Assign to**, **Set do-not-call**, **Set do-not-email** and **Delete**. Scroll the menu to see the last ones.' },
      ],
    },
    {
      title: 'Move them to a stage',
      body: [
        { ol: [
          'Choose **Move to stage**.',
          'Pick the stage: **All Leads**, **Prospecting**, **Sequence**, **Opportunities**, **Trials**, **Customers** or **Archived**.',
          'Click **Apply**.',
        ] },
        { img: img('how-to-bulk-update-carriers', '02-move-stage.jpg', 1280, 699, 'The bulk action bar with Move to stage chosen and the list of pipeline stages open') },
        { p: 'Each carrier gets a stage change in its activity history, the same as when you move one carrier by hand. Automations that start on a stage change run too.' },
      ],
    },
    {
      title: 'Add or remove a tag',
      body: [
        { ol: [
          'Choose **Add tag**.',
          'Type the tag name or pick one from the list. A name you have not used before becomes a new tag.',
          'Click **Apply**.',
        ] },
        { img: img('how-to-bulk-update-carriers', '03-add-tag.jpg', 1280, 495, 'The bulk action bar with Add tag chosen, the tag name Call back typed in and the Apply button') },
        { p: 'To take a tag off, choose **Remove tag**, pick the tag and click **Apply**.' },
      ],
    },
    {
      title: 'Check the result',
      body: [
        { ol: [
          'A message at the bottom of the page tells you how many carriers were updated.',
          'The change shows in the list right away. Here each carrier has the new tag.',
        ] },
        { img: img('how-to-bulk-update-carriers', '04-updated.jpg', 1280, 892, 'The Carrier list after the bulk action, with the message Updated 3 carriers and the new Call back tag on each carrier') },
        { p: 'The selection is cleared after each action. If some carriers were skipped because you can only view them, the message says how many.' },
      ],
    },
    {
      title: 'Set do-not-call or do-not-email',
      body: [
        { ol: [
          'Choose **Set do-not-call** or **Set do-not-email**.',
          'Pick **On** or **Off**.',
          'Click **Apply**.',
        ] },
        { img: img('how-to-bulk-update-carriers', '05-do-not-call.jpg', 1280, 495, 'The bulk action bar with Set do-not-call chosen, the value On and the Apply button') },
        { p: 'A carrier with do-not-call on shows **Do not call** in the list in place of the phone number. A carrier with do-not-email on is skipped when you send bulk email.' },
      ],
    },
    {
      title: 'Add to a prospect list or assign',
      body: [
        { p: '**Add to prospect list** puts the carriers on one of your prospect lists. Carriers that are still in All Leads move to Prospecting.' },
        { p: '**Assign to** sets the assigned dispatcher. On a team, only the owner, a manager or a team lead can assign carriers to another member. A sales team lead or a dispatch team lead can assign to the members of their own side of the team.' },
        { p: 'The other three choices have their own guides: [email many carriers](/help/how-to-bulk-email-carriers), [enroll them in a sequence](/help/how-to-bulk-enroll-carriers) and the power dialer call list in [How to use the Carrier list](/help/how-to-use-the-carrier-list).' },
      ],
    },
    {
      title: 'Delete carriers',
      body: [
        { p: 'Choose **Delete** and click **Apply**. DispatchDesk asks you to confirm first.' },
        { ol: [
          'Check the number in the question.',
          'Click **Delete** to remove them, or **Cancel** to keep them.',
        ] },
        { img: img('how-to-bulk-update-carriers', '06-delete-confirm.jpg', 1056, 536, 'The Delete 3 carriers question with the warning that notes, calls, follow-ups and documents are removed too') },
        { note: 'Deleting cannot be undone. It removes the carriers with their notes, calls, follow-ups and documents. To keep the history, move them to **Archived** instead.' },
      ],
    },
  ],
  goodToKnow: [
    'To change every carrier that matches your filters, not only the ones on this page, tick the header box and then click **Select all matching carriers** in the bar. This works for up to 5,000 carriers at a time.',
    'Carriers you can only view are skipped. This can happen on a team.',
    'Adding a tag that a carrier already has changes nothing for that carrier.',
    '**Clear selection** in the bar unticks everything.',
    'Going to another page, searching or changing a filter clears your ticks. To act on more than one page, use **Select all matching carriers**.',
  ],
  related: ['how-to-use-the-carrier-list', 'how-to-bulk-email-carriers', 'how-to-bulk-enroll-carriers'],
};

const BULK_EMAIL = {
  slug: 'how-to-bulk-email-carriers',
  group: 'leads',
  title: 'How to email many carriers with a template',
  description: 'Send one email to many carriers from the Carrier list. Each carrier gets a personal copy from your own mailbox, and you preview before sending.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'Pick carriers in the Carrier list, write one message or load a template, and DispatchDesk sends each carrier its own copy from your mailbox. You see who gets it, who is skipped and three finished samples before anything is sent.',
  lead: LEAD,
  steps: [
    {
      title: 'Select the carriers and choose Email with a template',
      body: [
        { p: 'Open the **Carrier list** and filter it to the carriers you want to write to.' },
        { ol: [
          'Tick the carriers.',
          'In the bar above the table, choose **Email with a template**.',
          'Click **Write email**.',
        ] },
        { img: img('how-to-bulk-email-carriers', '01-choose-email.jpg', 1280, 840, 'Carriers ticked in the Carrier list with Email with a template chosen in the bulk action bar and the Write email button') },
        { note: 'One bulk email can go to at most 200 carriers. If you select more, the window tells you to narrow the selection and **Preview** stays off.' },
      ],
    },
    {
      title: 'Load a template',
      body: [
        { p: 'You can type the message yourself, or start from one of your email templates.' },
        { ol: [
          'Click **Use a template**.',
          'Click a template. Its subject and text are copied into the message.',
          '**Manage** opens your templates in a new tab if you want to add or change one.',
        ] },
        { img: img('how-to-bulk-email-carriers', '02-pick-template.jpg', 1280, 1161, 'The Email 6 carriers window with the template picker open and the first carrier template marked') },
      ],
    },
    {
      title: 'Check the subject and message',
      body: [
        { ol: [
          '**Subject**: the subject line. It can use fields too.',
          '**Message**: the text of the email. Change anything you like. Your signature is added at the end unless the message has {{signature}} in it.',
          '**Insert a field**: click a field to put it in the message where your cursor is. Each carrier gets its own value, such as its company name for {{company}} or the contact’s first name for {{first_name}}.',
          'Click **Preview**. Nothing is sent yet.',
        ] },
        { img: img('how-to-bulk-email-carriers', '03-write-message.jpg', 1280, 1161, 'The Email 6 carriers window with the subject, the message, the Insert a field buttons and the Preview button marked') },
        { p: 'The fields are {{company}}, {{first_name}}, {{mc}}, {{dot}}, {{city}}, {{state}}, {{equipment}}, {{my_name}}, {{my_phone}} and {{signature}}.' },
      ],
    },
    {
      title: 'Review who gets it, then queue the emails',
      body: [
        { ol: [
          '**Will receive it** and **Skipped** count the carriers. **From** is the mailbox the emails go out from.',
          'This line tells you how many can go out today and how far apart the emails are sent.',
          'Open **Who is skipped and why** to see each skipped carrier with the reason.',
          '**Samples** shows the finished email for up to three carriers, with their own details filled in. Read them.',
          'Click **Queue emails** to send. The button shows the number of emails.',
          'Click **Edit message** to go back and change the text.',
        ] },
        { img: img('how-to-bulk-email-carriers', '04-preview.jpg', 1280, 1683, 'The preview with the counts, the mailbox, the line about how many can go out today, the skipped carriers, a sample email and the Queue 4 emails button') },
        { p: 'A carrier is skipped when it has no email address, when do-not-email is on, when the address is on your do-not-email list, or when a field in your message has no value for that carrier.' },
        { p: 'After you queue them, the emails go out one by one from your mailbox, spaced out, within your mailbox’s daily limit and your plan’s daily limit. If there are more than can go today, the rest go out on the next days.' },
      ],
    },
    {
      title: 'If your only mailbox is a one-click Gmail',
      body: [
        { p: 'Bulk email is not sent through a Gmail mailbox that you connected with one-click Google sign-in.' },
        { ol: [
          'The preview shows this notice, and the queue button stays off.',
          '**From** shows that no SMTP or Outlook mailbox is connected.',
        ] },
        { img: img('how-to-bulk-email-carriers', '05-gmail-notice.jpg', 1280, 579, 'The preview with the notice that bulk email is not sent from Gmail and the link to connect an SMTP or Outlook mailbox') },
        { p: 'Click **Connect an SMTP or Outlook mailbox** in the notice. A Microsoft mailbox connected with one-click sign-in works. So does any mailbox connected with an app password, and that includes Gmail with an app password.' },
      ],
    },
  ],
  goodToKnow: [
    'Every email is a separate message to one carrier. Carriers do not see each other.',
    'If a field has no value for a carrier, for example {{first_name}} when the carrier has no contact, that carrier is skipped. The preview warns you, so you can go back and change the message.',
    'You can run one bulk email at a time. If you click twice, the second try is refused until the first is queued.',
    'On a team, this action is refused if your role cannot send email.',
    'Daily sending limits depend on your mailbox settings and on your plan. See **Billing** in the app or [the pricing page](/pricing).',
    'For several emails and calls over days, use a sequence instead. See [How to bulk-enroll carriers in a sequence](/help/how-to-bulk-enroll-carriers).',
  ],
  related: ['how-to-bulk-enroll-carriers', 'how-to-bulk-update-carriers', 'how-to-use-sequences'],
};

const BULK_ENROLL = {
  slug: 'how-to-bulk-enroll-carriers',
  group: 'leads',
  title: 'How to bulk-enroll carriers in a sequence',
  description: 'Put many carriers into a sequence in one go from the Carrier list: tick them, or select every carrier that matches your filters, then enroll.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'A sequence is a set of emails, calls and texts spread over days. From the Carrier list you can put a whole group of carriers into one sequence at once.',
  lead: LEAD,
  steps: [
    {
      title: 'Select the carriers and choose Enroll in sequence',
      body: [
        { p: 'Open the **Carrier list** and filter it, for example to the **All Leads** stage.' },
        { ol: [
          'Tick the carriers you want to enroll.',
          'In the bar above the table, choose **Enroll in sequence**.',
          'Click **Apply**.',
        ] },
        { img: img('how-to-bulk-enroll-carriers', '01-select-and-enroll.jpg', 1280, 997, 'Five carriers ticked in the Carrier list with Enroll in sequence chosen in the bulk action bar and the Apply button') },
      ],
    },
    {
      title: 'Choose the sequence',
      body: [
        { ol: [
          'Under **Sequence**, pick the sequence. Only active sequences are listed, each with its number of steps.',
          'Click **Enroll**.',
        ] },
        { img: img('how-to-bulk-enroll-carriers', '02-choose-sequence.jpg', 1056, 574, 'The Enroll 5 carriers in a sequence window with a sequence chosen and the Enroll button marked') },
        { p: 'If you have no active sequence yet, the window says so and gives you a **Create a sequence** button.' },
      ],
    },
    {
      title: 'Read the result',
      body: [
        { ol: [
          'A message tells you how many carriers were enrolled and how many were skipped.',
          '**Start dialer** opens the power dialer for this sequence, so you can work its call steps. Nothing is dialed until you click.',
        ] },
        { img: img('how-to-bulk-enroll-carriers', '03-enrolled.jpg', 1000, 360, 'The message Enrolled 4, 1 skipped, already enrolled or read-only, with the Start dialer link') },
        { p: 'A carrier is skipped when it is already active in that sequence, or when you can only view it. Enrolled carriers that were in All Leads or Prospecting move to the Sequence stage.' },
      ],
    },
    {
      title: 'Enroll every carrier that matches your filters',
      body: [
        { p: 'Ticking works for the page you are on. To enroll all carriers that match your filters, across every page, do this.' },
        { ol: [
          'Tick the box in the table header. Then click **Select all matching carriers** in the bar. The link shows the number of carriers.',
          'The bar confirms that all carriers matching the filters are selected.',
          'Choose **Enroll in sequence** and click **Apply**. Then pick the sequence as before.',
        ] },
        { img: img('how-to-bulk-enroll-carriers', '04-all-matching.jpg', 1280, 589, 'The Carrier list with all 28 carriers matching the filters selected and Enroll in sequence chosen') },
      ],
    },
  ],
  goodToKnow: [
    'Selecting all matching carriers works for up to 5,000 carriers at a time.',
    'A carrier that finished or was stopped in the same sequence before starts again from the first step.',
    'Sequence emails are not sent through a Gmail mailbox connected with one-click Google sign-in. Use a Microsoft mailbox, or any mailbox connected with an app password.',
    'You can also enroll one carrier from its own page: **More**, then **Enroll in sequence**.',
    'To build or change a sequence, see [How to use Sequences](/help/how-to-use-sequences).',
  ],
  related: ['how-to-use-sequences', 'how-to-bulk-email-carriers', 'how-to-use-the-carrier-list'],
};

const EXPORT_CSV = {
  slug: 'how-to-export-carriers-to-csv',
  group: 'leads',
  title: 'How to export your carriers to CSV',
  description: 'Download your carriers from DispatchDesk as a CSV file for Excel or Google Sheets. The file follows the filters and the sort order you set.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'You can download your carriers as a CSV file and open it in Excel, Google Sheets or any other spreadsheet. The file has the carriers your filters show, in the order you sorted them.',
  lead: LEAD,
  steps: [
    {
      title: 'Filter and sort the list first',
      body: [
        { p: 'Open the **Carrier list**. The export follows the list, so set it up the way you want the file. With no search and no filters, you get every carrier.' },
        { ol: [
          'Pick a stage if you want one stage only. Here it is **Prospecting**.',
          'Click **Filters** for more: **State**, **Equipment**, **Tag**, **Source** and the others.',
          'Click a column header to sort. The file uses the same order.',
        ] },
        { img: img('how-to-export-carriers-to-csv', '01-filter-and-sort.jpg', 1280, 1192, 'The Carrier list filtered to the Prospecting stage, with the extra filters open and the list sorted by carrier name') },
      ],
    },
    {
      title: 'Click Export CSV',
      body: [
        { ol: ['Click **Export CSV** at the top of the page. Your browser downloads the file.'] },
        { img: img('how-to-export-carriers-to-csv', '02-export-button.jpg', 1280, 504, 'The top of the Carrier list with the Export CSV button marked') },
        { p: 'The file has one row per carrier with these columns: Company name, DBA, USDOT, MC, Phone, Email, Address, City, State, ZIP, Equipment, Fleet size, Drivers, Authority status, Authority date, Stage, Tags, Source, Do not call, Do not email, Last contacted and Created.' },
      ],
    },
  ],
  goodToKnow: [
    'The export has all carriers that match, on every page of the list. Ticking carriers does not change what is exported.',
    'Tags are in one cell, separated by semicolons. **Do not call** and **Do not email** are yes or no. Dates are written as year-month-day.',
    'One file holds up to 50,000 carriers. If more match, DispatchDesk asks you to narrow the filters and export in parts.',
    'One export runs at a time for your account. If you start a second one too soon, wait until the first finishes and try again.',
    'If a cell starts with =, +, - or @, DispatchDesk puts a single quote in front of it. This stops a spreadsheet from running it as a formula.',
    'Notes, calls and emails are not in the file. It has the carrier details only.',
  ],
  related: ['how-to-use-the-carrier-list', 'how-to-bulk-update-carriers'],
};

const CARRIER_PAGE = {
  slug: 'how-to-use-the-carrier-page',
  group: 'leads',
  title: 'How to use a carrier’s page',
  description: 'A tour of the carrier page in DispatchDesk: the header, stage bar and next step, the Overview cards and every tab from FMCSA profile to Activity.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'Every carrier has its own page. It holds the contact details, the pipeline stage, the FMCSA record and everything you have done with the carrier: calls, emails, notes, follow-ups and documents. This guide walks through the page from top to bottom.',
  lead: LEAD,
  steps: [
    {
      title: 'Read the header',
      body: [
        { p: 'Open the **Carrier list** and click a carrier. The card at the top shows the company name with the primary contact, the location and the equipment under it. The top of the page stays the same on every tab.' },
        { ol: [
          'The MC and USDOT numbers. Click one to copy it.',
          'The carrier’s local time. The box under it is the carrier check result: **No red flags**, **Review before booking** or **Do not book**. Click the result to open the FMCSA profile. If the carrier was never checked, it says **Run carrier check**.',
          'The lead score with the reasons behind it. Carriers you added by hand have no score.',
          '**Call** starts a call to the main phone number. **Email** opens a new email. **Log call** saves a call you made outside the app. **More** opens the rest of the actions.',
          'Six numbers at a glance: **Trucks**, **Drivers**, **Authority** (how old the authority is), **Calls logged**, **Last contact** and **Next follow-up**.',
          'The stage bar shows where the carrier is in your pipeline. Click another stage to move the carrier there.',
          '**Next step** suggests what to do now, with one button to do it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '01-header.jpg', 1280, 547, 'The top of a carrier page with the MC and USDOT numbers, local time, carrier check result, lead score, action buttons, the strip of six numbers, stage bar and next step marked') },
        { p: 'Badges next to the check result tell you more: **High priority** or **Hot**, **Do not call**, **Do not email**, **Archived** and **Consent**. When you came from the Carrier list, **Previous** and **Next** at the top step through that list. The keys **[** and **]** do the same.' },
        { note: 'The call starts only when you click **Call**. DispatchDesk never dials on its own.' },
      ],
    },
    {
      title: 'Open the More menu',
      body: [
        { ol: [
          'Click **More**.',
          'Pick an action: **Log a text**, **Schedule follow-up**, **Enroll in sequence**, **Send agreement link**, **Carrier check**, **Update from FMCSA**, **Edit details**, **Archive** or **Delete carrier**.',
        ] },
        { img: img('how-to-use-the-carrier-page', '02-more-menu.jpg', 1280, 491, 'The More menu on a carrier page open with its nine actions from Log a text to Delete carrier') },
        { p: '**Carrier check** needs a USDOT number, and **Update from FMCSA** needs a USDOT or MC number. Without them the choice is not in the menu. **Archive** takes the carrier out of your working stages. On an archived carrier the choice reads **Move back to leads**. **Delete carrier** asks you to confirm and removes the carrier with its notes, calls, follow-ups and documents.' },
      ],
    },
    {
      title: 'Check and change the contact details',
      body: [
        { p: 'The **Overview** tab opens first. Its **Contact** card has three parts: **Phone and email**, **Company** and **Location**.' },
        { ol: [
          'The main phone, with its own **Call** button.',
          'The email address, with an **Email** button.',
          '**Add second phone** saves another number and who it belongs to. It is stored as a contact.',
          'Click a value to copy it. Click the pencil next to it to change it, then press Enter to save or Esc to cancel.',
          '**Time zone** comes from the state. You cannot edit it here.',
        ] },
        { img: img('how-to-use-the-carrier-page', '03-contact-card.jpg', 912, 1504, 'The Contact card with the phone, email, Add second phone link, a company value and the time zone marked') },
      ],
    },
    {
      title: 'Company, opportunity and tags',
      body: [
        { ol: [
          '**Update from FMCSA** compares the carrier with the FMCSA record. See [How to update a carrier’s details from FMCSA](/help/how-to-update-a-carrier-from-fmcsa).',
          'The **Company** card shows equipment, authority, operating status, classification, carrier operation, the source of the lead, the date it was added and its owner.',
          'When the carrier has an opportunity, or is already a customer, a card shows it. **Open** takes you there.',
          '**Tags**: type a tag and click **Add**. Click the x on a tag to remove it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '04-company-opportunity-tags.jpg', 912, 1268, 'The Company card with the Update from FMCSA button, the Opportunity card and the Tags card on a carrier page') },
      ],
    },
    {
      title: 'Follow the activity history',
      body: [
        { p: 'The right side of the Overview starts with the diesel price and the history of your work with this carrier.' },
        { ol: [
          'The average diesel price for the carrier’s region, from the U.S. Energy Information Administration (EIA).',
          'Filter the history: **All**, **Calls**, **Emails**, **Texts**, **Notes** or **Stage**.',
          '**Log a call, email, or text** opens a short menu to record something you did.',
          'Each entry shows what happened, when and who did it. **Show more** at the bottom loads older entries.',
        ] },
        { img: img('how-to-use-the-carrier-page', '05-activity-history.jpg', 784, 1642, 'The diesel price card and the Activity history on a carrier page with the filter buttons and the log menu marked') },
      ],
    },
    {
      title: 'Use the side cards',
      body: [
        { ol: [
          '**Resources** opens outside pages about the carrier in a new tab: SAFER, SMS, Licensing, Motus, DotLookup, DotSearch, CarrierSource, a Google search and a map. The links that need a USDOT number are left out when the carrier has none.',
          '**Call window** shows the carrier’s local time and whether now is a good time to call.',
          '**Pipeline** holds the **Assigned dispatcher**, the **Priority** (Normal, High or Hot) and the **Do not call** and **Do not email** switches. It also shows the last contact and the next follow-up.',
          '**Dispatch agreement** shows the agreement links you sent. It appears from the Opportunity stage on, or once a link exists. **Send agreement** makes a new link.',
          '**Calls and texts consent** records that the carrier agreed to calls or texts. See [How to record consent to calls and texts](/help/how-to-record-call-and-text-consent).',
        ] },
        { img: img('how-to-use-the-carrier-page', '06-side-cards.jpg', 784, 2162, 'The Resources, Call window, Pipeline, Dispatch agreement and Calls and texts consent cards on a carrier page') },
        { p: 'Two more cards show only when they apply: **Prospect lists**, when the carrier is on one of your lists, and **Carrier’s own profile**, when the carrier shares documents with you from its own DispatchDesk carrier account.' },
      ],
    },
    {
      title: 'FMCSA profile tab',
      body: [
        { ol: [
          'Click **FMCSA profile**.',
          'Jump to a part of the record: **Summary**, **Authority**, **Insurance**, **Safety**, **Inspections**, **Company**, **Fleet**, **Related** or **Sources**.',
          'The summary gives the result and the checks behind it: operating authority, insurance, safety rating, inspections and crashes, identity and contact.',
          '**Refresh** asks FMCSA again. The date under it shows how old the data is.',
        ] },
        { img: img('how-to-use-the-carrier-page', '07-fmcsa-profile.jpg', 1280, 1041, 'The FMCSA profile tab of a carrier with the section links, the No red flags summary, the checklist and the Refresh button') },
        { p: 'This tab needs a USDOT number on the carrier. The carrier in the pictures is fictional, and so is its FMCSA record.' },
      ],
    },
    {
      title: 'Contacts tab',
      body: [
        { ol: [
          '**Add contact** saves a person: **Name**, **Title**, **Phone**, **Email** and whether they are the **Primary contact**.',
          'The primary contact has a **Primary** badge. Their name shows under the company name in the header.',
          'Use the pencil to edit a contact and the bin to remove it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '08-contacts.jpg', 1280, 461, 'The Contacts tab with two contacts, the Primary badge, the Add contact button and the edit and delete icons') },
      ],
    },
    {
      title: 'Notes tab',
      body: [
        { ol: [
          'Type a note.',
          'Click **Add note**.',
          'Pin a note to keep it on top, or delete it. A pinned note has a yellow border.',
        ] },
        { img: img('how-to-use-the-carrier-page', '09-notes.jpg', 1280, 935, 'The Notes tab with the new note box, the Add note button and a pinned note on top of the list') },
      ],
    },
    {
      title: 'Calls tab',
      body: [
        { ol: [
          '**Log call** saves a call with its outcome, length and notes.',
          'Each call shows the date, who called, the outcome and the notes.',
        ] },
        { img: img('how-to-use-the-carrier-page', '10-calls.jpg', 1280, 604, 'The Calls tab with the call history of a carrier, the outcome of each call and the Log call button') },
      ],
    },
    {
      title: 'Emails tab',
      body: [
        { ol: [
          '**Compose** writes a new email to the carrier.',
          '**Mark replied** records that the carrier answered you, by email, phone or text. It also stops the carrier’s running sequences and adds a follow-up. DispatchDesk asks you to confirm first when a sequence is running.',
          'Badges show the state of each email, such as **Sent** and **Replied**.',
        ] },
        { img: img('how-to-use-the-carrier-page', '11-emails.jpg', 1280, 547, 'The Emails tab with two sent emails, one marked Replied, and the Mark replied and Compose buttons') },
        { p: 'DispatchDesk finds replies by itself only for a mailbox connected with an app password that has **Detect replies and bounces** switched on. With other mailboxes, use **Mark replied**.' },
      ],
    },
    {
      title: 'Follow-ups tab',
      body: [
        { ol: [
          '**Schedule** adds a follow-up with a date and time.',
          'Click **Done** when you have done it.',
          'Use the pencil to change it and the bin to delete it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '12-follow-ups.jpg', 1280, 430, 'The Follow-ups tab with one open follow-up, one done, and the Schedule and Done buttons marked') },
      ],
    },
    {
      title: 'Documents tab',
      body: [
        { ol: [
          '**Choose files** uploads documents, or drop files on the box. You confirm the type of each file before it uploads.',
          'Each document shows its type, size, date and who added it. Types that expire, such as a certificate of insurance, also show the expiry date.',
          'The icons on a row download the file, edit its type or expiry date, replace the file or delete it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '13-documents.jpg', 1280, 533, 'The Documents tab with three files, their types, the Choose files button and the icons on each row') },
        { p: '**Request documents** on the right writes an email that asks the carrier for paperwork.' },
      ],
    },
    {
      title: 'Sequences tab',
      body: [
        { ol: [
          '**Enroll** puts the carrier into a sequence.',
          'Each sequence the carrier is in, with its status and the step that is due next.',
          '**Mark step done** finishes the current step by hand. It does not show for email steps. **Skip step** moves on without doing it. **Pause** holds the sequence, **Resume** continues it and **Stop** ends it.',
        ] },
        { img: img('how-to-use-the-carrier-page', '14-sequences.jpg', 1280, 373, 'The Sequences tab with one active sequence, its next step and the Mark step done, Skip step, Pause and Stop buttons') },
      ],
    },
    {
      title: 'Activity tab',
      body: [
        { p: 'The **Activity** tab is the full log for this carrier, 25 entries per page.' },
        { ol: ['Every entry has the time, what happened and who did it. This one is a stage change.'] },
        { img: img('how-to-use-the-carrier-page', '15-activity.jpg', 1280, 849, 'The Activity tab of a carrier with a list of entries and a stage change entry marked') },
      ],
    },
  ],
  goodToKnow: [
    'Each tab shows a count of what it holds. On a narrow screen, scroll the row of tabs sideways to reach **Sequences** and **Activity**.',
    'On a team, a carrier that belongs to another member can be read-only for you. A banner at the top says so, and the buttons that change things are off or hidden.',
    'When **Do not call** is on, the **Call** buttons are hidden. When **Do not email** is on, or there is no email address, **Email** is off.',
    'The stage names in the bar are short: **Lead** is the All Leads stage, **Opportunity** is Opportunities, **Trial** is Trials and **Customer** is Customers.',
    'The **Next step** bar changes with the carrier: a follow-up that is due, a carrier check that failed, an agreement to send and so on.',
    'To add a new carrier, see [How to add a carrier by hand](/help/how-to-add-a-carrier).',
  ],
  related: ['how-to-use-the-carrier-list', 'how-to-update-a-carrier-from-fmcsa', 'how-to-record-call-and-text-consent', 'how-to-use-sequences'],
};

const UPDATE_FMCSA = {
  slug: 'how-to-update-a-carrier-from-fmcsa',
  group: 'leads',
  title: 'How to update a carrier’s details from FMCSA',
  description: 'Compare a carrier in DispatchDesk with its FMCSA record, pick the differences you want and apply them. Your own values stay unless you choose.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'Carrier details go out of date: a fleet grows, an email changes. DispatchDesk can look the carrier up at FMCSA, show you what is different and update only the fields you pick.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the carrier and click Update from FMCSA',
      body: [
        { p: 'Open the carrier from the **Carrier list**. The carrier needs a USDOT or MC number, because that is how FMCSA is searched.' },
        { ol: [
          'On the **Overview** tab, click **Update from FMCSA** on the **Company** card.',
          'In this example two fields are still empty: **Classification** and **Carrier operation**.',
        ] },
        { img: img('how-to-update-a-carrier-from-fmcsa', '01-enrich-button.jpg', 912, 662, 'The Company card on a carrier page with the Update from FMCSA button and two empty fields marked') },
        { p: 'You can also click **More** at the top of the page and choose **Update from FMCSA**. Both open the same window.' },
      ],
    },
    {
      title: 'Compare and pick the changes',
      body: [
        { p: 'DispatchDesk looks the carrier up and lists every field where FMCSA has a different value. Nothing is saved yet.' },
        { ol: [
          'The FMCSA sources that answered, and the time of the lookup.',
          'One row per difference. **Now** is the value you have. **FMCSA** is the value on record there.',
          'Every row starts ticked. Untick a row to keep your own value. Here the email stays as it is.',
          'Click **Apply changes**. The button shows how many rows are ticked.',
        ] },
        { img: img('how-to-update-a-carrier-from-fmcsa', '02-compare.jpg', 1280, 747, 'The Update from FMCSA window with five differences listed, the Email row unticked and the Apply 4 changes button') },
        { p: 'If nothing is different, the window says that the FMCSA record matches this carrier. The button then reads **Mark as checked**.' },
      ],
    },
    {
      title: 'See the result',
      body: [
        { ol: [
          'The fields you picked now hold the FMCSA values.',
          '**FMCSA checked** next to the source shows when the carrier was last compared.',
        ] },
        { img: img('how-to-update-a-carrier-from-fmcsa', '03-updated.jpg', 912, 702, 'The Company card after the update, with Classification and Carrier operation filled in and the FMCSA checked note') },
        { ol: ['Truck and driver counts are in the **Contact** card, under **Company**. The strip of numbers at the top of the page shows them too.'] },
        { img: img('how-to-update-a-carrier-from-fmcsa', '04-trucks-drivers.jpg', 872, 444, 'The Company part of the Contact card with the new truck and driver counts marked') },
        { p: 'The update is written to the carrier’s activity history, with the number of fields that changed.' },
      ],
    },
  ],
  goodToKnow: [
    'The fields that can be updated are the DBA name, USDOT and MC numbers, phone, email, address, city, state, ZIP, time zone, trucks, drivers, authority status and date, operating status, classification and carrier operation.',
    'Equipment is filled in only when the carrier has none yet. An equipment type you set is never replaced.',
    'When FMCSA has no value for a field, your value stays. When FMCSA does not answer about the authority, the authority status you have stays too.',
    'A USDOT or MC number is not changed if another carrier of yours already has that number.',
    'If you can only view the carrier, the button is not shown.',
    'The carrier and the FMCSA values in the pictures are fictional.',
    'For the full FMCSA record with insurance, inspections and crashes, open the **FMCSA profile** tab. See [How to use a carrier’s page](/help/how-to-use-the-carrier-page).',
  ],
  related: ['how-to-use-the-carrier-page', 'how-to-add-a-carrier'],
};

const CONSENT = {
  slug: 'how-to-record-call-and-text-consent',
  group: 'leads',
  title: 'How to record consent to calls and texts',
  description: 'Keep a record that a carrier agreed to calls or texts from you: who agreed, when, how, the exact wording and the proof. Revoke it when they ask.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/carriers',
  appLabel: 'Open the Carrier list',
  intro: 'When a carrier agrees to get calls or texts from you, keep a record of it. DispatchDesk stores who agreed, for which number, when, how, the exact wording and your proof. When the carrier asks you to stop, you record that too.',
  lead: LEAD,
  steps: [
    {
      title: 'Find the consent card',
      body: [
        { p: 'Open the carrier from the **Carrier list**. On the **Overview** tab, scroll down the right side to **Calls and texts consent**.' },
        { ol: [
          'The status. A carrier without a record shows **Not consented**.',
          'Click **Record consent**.',
        ] },
        { img: img('how-to-record-call-and-text-consent', '01-consent-card.jpg', 784, 544, 'The Calls and texts consent card on a carrier page with the status Not consented and the Record consent button') },
      ],
    },
    {
      title: 'Fill in the record',
      body: [
        { p: 'Record only consent that the person really gave you, in writing or on a recorded call.' },
        { ol: [
          '**Phone number** is the number the consent is for. It must be a 10-digit US number. **Person who agreed** is the name of the person.',
          '**Covers**: tick **Texts (SMS)**, **Calls (voice)** or both.',
          '**Date given** is the day they agreed. It cannot be in the future. **Proof document** is optional: pick a file from the carrier’s **Documents** tab. Upload the file there first.',
          '**How consent was obtained** is required. Write it so that someone else understands it later.',
          '**Wording stored with the record** shows the exact text that is saved. The person must have agreed to this wording.',
          'Click **Record consent**.',
        ] },
        { img: img('how-to-record-call-and-text-consent', '02-record-form.jpg', 1216, 1590, 'The Record consent to calls and texts window filled in with the phone number, what it covers, the date, a proof document and how consent was obtained') },
      ],
    },
    {
      title: 'Check the record',
      body: [
        { ol: [
          'The status is now **Consented**, with what it covers and since when.',
          'The record shows the number, who recorded it and when, the name of the person and your note.',
          '**View proof** opens a page with the full record that you can print or save.',
          '**Revoke** is for the day the carrier asks you to stop.',
        ] },
        { img: img('how-to-record-call-and-text-consent', '03-consented.jpg', 784, 636, 'The consent card with the status Consented, the saved record and the View proof and Revoke buttons marked') },
        { ol: ['While a consent is active, the header of the carrier page shows a **Consent** badge.'] },
        { img: img('how-to-record-call-and-text-consent', '04-header-badge.jpg', 1280, 341, 'The header of a carrier page with the green Consent badge next to the carrier check result') },
      ],
    },
    {
      title: 'Revoke consent when the carrier asks',
      body: [
        { p: 'If the carrier tells you to stop calling or texting, in any way, record it right away. Click **Revoke** on the record.' },
        { ol: [
          'Write the reason or how they asked. This is optional.',
          'Click **Revoke**.',
        ] },
        { img: img('how-to-record-call-and-text-consent', '05-revoke.jpg', 1056, 814, 'The Revoke consent question with a reason typed in and the Revoke button marked') },
        { ol: [
          'The status changes to **Revoked**.',
          'The record stays, with the date and the reason. **View proof** still works.',
        ] },
        { img: img('how-to-record-call-and-text-consent', '06-revoked.jpg', 784, 704, 'The consent card after revoking, with the status Revoked and the date and reason on the record') },
      ],
    },
  ],
  goodToKnow: [
    'Nothing on this card calls or texts anyone. It is a record only.',
    'A carrier can also give consent when they sign your dispatch agreement link, if the link asks for it. That record appears on this card by itself, marked **Agreement signing page**.',
    'A revoked record is never deleted. If the carrier agrees again later, record a new consent.',
    'On a team, you need edit rights on the carrier to record a consent. Anyone who can see the carrier can revoke one, so a stop request is never lost.',
    'Consent cannot be a condition of your services. The form reminds you of this.',
    'This guide shows how the feature works. It is not legal advice. Check the rules that apply to you before you call or text carriers with automated tools.',
  ],
  related: ['how-to-use-the-carrier-page', 'how-to-use-the-carrier-list'],
};

const MARKET = {
  slug: 'how-to-use-the-market-page',
  group: 'leads',
  title: 'How to use the Market page',
  description: 'Use the Market page in DispatchDesk to see fuel prices, where carriers are by state, your own coverage, spot rates, weather alerts and holidays.',
  published: '2026-12-23',
  updated: '2026-12-27',
  feature: 'market-map',
  appPath: '/app/market',
  appLabel: 'Open the Market page',
  intro: 'The Market page puts the numbers a dispatcher checks every week in one place: fuel prices, where the carriers are, weather on the road and the next holidays. It also holds your spot rates and a trip fuel planner.',
  lead: LEAD,
  steps: [
    {
      title: 'Check fuel prices',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Market**. Fuel is at the top.' },
        { ol: [
          '**Diesel, U.S. average** is this week’s price per gallon, with the change from last week. The line shows the last 12 weeks.',
          '**Regular gasoline, U.S. average** is useful for box trucks and pickups that run on gas.',
          '**By region** lists diesel and gasoline for each region, with the weekly change.',
        ] },
        { img: img('how-to-use-the-market-page', '01-fuel-prices.jpg', 1280, 636, 'The top of the Market page with the U.S. average diesel price, the gasoline price and the table of prices by region') },
        { p: 'The prices are the weekly retail prices from the U.S. Energy Information Administration (EIA). The numbers in these pictures are examples.' },
      ],
    },
    {
      title: 'Read the map',
      body: [
        { ol: [
          'Choose what the colors mean: **Time zones**, **Carriers** or **Your carriers**.',
          'With **Time zones**, each state has the color of its time zone. Move the mouse over a state to see its name and local time.',
          'Click a state to see its details here.',
        ] },
        { img: img('how-to-use-the-market-page', '02-map-time-zones.jpg', 1280, 1129, 'The map on the Market page with states colored by time zone and the Time zones, Carriers and Your carriers switch') },
        { p: '**Carriers** colors each state by the number of active carriers registered there with FMCSA. **Your carriers** colors it by the carriers you have in DispatchDesk. Darker means more.' },
      ],
    },
    {
      title: 'Open a state',
      body: [
        { ol: [
          'Here the map is set to **Carriers**.',
          'Click a state. This is Texas.',
          'The panel shows the local time, the number of **Active carriers** with the state’s rank, how many are **In your CRM** and the diesel price for the state’s region.',
          '**Find carriers here** opens Find carriers with this state filled in.',
          '**Open my carriers** opens your Carrier list filtered to this state.',
        ] },
        { img: img('how-to-use-the-market-page', '03-state-panel.jpg', 1280, 1561, 'The map colored by carrier count with Texas selected and the state panel with carrier counts, diesel price and two buttons') },
      ],
    },
    {
      title: 'Compare states',
      body: [
        { ol: [
          '**Best states to hunt carriers** ranks the ten states with the most active USDOT registrations. Click a state to search for carriers there.',
          '**Your coverage** ranks the ten states where you have the most carriers. Click a state to open those carriers.',
        ] },
        { img: img('how-to-use-the-market-page', '04-best-states-coverage.jpg', 1280, 832, 'The Best states to hunt carriers list next to the Your coverage list on the Market page') },
        { p: 'Put the two lists side by side to find big states where you still have few carriers.' },
      ],
    },
    {
      title: 'Enter this week’s spot rates',
      body: [
        { p: 'DispatchDesk does not download spot rates. You read them on DAT Trendlines and type them in once a week.' },
        { ol: [
          'Click the **DAT Trendlines** link. It opens in a new tab.',
          'Type the national average per mile for **Van**, **Reefer** and **Flatbed**. You can leave one empty.',
          'Click **Save rates**.',
        ] },
        { img: img('how-to-use-the-market-page', '05-spot-rates-enter.jpg', 818, 1054, 'The Spot rates card with the DAT Trendlines link, three rate fields filled in and the Save rates button') },
        { ol: [
          'The card now shows your rates.',
          'The badge shows that you entered them, and when.',
          'Click **Update** next week to change them.',
        ] },
        { img: img('how-to-use-the-market-page', '06-spot-rates-saved.jpg', 818, 1054, 'The Spot rates card after saving, with the three rates per mile, the Entered by you badge and the Update button') },
        { p: 'The rates are yours alone. The trip fuel planner uses them to work out revenue. See [How to estimate fuel cost and revenue for a trip](/help/how-to-plan-trip-fuel-cost).' },
      ],
    },
    {
      title: 'Watch weather alerts',
      body: [
        { ol: [
          'The states that are watched. DispatchDesk starts with the states where your carriers are. Click the x on a state to remove it.',
          '**Add state** adds another one.',
          'Choose **All alerts** or **Severe and extreme** only.',
          'Each alert shows how serious it is, what it is, the counties and when it ends.',
        ] },
        { img: img('how-to-use-the-market-page', '07-weather-alerts.jpg', 1098, 1192, 'The Weather alerts card with ten watched states, the Add state and severity menus and a list of active alerts') },
        { p: 'The alerts come from the National Weather Service. You can watch up to 15 states.' },
      ],
    },
    {
      title: 'Check the weather at a stop',
      body: [
        { ol: [
          'Under **Weather at a stop**, type a city or an address.',
          'Click the right place in the list.',
        ] },
        { img: img('how-to-use-the-market-page', '08-weather-stop-search.jpg', 580, 700, 'The Weather at a stop card with Nashville typed in and three matching places listed') },
        { ol: ['You get the temperature, the sky, the wind and any active weather alerts for that point.'] },
        { img: img('how-to-use-the-market-page', '09-weather-stop-result.jpg', 580, 724, 'The Weather at a stop card showing 41 degrees, overcast, wind speed and a winter weather advisory for Nashville, Tennessee') },
      ],
    },
    {
      title: 'Plan around holidays',
      body: [
        { ol: ['**Upcoming holidays** lists the next U.S. holidays with the date, the days left and a short note on what it means for freight.'] },
        { img: img('how-to-use-the-market-page', '10-holidays.jpg', 580, 748, 'The Upcoming holidays card with New Year’s Day, Martin Luther King, Jr. Day and Memorial Day, the days left and a freight note') },
      ],
    },
    {
      title: 'See where the numbers come from',
      body: [
        { p: '**Data sources** at the bottom of the page lists every source the page uses.' },
        { ol: [
          '**Status** tells you if the source is answering.',
          '**Terms** opens the source’s own terms.',
        ] },
        { img: img('how-to-use-the-market-page', '11-data-sources.jpg', 1280, 510, 'The top of the Data sources table on the Market page with the source, what it provides, its status and a terms link') },
        { p: 'Two more cards sit above this table: **Truck tonnage** and **Produce truck rates**. They show numbers only when that source is connected for your DispatchDesk. Otherwise the card explains what the source is.' },
      ],
    },
  ],
  goodToKnow: [
    'Fuel prices change once a week. Carrier counts by state come from the FMCSA company census.',
    'The page shows public data and the rates you type in. It does not show load board data.',
    'If a source does not answer, its card says so and the rest of the page still works.',
    'The **Trip fuel planner** on this page has its own guide: [How to estimate fuel cost and revenue for a trip](/help/how-to-plan-trip-fuel-cost).',
    'The fuel prices, carrier counts, weather and rates in these pictures are examples, not real figures.',
  ],
  related: ['how-to-plan-trip-fuel-cost', 'how-to-use-the-carrier-list'],
};

const TRIP = {
  slug: 'how-to-plan-trip-fuel-cost',
  group: 'leads',
  title: 'How to estimate fuel cost and revenue for a trip',
  description: 'Use the Trip fuel planner on the Market page to estimate miles, gallons, fuel cost and revenue after fuel for a lane, with stops if you need them.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/market',
  appLabel: 'Open the Market page',
  intro: 'Before you quote or accept a lane, it helps to know what the fuel will cost. The Trip fuel planner gives you a quick estimate of miles, gallons, fuel cost and what is left of the revenue after fuel.',
  lead: LEAD,
  steps: [
    {
      title: 'Enter the trip',
      body: [
        { p: 'In the left menu, click **Leads** to open that group, then click **Market**. Scroll down to **Trip fuel planner**.' },
        { ol: [
          'Type the origin (A) and the destination. Write a city with its state, such as Dallas, TX, or pick one from the list. A state name alone works too.',
          '**Add stop** adds a pickup or drop between them. **Reverse** turns the trip around. The x removes a stop, and the arrows move it up.',
          'Choose the equipment: **Van**, **Reefer** or **Flatbed**. It decides which of your saved spot rates is used.',
          '**Miles per gallon** and **Tank (gal)** start at 6.5 and 150. Change them to match the truck.',
          '**Miles** and **Rate $/mile** are optional. Leave them empty for now.',
          'Click **Plan trip**.',
        ] },
        { img: img('how-to-plan-trip-fuel-cost', '01-trip-form.jpg', 1280, 724, 'The Trip fuel planner with Dallas, Jackson and Atlanta entered, the equipment choice, miles per gallon, tank size and the Plan trip button') },
      ],
    },
    {
      title: 'Read the estimate',
      body: [
        { ol: [
          '**Miles (estimate)** is the estimated length of the whole trip.',
          '**Diesel** is the gallons the trip burns: miles divided by miles per gallon. Under it is the number of fuel stops you need with that tank.',
          '**Fuel cost** is the gallons times the diesel price. The line under it names the price that was used. **Fuel per mile** is the price divided by miles per gallon.',
          '**Revenue** is the miles times the rate. **After fuel** is revenue minus fuel cost, with fuel as a share of revenue.',
          'Each leg of the trip with its miles.',
        ] },
        { img: img('how-to-plan-trip-fuel-cost', '02-trip-result.jpg', 1280, 532, 'The trip result with estimated miles, gallons of diesel, fuel cost, fuel per mile, revenue, the amount after fuel and the two legs') },
        { note: 'The miles are an estimate, not a routed distance. DispatchDesk takes the straight-line distance between the city centers and multiplies it by 1.18 to allow for roads. If it does not know a city, it uses the center of the state and marks that leg **state center**.' },
        { p: 'The diesel price is the weekly EIA average for the region of the origin state. The whole trip is priced at that one price.' },
      ],
    },
    {
      title: 'See the route on the map',
      body: [
        { ol: ['Scroll up to the map. The trip is drawn as a dashed line with a marker for each stop.'] },
        { img: img('how-to-plan-trip-fuel-cost', '03-route-on-map.jpg', 1280, 819, 'The map on the Market page with a dashed line from Dallas through Jackson to Atlanta and a marker at each stop') },
        { p: 'The line connects the stops directly. It does not follow the highways.' },
      ],
    },
    {
      title: 'Use your own miles and rate',
      body: [
        { p: 'When you know the real numbers, type them in for an exact fuel cost.' },
        { ol: [
          'Enter the real **Miles** from your routing tool or the rate confirmation, and the **Rate $/mile** you were offered. Then click **Plan trip** again.',
          'The label changes from **Miles (estimate)** to **Miles**, and gallons and fuel cost use your miles.',
          '**Revenue** and **After fuel** use the rate you typed.',
        ] },
        { img: img('how-to-plan-trip-fuel-cost', '04-your-own-numbers.jpg', 1280, 697, 'The Trip fuel planner with 802 miles and a rate of 2.30 dollars per mile entered, and the result worked out from those numbers') },
        { p: 'The legs under the result still show the estimated miles for each leg.' },
      ],
    },
  ],
  goodToKnow: [
    'If you leave **Rate $/mile** empty, the planner uses the spot rate you saved for that equipment on the same page. With no saved rate and no typed rate, it shows fuel only, without revenue.',
    'Fuel stops are worked out as full tanks: the gallons divided by the tank size, rounded up, minus the tank you start with.',
    '**After fuel** takes off fuel only. It does not include tolls, your dispatch fee, driver pay, insurance or maintenance.',
    'A trip can have up to eight places: the origin, the destination and six stops between them.',
    'The planner does not save trips. Plan the trip again when you need it.',
    'The diesel price and the rates in these pictures are examples.',
  ],
  related: ['how-to-use-the-market-page'],
};

export const ARTICLES = [CARRIER_LIST, ADD_CARRIER, BULK_UPDATE, BULK_EMAIL, BULK_ENROLL, EXPORT_CSV, CARRIER_PAGE, UPDATE_FMCSA, CONSENT, MARKET, TRIP];
