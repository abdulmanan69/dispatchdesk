/** Help Center articles (salesA). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';
const D = '2026-12-23';

export const ARTICLES = [
  {
    slug: 'how-to-use-the-pipeline',
    group: 'sales',
    title: 'How to use the Pipeline',
    description: 'See every carrier by sales stage in DispatchDesk, move carriers between stages by drag or menu, and learn what each move changes. With screenshots.',
    published: D,
    updated: '2026-12-27',
    feature: 'pipeline',
    appPath: '/app/pipeline',
    appLabel: 'Open the Pipeline',
    intro: 'The Pipeline shows your carriers as cards in columns, one column for each sales stage. You move a carrier from stage to stage as the relationship grows, from a new lead to a paying customer.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Pipeline',
        body: [
          { p: 'In the left menu, click **Pipeline**.' },
          { ol: [
            '**Board** shows the stages as columns of cards. **Table** shows the same carriers as rows. The page remembers your choice in this browser.',
            'Type a name, MC number or DOT number in the filter, then press Enter or click outside the box.',
            'Tick **Show archived** to add the Archived column.',
            'The strip above the board shows how many carriers sit in each stage and each stage’s share of the total. Archived carriers are not counted.',
            'Each column is one stage: **All Leads**, **Prospecting**, **Sequence**, **Opportunities**, **Trials** and **Customers**.',
            'Each card is one carrier.',
          ] },
          { img: img('how-to-use-the-pipeline', '01-board.jpg', 1280, 874, 'The Pipeline board with the Board and Table buttons, the filter, Show archived, the stages strip, a stage column and a carrier card marked') },
          { p: 'A column shows up to 40 carriers, with the highest priority first and then the most recently moved. When a stage holds more, a **View all** link under the cards opens the carrier list for that stage.' },
        ],
      },
      {
        title: 'Read a carrier card',
        body: [
          { ol: [
            'The carrier name. Click it to open the carrier page.',
            'The MC number, the state and the number of trucks.',
            'The phone number. Click it to start a call with your calling setup. No call starts until you click.',
            'The carrier’s tags.',
            'A **Hot** or **High priority** badge when you set a priority on the carrier.',
            'How long ago the carrier entered this stage.',
            'The three dots open the move menu.',
          ] },
          { img: img('how-to-use-the-pipeline', '02-card.jpg', 820, 568, 'One carrier card on the Pipeline board with its name, MC line, phone number, tags, Hot badge, time in stage and menu button marked') },
          { p: 'When a carrier has an opportunity with a value, the card also shows that value as an estimate per month. The column header adds up the values on the cards it shows.' },
        ],
      },
      {
        title: 'Drag a card to another stage',
        body: [
          { ol: [
            'Press and hold a card, then drag it.',
            'Drop it on the stage you want. The column lights up when the card is over it.',
          ] },
          { img: img('how-to-use-the-pipeline', '03-drag.jpg', 1280, 1192, 'A carrier card being dragged from All Leads to the highlighted Prospecting column on the Pipeline board') },
        ],
      },
      {
        title: 'Or move it with the menu',
        body: [
          { p: 'The menu does the same as dragging. It is the easier way on a phone or with a keyboard.' },
          { ol: [
            'Click the three dots on the card.',
            'Under **Move to**, pick the new stage.',
          ] },
          { img: img('how-to-use-the-pipeline', '04-move-menu.jpg', 1280, 1192, 'The Move to menu open on a carrier card, listing the other pipeline stages to choose from') },
        ],
      },
      {
        title: 'See what the move did',
        body: [
          { ol: [
            'The card now sits in the new column.',
            'A carrier in **Opportunities** or **Trials** has an opportunity record. When that record has a value, the card shows it.',
            'A short message confirms the move.',
          ] },
          { img: img('how-to-use-the-pipeline', '05-moved.jpg', 1280, 982, 'The Pipeline after a move, with the card in the Opportunities column, an estimated monthly value and the confirmation message marked') },
          { p: 'Some stages do more than move the card:' },
          { ul: [
            '**Opportunities** and **Trials**: the carrier gets an opportunity, which you manage on the **Opportunities** page.',
            '**Customers**: the opportunity is marked as won, the carrier gets a customer record on the **Customers** page, and the carrier appears on the Fleet map. In a team, the signed carrier can then go to a dispatcher.',
            '**Archived**: every sequence that is still running or paused for the carrier stops.',
          ] },
          { p: 'Every move is written to the carrier’s activity history. Automations that start on a stage change also run.' },
        ],
      },
      {
        title: 'Show archived carriers',
        body: [
          { ol: [
            'Tick **Show archived**.',
            'The **Archived** column appears at the end. Drag a card out of it, or use the menu, to bring a carrier back.',
          ] },
          { img: img('how-to-use-the-pipeline', '06-archived.jpg', 1280, 1192, 'The Pipeline board with Show archived ticked and the Archived column with one carrier marked') },
        ],
      },
      {
        title: 'Use the table view',
        body: [
          { ol: [
            'Click **Table**.',
            'Change the stage of a carrier with the select in the **Stage** column.',
          ] },
          { img: img('how-to-use-the-pipeline', '07-table.jpg', 1280, 874, 'The Pipeline in table view with the Table button and the Stage select of the first carrier marked') },
          { p: 'The table also shows the phone number, state, equipment, estimated value and how long the carrier has been in its stage. Like the board, it lists up to 40 carriers per stage. For the complete set, use the carrier list.' },
        ],
      },
    ],
    goodToKnow: [
      'Some stage changes happen without you. Adding a carrier to a sequence moves it from **All Leads** or **Prospecting** to **Sequence**. Logging a call can move it too: see [How to log call outcomes and what each one does](/help/how-to-log-call-outcomes).',
      'If you are in a team, a select next to the filter switches between **My pipeline** and **Team**.',
      'The filter and **Show archived** work the same in both views.',
      'Archiving does not delete anything. The carrier, its notes and its history stay in your CRM.',
      'The Pipeline is part of the sales tools. In a team, you see it only when your work area includes sales.',
    ],
    related: ['how-to-use-the-carrier-list', 'how-to-use-prospecting', 'how-to-use-opportunities', 'how-to-use-customers', 'how-to-log-call-outcomes'],
  },
  {
    slug: 'how-to-use-prospecting',
    group: 'sales',
    title: 'How to use Prospecting',
    description: 'Work today’s calls, texts, emails and tasks from one list in DispatchDesk, log each call, and keep prospect lists. Step by step, with screenshots.',
    published: D,
    updated: D,
    appPath: '/app/prospecting',
    appLabel: 'Open Prospecting',
    intro: 'Prospecting is your work list for today. It gathers the sequence steps and follow-ups that are due, puts the most urgent first, and shows each carrier’s local time so you call at a good hour.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Prospecting',
        body: [
          { p: 'In the left menu, click **Sales** to open that group, then click **Prospecting**.' },
          { ol: [
            '**Today’s calls** is the work list. **Prospect lists** holds your saved lists of carriers.',
            'Four counters: **Due today**, **Overdue**, **Callable right now** (carriers inside calling hours at this moment) and **Calls logged today**, with a count for each outcome.',
            'Show all carriers, or only the carriers on one prospect list.',
            '**Include hot leads** adds leads you marked High or Hot that still wait for a first call.',
            '**Start dialer** opens the Power dialer with this list.',
          ] },
          { img: img('how-to-use-prospecting', '01-todays-calls.jpg', 1280, 1396, 'The Prospecting page with the two tabs, the four counters, the list select, Include hot leads and Start dialer marked') },
          { p: 'The list refreshes by itself every two minutes.' },
        ],
      },
      {
        title: 'Read the list and pick the action',
        body: [
          { p: 'Overdue items come first. Then the list goes by carrier priority, by who is inside calling hours now, and by due time.' },
          { ol: [
            'The carrier, its pipeline stage, and an **Overdue** badge when the item is more than 15 minutes late.',
            'Why the carrier is on the list: a sequence step (with its number and instructions) or a follow-up, and when it is due.',
            'The carrier’s local time and a hint about calling now.',
            'The phone number. Click it to start a call with your calling setup.',
            '**Log call** for a call step or a call follow-up.',
            '**Text** opens a text you can copy and send from your own phone or Google Voice.',
            '**Email** opens the email form.',
            'The small check mark marks a text or an email as done when you sent it somewhere else.',
            '**Mark task done** finishes a task step of a sequence.',
            '**Mark done** finishes a task or meeting follow-up.',
          ] },
          { img: img('how-to-use-prospecting', '02-list.jpg', 1280, 2303, 'Today’s calls list with one row’s carrier, reason, local time and phone marked, and each kind of action button marked') },
        ],
      },
      {
        title: 'Spot the hot leads',
        body: [
          { p: 'With **Include hot leads** ticked, the list also shows up to 25 leads you gave a High or Hot priority. They must be in **All Leads** or **Prospecting**, not on do not call, and not contacted in the last 20 hours.' },
          { ol: [
            'A **Hot lead** or **High lead** badge.',
            'When you last contacted the carrier, or **Not contacted yet**.',
          ] },
          { img: img('how-to-use-prospecting', '03-hot-lead.jpg', 1280, 228, 'A hot lead row in Today’s calls with the Hot lead badge and the Not contacted yet line marked') },
        ],
      },
      {
        title: 'Log a call',
        body: [
          { p: 'Make the call from your own phone or calling app, then click **Log call** on the row.' },
          { ol: [
            'Pick the outcome. A line under the buttons says what it does.',
            'Add notes: who you spoke with, lanes, objections.',
            'Optional: the call length in minutes.',
            'Optional: the time of the next follow-up. This field shows for outcomes that schedule one.',
            'Click **Save call**.',
          ] },
          { img: img('how-to-use-prospecting', '04-log-call.jpg', 1272, 1456, 'The Log call form with the ten outcome buttons, Notes, Duration, Follow up at and Save call marked') },
          { p: 'Saving a call completes that carrier’s call follow-ups that are due, and moves a sequence past its call step. [How to log call outcomes and what each one does](/help/how-to-log-call-outcomes) explains every outcome.' },
        ],
      },
      {
        title: 'Call with one click',
        body: [
          { p: 'Click a phone number in the list. DispatchDesk hands the number to the calling app you chose in **Calling setup**. A call starts only because you clicked. If **Open the log-call form as soon as a call starts** is on, the form opens right away.' },
          { ol: [
            'A timer counts from your click.',
            'Pick the outcome when the call ends.',
            '**Use the timer as the call length** saves the timer value as the duration.',
          ] },
          { img: img('how-to-use-prospecting', '07-click-to-call.jpg', 1272, 1340, 'The Log call form opened by a click on a phone number, with the timer, the outcomes and the timer checkbox marked') },
        ],
      },
      {
        title: 'Send a text',
        body: [
          { p: 'Click **Text** on a text step or a text follow-up. DispatchDesk does not send texts. It prepares the message and logs it, and you send it yourself.' },
          { ol: [
            'Write the message, up to 1,000 characters.',
            '**Templates** fills in one of your text templates.',
            '**Copy** copies the message. **Open Google Voice** opens Google Voice with the carrier’s number.',
            'Keep **Mark this sequence step done** ticked to move the sequence on. For a follow-up, the box reads **Mark this follow-up done**.',
            'The main button copies the message, opens Google Voice and logs the text in one click.',
            '**Log only** records the text without opening anything.',
          ] },
          { img: img('how-to-use-prospecting', '05-text.jpg', 1272, 1052, 'The Text form with the message, Templates, Copy and Open Google Voice, the done checkbox and the two log buttons marked') },
          { p: 'If your calling setup is not Google Voice, the buttons read **Open messaging app** and **Open messaging app and log**. Texting is blocked for carriers on do not call.' },
        ],
      },
      {
        title: 'Send an email',
        body: [
          { p: 'Click **Email** on an email follow-up. The normal email form opens with the carrier’s address filled in. Sending needs a connected mailbox.' },
          { ol: [
            'Keep **Mark this follow-up done** ticked, and the follow-up closes when the email goes out.',
          ] },
          { img: img('how-to-use-prospecting', '06-email.jpg', 1280, 1213, 'The Compose email form opened from a follow-up, with the Mark this follow-up done checkbox marked') },
        ],
      },
      {
        title: 'Work one prospect list',
        body: [
          { ol: [
            'Pick a list in the select. The work list and the counters now show only carriers on that list.',
          ] },
          { img: img('how-to-use-prospecting', '08-list-filter.jpg', 1280, 1396, 'Today’s calls filtered to one prospect list, with the list select marked and the counters showing smaller numbers') },
        ],
      },
      {
        title: 'Manage prospect lists',
        body: [
          { ol: [
            'Click the **Prospect lists** tab.',
            '**New list** makes a list. The pencil renames a list and the bin deletes it. Deleting a list keeps its carriers in your CRM.',
            'Click a list to open it.',
            '**Add from carrier list** takes you to the carrier list, where you select carriers and add them.',
            '**Log call** logs a call for that carrier. It is off for carriers on do not call.',
            'The bin on a row removes that carrier from the list only.',
          ] },
          { img: img('how-to-use-prospecting', '09-prospect-lists.jpg', 1280, 1396, 'The Prospect lists tab with New list, an open list, Add from carrier list, Log call and the remove button marked') },
          { p: 'See [How to build and call a prospect list](/help/how-to-build-prospect-lists) for the full steps.' },
        ],
      },
    ],
    goodToKnow: [
      'The list holds sequence call, text and task steps that are due by the end of your day, plus every open follow-up due by then. Sequence email steps are sent by the sequence, so they are not on this list.',
      'You see carriers you own or that are assigned to you.',
      'Calls and texts to carriers on do not call are left out.',
      'DispatchDesk never dials by itself. Calls go through your own phone or calling app, and only after your click.',
      'When nothing is due, the page says **Your call list is clear**.',
      'Calling hours are weekdays from 8 AM to 7 PM in the carrier’s local time.',
    ],
    related: ['how-to-use-the-power-dialer', 'how-to-build-prospect-lists', 'how-to-log-call-outcomes', 'how-to-use-follow-ups', 'how-to-use-sequences', 'how-to-set-up-calling'],
  },
  {
    slug: 'how-to-build-prospect-lists',
    group: 'sales',
    title: 'How to build and call a prospect list',
    description: 'Make a prospect list in DispatchDesk, add carriers to it from the carrier list, and call the whole list in the Power dialer. With screenshots.',
    published: D,
    updated: '2026-12-27',
    appPath: '/app/prospecting',
    appLabel: 'Open Prospecting',
    intro: 'A prospect list is a named group of carriers you want to call, for example reefer carriers in one region. You build it from the carrier list and then work it one carrier at a time in the Power dialer.',
    lead: LEAD,
    steps: [
      {
        title: 'Make a new list',
        body: [
          { p: 'In the left menu, click **Sales** to open that group, then click **Prospecting**. Click the **Prospect lists** tab.' },
          { ol: [
            'Click **New list**.',
            'Type a **Name**, up to 80 characters.',
            'Optional: add a **Description** so you remember what the list is for.',
            'Click **Save**.',
          ] },
          { img: img('how-to-build-prospect-lists', '01-new-list.jpg', 1280, 982, 'The New prospect list form with the New list button, the Name and Description fields and the Save button marked') },
        ],
      },
      {
        title: 'Add carriers from the carrier list',
        body: [
          { p: 'In the left menu, click **Carrier list**. Use the search and the filters to find the carriers you want.' },
          { ol: [
            'Tick the carriers. The box in the table header selects the whole page, and a link then offers to select every carrier that matches your filters.',
            'In the bulk action select, pick **Add to prospect list**.',
            'Pick the list.',
            'Click **Apply**.',
          ] },
          { img: img('how-to-build-prospect-lists', '02-add-from-carrier-list.jpg', 1280, 1557, 'The carrier list with ticked carriers, the Add to prospect list bulk action, the list select and the Apply button marked') },
          { p: 'Carriers that were in **All Leads** move to the **Prospecting** stage when you add them to a list. Carriers in later stages keep their stage.' },
        ],
      },
      {
        title: 'Check the list',
        body: [
          { p: 'Go back to **Prospecting** and the **Prospect lists** tab.' },
          { ol: [
            'Click the list. It shows how many carriers it holds.',
            'Each carrier shows its stage, state and phone number, with a **Log call** button.',
            'The bin removes a carrier from the list. The carrier stays in your CRM.',
            '**Add from carrier list** takes you back to the carrier list to add more.',
          ] },
          { img: img('how-to-build-prospect-lists', '03-list.jpg', 1280, 1192, 'The Prospect lists tab with the new list selected, a carrier row, its remove button and Add from carrier list marked') },
        ],
      },
      {
        title: 'Call the list in the Power dialer',
        body: [
          { p: 'In the left menu, click **Sales** to open that group, then click **Power dialer**.' },
          { ol: [
            'Under **Who to work**, pick the list. It appears as **List:** and the list name.',
            'The carriers on the list, each with its local time and a note about calling now.',
            'Click **Start**. The dialer then shows one carrier at a time.',
          ] },
          { img: img('how-to-build-prospect-lists', '04-dialer.jpg', 1280, 1192, 'The Power dialer start screen with a prospect list chosen under Who to work, its carriers and the Start button marked') },
          { p: 'Starting a session does not call anyone. A call starts only when you click the call button or press C in the dialer. See [How to use the Power dialer](/help/how-to-use-the-power-dialer).' },
        ],
      },
      {
        title: 'Shortcut: call a selection right away',
        body: [
          { p: 'You can skip making a list by hand. Tick carriers in the carrier list, then:' },
          { ol: [
            'Pick **Call in the power dialer** in the bulk action select.',
            'The note explains what happens: DispatchDesk makes a call list from your selection.',
            'Click **Open dialer**. The Power dialer opens with that new list.',
          ] },
          { img: img('how-to-build-prospect-lists', '05-call-list.jpg', 1280, 874, 'The carrier list with the Call in the power dialer bulk action, its explanation and the Open dialer button marked') },
          { p: 'The new list is named **Call list** with today’s date. It holds up to 200 of the selected carriers. Carriers without a phone number and carriers on do not call are left out.' },
        ],
      },
    ],
    goodToKnow: [
      'Prospect lists are yours alone. Teammates do not see them.',
      'A carrier can be on more than one list.',
      'Deleting a list removes only the list. The carriers stay in your CRM.',
      'On the **Today’s calls** tab you can filter today’s work to one list.',
      'A list in the Power dialer loads up to 200 carriers.',
    ],
    related: ['how-to-use-prospecting', 'how-to-use-the-power-dialer', 'how-to-use-the-carrier-list', 'how-to-bulk-update-carriers', 'how-to-log-call-outcomes'],
  },
  {
    slug: 'how-to-use-the-power-dialer',
    group: 'sales',
    title: 'How to use the Power dialer',
    description: 'Work a call list one carrier at a time in DispatchDesk: start each call with one click, log the outcome with a key, and handle emails, texts and tasks.',
    published: D,
    updated: D,
    feature: 'power-dialer',
    appPath: '/app/dialer',
    appLabel: 'Open the Power dialer',
    intro: 'The Power dialer puts one carrier on screen at a time, with the call button, your script and the carrier’s history. You start every call yourself, log the outcome with one key, and move to the next carrier.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Power dialer',
        body: [
          { p: 'In the left menu, click **Sales** to open that group, then click **Power dialer**. The start screen shows who you are about to work.' },
          { ol: [
            '**Who to work**: the source of the session.',
            'Each carrier with the reason it is here, its local time and a note about calling now, such as **Prime window**, **Good window** or **After hours locally**.',
            'The **Session** card: how many carriers, how many are inside calling hours now, and which calling app your calls go through.',
            '**Dial with** changes the calling app with one click. **More...** opens the full calling setup.',
            '**Start** begins the session. It does not call anyone.',
            'The keyboard shortcuts for the session.',
            '**Calling setup** opens all calling settings.',
          ] },
          { img: img('how-to-use-the-power-dialer', '01-start.jpg', 1280, 1192, 'The Power dialer start screen with Who to work, the carrier list, the Session card, Dial with, Start, the shortcuts and Calling setup marked') },
          { p: 'Carriers on do not call and carriers without a phone number are shown in the list but are not part of the session.' },
        ],
      },
      {
        title: 'Choose who to work',
        body: [
          { ol: [
            'Open the select.',
            'Pick **Today’s call queue** (the same list as Prospecting), one of your active sequences, or one of your prospect lists.',
          ] },
          { img: img('how-to-use-the-power-dialer', '02-who-to-work.jpg', 1280, 1192, 'The Who to work select open, listing Today’s call queue, two sequences and two prospect lists') },
          { p: 'A prospect list loads up to 200 carriers.' },
        ],
      },
      {
        title: 'Work one sequence',
        body: [
          { ol: [
            'Pick a sequence. The list shows its steps that are due today: calls, emails, texts and tasks.',
            'A line counts the steps due today and the steps scheduled for later.',
            'Turn on **Include later steps** to also work steps that are not due yet.',
          ] },
          { img: img('how-to-use-the-power-dialer', '03-sequence.jpg', 984, 1384, 'A sequence chosen under Who to work, with the count of due and later steps and the Include later steps switch marked') },
        ],
      },
      {
        title: 'Check your calling setup',
        body: [
          { p: 'Click **Calling setup**. You do this once, and again whenever you change phone apps.' },
          { ol: [
            '**How calls are placed**: your phone app, Google Voice, 8x8 Work, RingCentral, Dialpad, Zoom Phone, Microsoft Teams, a callto: link, a SIP softphone, a custom link, or a Twilio bridge. Short setup notes appear for the one you pick.',
            '**Show example link** shows the link DispatchDesk opens for a call. Save first if you changed something.',
            'Four switches: open the log form when a call starts, move to the next carrier after you save, warn before a call outside calling hours, and (Twilio bridge only) log unanswered and busy calls automatically.',
            'Click **Save calling settings**.',
          ] },
          { img: img('how-to-use-the-power-dialer', '04-calling-setup.jpg', 1280, 2045, 'The Calling setup window with the list of calling apps, Show example link, the four automation switches and the save button marked') },
          { p: '[How to set up calling](/help/how-to-set-up-calling) covers each calling app in detail.' },
        ],
      },
      {
        title: 'Start the session',
        body: [
          { p: 'Click **Start**. The first carrier fills the screen.' },
          { ol: [
            'Your place in the list, a progress bar and **End session**.',
            'The carrier: name (opens the carrier page in a new tab), MC and DOT numbers, city, stage, the reason for the call, and the local time.',
            'For a sequence: which step this is. **Mark replied** is for a carrier who already answered you by phone, text or email.',
            'The call button.',
            'The **Outcome** card, where you log the call.',
            'Your call **Script**, filled in with this carrier’s details.',
            '**History**: the last calls and notes for this carrier.',
          ] },
          { img: img('how-to-use-the-power-dialer', '05-session.jpg', 1280, 1335, 'A Power dialer session with the progress bar, carrier card, sequence step, call button, Outcome card, Script and History marked') },
          { p: '**Mark replied** asks you to confirm. It then stops the carrier’s running sequences, logs the reply and adds a follow-up for you to answer.' },
        ],
      },
      {
        title: 'Start the call',
        body: [
          { p: 'A call starts only when you click the call button or press C. DispatchDesk never dials by itself.' },
          { ol: [
            'Click **Call** with the number, or press C. Your calling app opens with the number filled in.',
            'A status line and a timer show that the call was handed to your app.',
          ] },
          { img: img('how-to-use-the-power-dialer', '06-call.jpg', 1280, 538, 'The carrier card after the call button was clicked, with the call button and the status line with its timer marked') },
          { p: 'If the carrier is outside calling hours and the warning is on, DispatchDesk asks **Call anyway?** first. Calls to carriers on do not call are always blocked. A **Hang up** button shows only for calls placed through a Twilio bridge.' },
        ],
      },
      {
        title: 'Log the outcome',
        body: [
          { ol: [
            'Click an outcome, or press its key: 1 to 9, and 0 for **Do not call**. A line under the buttons says what the outcome does.',
            'Add notes while you talk.',
            '**Next follow-up**: leave **Automatic**, or pick **Next business day 9 AM**, **In 2 business days**, **Next Monday 9 AM**, **Pick a time** or **None**.',
            '**Skip** (or S) moves on without logging a call.',
            '**Save and next** (or Ctrl+Enter) saves the call and shows the next carrier.',
          ] },
          { img: img('how-to-use-the-power-dialer', '07-outcome.jpg', 1280, 1143, 'The Outcome card with the ten outcome buttons and their keys, Notes, the Next follow-up choices, Skip and Save and next marked') },
          { p: '**Automatic** sets the follow-up about a day from now, moved into 9 AM to 5 PM on a weekday in the carrier’s time. The follow-up choices are hidden for **Not interested**, **Converted**, **Wrong number** and **Do not call**, which schedule nothing. See [How to log call outcomes and what each one does](/help/how-to-log-call-outcomes).' },
        ],
      },
      {
        title: 'Send the email step',
        body: [
          { p: 'In a sequence, the dialer stays on the carrier after a call when the next step is an email or a text, so you can do it right away. Email steps also come up on their own when they are due.' },
          { ol: [
            'The step you are on.',
            'Who the email goes to and which mailbox sends it.',
            'The subject and message, filled in from the step. Edit them freely.',
            '**Templates** replaces the text with one of your templates.',
            '**Leave on schedule** moves on and lets the sequence send the email at its planned time.',
            '**Skip email** drops this step and moves the sequence on.',
            '**Send** sends the email now.',
          ] },
          { img: img('how-to-use-the-power-dialer', '08-email-step.jpg', 1280, 1358, 'The Send email card in a dialer session with the step line, To and From, subject and message, Templates and the three buttons marked') },
          { p: 'Sending needs a connected mailbox. Without one the card shows a link to connect a mailbox. Sequence emails do not go out through a Gmail mailbox connected with one-click Google sign-in: connect Gmail with an app password, or use a Microsoft mailbox.' },
        ],
      },
      {
        title: 'Handle the text step',
        body: [
          { p: 'DispatchDesk does not send texts. You send the text from your own number, and the dialer logs it.' },
          { ol: [
            'The message, filled in from the step.',
            '**Copy and open Google Voice** copies the message and opens Google Voice. With another calling app the button reads **Open messaging app**.',
            '**Copy** only copies the message.',
            '**Skip text** drops this step.',
            '**Log as sent** records the text and moves the sequence on.',
          ] },
          { img: img('how-to-use-the-power-dialer', '09-text-step.jpg', 1280, 711, 'The Text message card in a dialer session with the message, the Google Voice and Copy buttons, Skip text and Log as sent marked') },
        ],
      },
      {
        title: 'Finish the task step',
        body: [
          { ol: [
            'The instructions you wrote for the task.',
            '**Skip** drops the task.',
            '**Done** completes it and moves the sequence on.',
          ] },
          { img: img('how-to-use-the-power-dialer', '10-task-step.jpg', 1280, 765, 'A task step in a dialer session with the task instructions and the Skip and Done buttons marked') },
          { p: '**Leave on schedule** keeps the step as it is and shows the next carrier.' },
        ],
      },
      {
        title: 'Use the script and the history',
        body: [
          { ol: [
            'With more than one script, pick the one you want. The dialer keeps your choice for the next carriers.',
            'The script, with the carrier’s name, MC number and your own name filled in. Details that are missing show in square brackets.',
            '**History** shows the last three calls and the last three notes, newest first.',
          ] },
          { img: img('how-to-use-the-power-dialer', '11-script-history.jpg', 856, 1666, 'The Script card with its script select and filled-in text, and the History card with recent calls and notes') },
          { p: 'You write scripts on the **Call scripts** page. See [How to use Call scripts](/help/how-to-use-call-scripts).' },
        ],
      },
      {
        title: 'End the session',
        body: [
          { p: 'The session ends after the last carrier, or when you click **End session**.' },
          { ol: [
            'The totals: **Calls logged**, **Positive conversations**, **Emails sent** and **Skipped carriers**, then a count per outcome.',
            '**New session** goes back to the start screen.',
            '**Review follow-ups** opens the Follow-ups page.',
          ] },
          { img: img('how-to-use-the-power-dialer', '12-finished.jpg', 1280, 1335, 'The Session finished summary with the four totals, the New session button and Review follow-ups marked') },
        ],
      },
    ],
    goodToKnow: [
      'Shortcuts: C calls, 1 to 9 and 0 pick an outcome, Ctrl+Enter saves, S skips. They are off while you type in a field or a window is open.',
      'Calling hours are weekdays from 8 AM to 7 PM in each carrier’s local time.',
      'A session is kept in the browser tab for 12 hours. If you reload or come back, the dialer resumes where you were, or offers **Resume** and **Discard**.',
      'If **Power dialer: move to the next carrier after you save** is off, the button reads **Save call** and you click **Next carrier** yourself.',
      'With a Twilio bridge, DispatchDesk rings your phone first and then connects the carrier, and the call length is logged for you. All other calling apps only open the number.',
      'The **Chrome extension** link at the top leads to the extension that calls from carrier websites and load boards.',
    ],
    related: ['how-to-set-up-calling', 'how-to-log-call-outcomes', 'how-to-use-call-scripts', 'how-to-use-prospecting', 'how-to-use-sequences', 'how-to-call-from-any-website-with-the-extension'],
  },
  {
    slug: 'how-to-use-call-scripts',
    group: 'sales',
    title: 'How to use Call scripts',
    description: 'Write call scripts in DispatchDesk, start from seven ready-made talk tracks, add fields that fill in for each carrier, and read them in the Power dialer.',
    published: D,
    updated: D,
    appPath: '/app/call-scripts',
    appLabel: 'Open Call scripts',
    intro: 'A call script is your talk track for one kind of call: a cold call, a voicemail, an answer to an objection. You write it once with fields like the company name, and the Power dialer fills those in for each carrier you call.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Call scripts',
        body: [
          { p: 'In the left menu, click **Sales** to open that group, then click **Call scripts**. A new account has no scripts yet.' },
          { ol: [
            '**Add starter scripts** adds seven ready-made scripts to your library.',
            '**New script** starts an empty one.',
          ] },
          { img: img('how-to-use-call-scripts', '01-empty.jpg', 1280, 1250, 'The empty Call scripts page with the Add starter scripts and New script buttons marked') },
        ],
      },
      {
        title: 'Add the starter scripts',
        body: [
          { p: 'Click **Add starter scripts**. The seven scripts are: a cold call intro for owner-operators, a voicemail, a follow-up after no answer, two objection answers (“I already have a dispatcher” and “Your fee is too high”), an onboarding call checklist, and a broker rate negotiation call.' },
          { ol: [
            'The library groups scripts by category: **Cold Call**, **Follow Up**, **Voicemail**, **Objection**, **Onboarding** and **Broker**.',
            'Click a script to open it.',
            '**Edit** is where you change it. **Preview** shows how it reads.',
          ] },
          { img: img('how-to-use-call-scripts', '02-library.jpg', 1280, 1832, 'The Call scripts library grouped by category with one script open and the Edit and Preview tabs marked') },
          { p: 'You can click **Add starter scripts** again later. It only adds the starter scripts whose names are not in your library.' },
        ],
      },
      {
        title: 'Edit a script',
        body: [
          { ol: [
            'The **Name** you see in the library and in the Power dialer.',
            'The **Category** the script is filed under.',
            '**Insert field**: click a field to put it where your cursor is. Fields are the company, first name, contact name, MC, DOT, city, state and equipment of the carrier, and your own name, first name and phone.',
            'The script text. Start a line with ## for a heading and with - for a list item. Put two asterisks on each side of words to make them bold.',
            'Click **Save script**.',
          ] },
          { img: img('how-to-use-call-scripts', '03-edit.jpg', 1280, 1832, 'The script editor with the Name, the Category, the Insert field buttons, the script text and Save script marked') },
        ],
      },
      {
        title: 'Preview it',
        body: [
          { ol: [
            'Click **Preview**.',
            'The preview uses a sample carrier and your own name, so you see the script as you will read it on a call.',
          ] },
          { img: img('how-to-use-call-scripts', '04-preview.jpg', 1280, 1832, 'The Preview tab of a call script, showing the script with a sample carrier and the user’s own name filled in') },
        ],
      },
      {
        title: 'Write your own script',
        body: [
          { ol: [
            'Click **New script**.',
            'Type a name, choose a category, and use the field buttons while you write.',
            'Write the script.',
            '**Unsaved changes** shows until you save.',
            'Click **Save script**. The button works once the script has a name and some text.',
          ] },
          { img: img('how-to-use-call-scripts', '05-new-script.jpg', 1280, 1832, 'A new call script being written, with New script, a field button, the text, the Unsaved changes note and Save script marked') },
          { p: 'If you open another script or click **New script** with unsaved changes, DispatchDesk asks **Discard unsaved changes?** first. Click **Cancel** to go back and save, or **Discard changes** to drop them.' },
        ],
      },
      {
        title: 'Duplicate or delete a script',
        body: [
          { ol: [
            '**Duplicate** makes a copy with “(copy)” after the name. Use it to try a new wording without losing the old one.',
            '**Delete** removes the script.',
            'Confirm with **Delete**.',
          ] },
          { img: img('how-to-use-call-scripts', '06-duplicate-delete.jpg', 1280, 1028, 'The Duplicate and Delete buttons of a script, and the Delete script confirmation with its Delete button marked') },
        ],
      },
      {
        title: 'Read the script during a call',
        body: [
          { p: 'Start a session in the **Power dialer**. The **Script** card sits next to the carrier.' },
          { ol: [
            'Pick the script for this call. The select shows when you have more than one script.',
            'The fields are filled in with the carrier on screen and your own details.',
          ] },
          { img: img('how-to-use-call-scripts', '07-in-dialer.jpg', 856, 1126, 'The Script card in a Power dialer session with the script select and the opening lines filled in for the carrier marked') },
          { p: 'When the carrier record misses a detail, the field shows in square brackets, like [first_name], so you notice it before you read it out loud.' },
        ],
      },
    ],
    goodToKnow: [
      'Scripts are yours alone. Teammates keep their own library.',
      'A script can be up to 20,000 characters long. A name can be up to 120 characters.',
      'The Power dialer starts with a cold call script when you have one. Pick another one in the **Script** card and the dialer remembers it on this device.',
      'The first name comes from the carrier’s contact. Add a contact on the carrier page to make your opening line personal.',
      'Scripts are for calls only. For emails and texts, use **Templates**.',
    ],
    related: ['how-to-use-the-power-dialer', 'how-to-log-call-outcomes', 'how-to-use-templates', 'how-to-use-merge-fields', 'how-to-use-prospecting'],
  },
  {
    slug: 'how-to-log-call-outcomes',
    group: 'sales',
    title: 'How to log call outcomes and what each one does',
    description: 'Pick the right outcome after each call in DispatchDesk. See what every outcome does to follow-ups, sequences and the pipeline stage. With screenshots.',
    published: D,
    updated: D,
    feature: 'power-dialer',
    intro: 'After a call you pick one of ten outcomes. The outcome is more than a label: it can schedule the next call, stop or move a sequence, and move the carrier to another pipeline stage. This guide shows what each one does.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the log form and meet the ten outcomes',
        body: [
          { p: 'Click **Log call** on a carrier in Prospecting, on the carrier page, or in a prospect list. In the Power dialer the same outcomes are on the **Outcome** card.' },
          { ol: [
            '**No answer**, **Busy** and **Voicemail**: you did not reach anyone. A call-back is scheduled.',
            '**Interested** and **Not interested**: you spoke, and the carrier gave you an answer.',
            '**Call back** and **Follow up**: you spoke, and you need to speak again.',
            '**Converted**: the carrier signed with you.',
            '**Wrong number** and **Do not call**: stop calling this number or this carrier.',
          ] },
          { img: img('how-to-log-call-outcomes', '01-outcomes.jpg', 1272, 1184, 'The Log call form with the ten outcome buttons marked in five groups, before an outcome is chosen') },
        ],
      },
      {
        title: 'No answer, Busy, Voicemail',
        body: [
          { ol: [
            'Pick the outcome.',
            'The line under the buttons says what it does.',
            '**Follow up at** is optional. Fill it in to choose the time of the call-back yourself.',
            'Untick **Schedule an automatic follow-up** if you do not want a call-back at all.',
          ] },
          { img: img('how-to-log-call-outcomes', '02-no-answer.jpg', 1272, 1504, 'The Log call form with No answer chosen, its explanation, the Follow up at field and the automatic follow-up checkbox marked') },
          { p: 'What happens when you save:' },
          { ul: [
            'A call follow-up is created. With no time chosen, it is set about a day later, moved into 9 AM to 5 PM on a weekday in the carrier’s local time.',
            'A sequence that waits on a call step moves to its next step.',
            'A carrier in **All Leads** moves to **Prospecting**.',
          ] },
        ],
      },
      {
        title: 'Not interested',
        body: [
          { ol: [
            'Pick **Not interested**.',
            'The line under the buttons says what it does.',
            'Tick **Also move the carrier to Archived** to take the carrier off your board as well.',
          ] },
          { img: img('how-to-log-call-outcomes', '03-not-interested.jpg', 1272, 1312, 'The Log call form with Not interested chosen, its explanation and the Also move the carrier to Archived checkbox marked') },
          { p: 'What happens when you save:' },
          { ul: [
            'The carrier’s active sequences stop.',
            'The carrier gets the tag **Not interested**.',
            'No follow-up is scheduled.',
            'The stage changes only if you ticked the box. Then the carrier moves to **Archived**.',
          ] },
        ],
      },
      {
        title: 'Interested',
        body: [
          { ol: [
            'Pick **Interested**.',
            'The line under the buttons says what it does.',
            'Keep **Schedule an automatic follow-up** ticked to get a follow-up call, or set the time in **Follow up at**.',
            'Click **Save call**.',
          ] },
          { img: img('how-to-log-call-outcomes', '04-interested.jpg', 1272, 1504, 'The Log call form with Interested chosen, its explanation, the automatic follow-up checkbox and Save call marked') },
          { p: 'What happens when you save:' },
          { ul: [
            'A carrier in **All Leads**, **Prospecting** or **Sequence** moves to **Opportunities** and gets an opportunity.',
            'The carrier’s active sequences end as completed.',
            'A follow-up call is scheduled, unless you unticked the box and left the time empty.',
          ] },
        ],
      },
      {
        title: 'Check the confirmation',
        body: [
          { ol: [
            'After you save, a short message tells you what was done: the call was logged, whether a follow-up was scheduled, and the new stage if it changed.',
          ] },
          { img: img('how-to-log-call-outcomes', '05-saved.jpg', 1280, 1142, 'The Prospecting page after a call was saved, with the message Call logged, follow-up scheduled, stage: Opportunities marked') },
        ],
      },
      {
        title: 'Use the keys in the Power dialer',
        body: [
          { ol: [
            'Each outcome has a key: 1 **No answer**, 2 **Busy**, 3 **Voicemail**, 4 **Interested**, 5 **Not interested**, 6 **Call back**, 7 **Follow up**, 8 **Converted**, 9 **Wrong number**, 0 **Do not call**.',
            'The same explanation line shows under the buttons.',
            'Press Ctrl+Enter, or click **Save and next**.',
          ] },
          { img: img('how-to-log-call-outcomes', '06-dialer-keys.jpg', 1280, 842, 'The Outcome card of the Power dialer with the key next to each outcome, the explanation line and Save and next marked') },
        ],
      },
      {
        title: 'The other outcomes',
        body: [
          { ul: [
            '**Call back** and **Follow up**: a call follow-up is created at the time you pick. With no time, it is set about a day later, inside 9 AM to 5 PM on a weekday in the carrier’s local time. A sequence that waits on a call step moves on. A carrier in **All Leads** moves to **Prospecting**.',
            '**Converted**: the carrier moves to **Customers**, with everything that stage does: a customer record, a won opportunity and a place on the Fleet map. Active sequences end as completed. No follow-up is scheduled.',
            '**Wrong number**: no follow-up and no stage change. Sequences that still have a call or text step ahead stop. A sequence with only emails left keeps running. Fix the phone number on the carrier page.',
            '**Do not call**: do not call is turned on for the carrier. Its active and paused sequences stop, and its open call and text follow-ups are canceled. The request stays in the call history. The carrier’s stage does not change.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'Every saved call also completes that carrier’s open call follow-ups of yours that are due within the next 12 hours. A repeating follow-up schedules its next round.',
      'Every call is written to the carrier’s history and sets its last contact time.',
      'Automations that start on a call outcome run after you save.',
      'Calls to a carrier on do not call are always blocked, and so are the text forms for that carrier.',
      'In the Power dialer, **Next follow-up** lets you choose the follow-up time with one click, or **None**.',
      'A call logged with **Use the timer as the call length** saves the time since you clicked the number as the duration.',
    ],
    related: ['how-to-use-the-power-dialer', 'how-to-use-prospecting', 'how-to-use-follow-ups', 'how-to-use-the-pipeline', 'how-to-use-sequences', 'how-to-record-call-and-text-consent'],
  },
  {
    slug: 'how-to-write-sequence-emails-with-ai',
    group: 'sales',
    title: 'How to write sequence emails with AI',
    description: 'Let AI write each sequence email in DispatchDesk from a short brief and the carrier record. Preview it, set a fallback, and approve emails before they go.',
    published: D,
    updated: '2026-12-27',
    feature: 'sequences',
    appPath: '/app/sequences',
    appLabel: 'Open Sequences',
    intro: 'An email step in a sequence does not have to use one fixed template. You can write a short brief, and the AI writes a separate email for each carrier from that brief and the carrier’s record. You choose whether each email waits for your approval or goes out by itself.',
    lead: LEAD,
    steps: [
      {
        title: 'Open an email step',
        body: [
          { p: 'In the left menu, click **Sequences**. Click the **All sequences** tab, then click the name of a sequence to open it. Its steps are on the **Steps & settings** tab. [How to use Sequences](/help/how-to-use-sequences) explains the rest of this page.' },
          { ol: [
            'Set the step **Type** to **Email**.',
            'Under **Written by**, choose who writes the email.',
            '**What should this email say** is your brief: the goal, the offer and the tone, in up to 1,000 characters.',
            '**Preview for a carrier** tests the brief on one of your carriers.',
            '**Fallback template** is the email that goes out when the AI is not available.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '01-ai-step.jpg', 1280, 1132, 'An email step of a sequence with Type, Written by, the brief, Preview for a carrier and Fallback template marked') },
        ],
      },
      {
        title: 'Choose who writes the email',
        body: [
          { ol: [
            'Open **Written by**.',
            'Pick one: **Template** sends your own subject and body to everyone. **AI writes and sends** lets the AI write each email and sends it without a check. **AI writes, I approve** lets the AI write each email and holds it until you approve it.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '02-written-by.jpg', 1280, 1132, 'The Written by select open with its three choices: Template, AI writes and sends, and AI writes, I approve') },
          { p: 'Start with **AI writes, I approve**. Switch to **AI writes and sends** when you trust what your brief produces.' },
        ],
      },
      {
        title: 'Preview the email for one carrier',
        body: [
          { p: 'Save the sequence first: the preview button works on a saved step. Then click **Preview for a carrier**.' },
          { ol: [
            'Pick a carrier. Nothing is sent, and each preview counts as one AI request.',
            'The subject the AI wrote.',
            'The email the AI wrote for this carrier.',
            '**Write again** makes a new version. Change your brief and preview again until you like the result.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '03-preview.jpg', 1280, 854, 'The Preview AI email window with the carrier picker, the subject, the email text and the Write again button marked') },
          { p: 'If the AI writes a number, a rate or a detail that is not in your brief or the carrier record, the preview shows a warning. A real email like that is never sent by itself. It waits for your approval.' },
        ],
      },
      {
        title: 'Set a fallback for emails that send by themselves',
        body: [
          { ol: [
            'This step uses **AI writes and sends**.',
            'It has its own brief.',
            '**Fallback subject** and **Fallback body** are sent when the AI is not available. You can also pick a saved template under **Fallback template**.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '04-ai-sends.jpg', 1280, 1170, 'An email step set to AI writes and sends, with its brief and the Fallback subject and Fallback body fields marked') },
          { p: 'The fallback is optional. Without one, an email the AI could not write waits in **Needs approval** with your brief as its text, for you to write it yourself.' },
        ],
      },
      {
        title: 'Save the sequence',
        body: [
          { ol: [
            'Click **Save changes** at the bottom of the page.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '05-save.jpg', 1280, 1541, 'The bottom of the sequence editor with the note about how steps run and the Save changes button marked') },
        ],
      },
      {
        title: 'Approve the emails that wait for you',
        body: [
          { p: 'Emails from **AI writes, I approve** steps wait on the **Email** page. You get a notification when emails are waiting.' },
          { ol: [
            'In the left menu, click **Outreach** to open that group, then click **Email**. Click the **Needs approval** tab. The number shows how many emails wait.',
            'Each row is one email for one carrier.',
            '**Review** opens the email.',
            'Tick several rows and click **Approve selected** to approve them together.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '06-needs-approval.jpg', 1280, 352, 'The Needs approval tab of the Email page with one waiting AI email, its Review button and Approve selected marked') },
        ],
      },
      {
        title: 'Review one email',
        body: [
          { ol: [
            'Read the subject and the message. Change anything you like.',
            '**Reject** does not send it. It also stops this sequence for that carrier.',
            '**Approve & send** sends the email.',
          ] },
          { img: img('how-to-write-sequence-emails-with-ai', '07-review.jpg', 1280, 1123, 'The Review email window with the subject and message, the Reject button and the Approve and send button marked') },
          { p: 'More about this screen: [How to approve AI-written emails](/help/how-to-approve-ai-written-emails).' },
        ],
      },
    ],
    goodToKnow: [
      'The AI sees only your brief, the carrier record (company, contact, MC and DOT numbers, location, equipment and fleet size), your name and company, and the earlier emails of that carrier’s run. It is told never to make up rates, loads or numbers.',
      'AI emails use the AI messages of your plan. With your own AI key in **Settings**, on the **AI** tab, they use your key and do not count against your plan. See **Billing** or [the pricing page](/pricing) for what your plan includes.',
      'AI-written emails go out the same way as other sequence emails: inside the sequence’s send window, within your mailbox and plan limits, and under the sequence’s **Max emails per day**.',
      'Sequence emails need a connected mailbox. They do not go out through a Gmail mailbox connected with one-click Google sign-in: connect Gmail with an app password, or use a Microsoft mailbox.',
      'The AI writes shortly before each email is due, so an email can appear a few minutes after its planned time.',
      'Calls and texts in a sequence are never written or placed by the AI. You always start them yourself.',
    ],
    related: ['how-to-use-sequences', 'how-to-approve-ai-written-emails', 'how-to-add-your-own-ai-key', 'how-to-enroll-carriers-in-a-sequence', 'how-to-connect-your-mailbox', 'how-to-use-templates'],
  },
  {
    slug: 'how-to-enroll-carriers-in-a-sequence',
    group: 'sales',
    title: 'How to enroll carriers in a sequence',
    description: 'Every way to add carriers to a sequence in DispatchDesk: from the carrier list, a carrier page, the sequence itself, or new leads as they arrive.',
    published: D,
    updated: '2026-12-27',
    feature: 'sequences',
    appPath: '/app/carriers',
    appLabel: 'Open the carrier list',
    intro: 'Enrolling a carrier starts a sequence for it: the first step is planned, and the calls, emails, texts and tasks follow on their days. You can enroll many carriers at once, one carrier at a time, or new leads the moment they are saved.',
    lead: LEAD,
    steps: [
      {
        title: 'Select carriers in the carrier list',
        body: [
          { p: 'This is the way to enroll many carriers at once. In the left menu, click **Carrier list**.' },
          { ol: [
            'Narrow the list with the search and the filters. Here the stage filter shows only **All Leads**.',
            'Tick the carriers. The box in the header ticks the whole page, and a link then offers to select every carrier that matches.',
            'In the bulk action select, pick **Enroll in sequence**.',
            'Click **Apply**.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '01-carrier-list.jpg', 1280, 910, 'The carrier list filtered to All Leads with three carriers ticked, Enroll in sequence chosen and the Apply button marked') },
        ],
      },
      {
        title: 'Choose the sequence',
        body: [
          { ol: [
            'Pick the **Sequence**. Only active sequences are listed, each with its number of steps.',
            'Click **Enroll**.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '02-choose-sequence.jpg', 1016, 534, 'The Enroll carriers in a sequence window with the Sequence select and the Enroll button marked') },
        ],
      },
      {
        title: 'Check the result',
        body: [
          { ol: [
            'A message says how many carriers were enrolled, and how many were skipped.',
            '**Start dialer** opens the Power dialer with this sequence, so you can work the first steps right away.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '03-enrolled.jpg', 872, 300, 'The confirmation message Enrolled 3 with its Start dialer link, shown after carriers were added to a sequence') },
          { p: 'A carrier is skipped when it is already active in that sequence, or when you may not change it.' },
        ],
      },
      {
        title: 'Enroll one carrier from its page',
        body: [
          { p: 'Open the carrier page.' },
          { ol: [
            'Click **More**.',
            'Click **Enroll in sequence**, then choose the sequence as before.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '04-carrier-page.jpg', 1280, 1658, 'A carrier page with the More menu open and the Enroll in sequence item marked') },
        ],
      },
      {
        title: 'Or use the carrier’s Sequences tab',
        body: [
          { ol: [
            'On the carrier page, click the **Sequences** tab. It lists the sequences this carrier is or was in.',
            'Click **Enroll**.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '05-sequences-tab.jpg', 1280, 1658, 'The Sequences tab of a carrier page, empty for this carrier, with the tab and the Enroll button marked') },
        ],
      },
      {
        title: 'Enroll from the sequence',
        body: [
          { p: 'In the left menu, click **Sequences**. Click the **All sequences** tab, then click the name of the sequence to open it.' },
          { ol: [
            'Click the **Enrollments** tab.',
            'Click **Enroll carriers**. The button shows only while the sequence is active.',
            'Search for a carrier by name and click it. Repeat for each carrier, up to 50.',
            'The carriers you picked. The x removes one.',
            'Click **Enroll**.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '06-from-the-sequence.jpg', 1280, 982, 'The Enroll carriers window on a sequence’s Enrollments tab with the search, two picked carriers and the Enroll button marked') },
        ],
      },
      {
        title: 'Enroll new leads as they arrive',
        body: [
          { p: 'A lead generator can start a sequence for every lead it saves. In the left menu, click **Lead generator** and make or edit a generator.' },
          { ol: [
            'Under **Enroll in sequence**, pick the sequence. New leads from this generator then start the sequence right away.',
          ] },
          { img: img('how-to-enroll-carriers-in-a-sequence', '07-lead-generator.jpg', 1280, 230, 'The lead generator form with the Enroll in sequence select set to a sequence and marked') },
          { p: 'There are three more places that enroll carriers. In **Find carriers** and in **New authority**, tick carriers and choose a sequence in the select next to the save button before you save them. On the **Lead generator** page, a button also offers to enroll the leads a run just saved. In **Automations**, the action **Enroll in sequence** enrolls a carrier when the trigger you chose happens.' },
        ],
      },
    ],
    goodToKnow: [
      'Only an active sequence takes new carriers. Tick **Active** in the sequence settings first.',
      'A carrier in **All Leads** or **Prospecting** moves to the **Sequence** stage when you enroll it. Carriers in later stages keep their stage.',
      'Enrolling a carrier whose run was paused, stopped or completed starts that sequence again from step 1.',
      'The first step is planned inside the sequence’s business hours, in the carrier’s own time zone.',
      'To take a carrier out, open the sequence’s **Enrollments** tab and click **Pause** or **Stop** on its row.',
      'A carrier can be in more than one sequence at the same time.',
    ],
    related: ['how-to-use-sequences', 'how-to-bulk-enroll-carriers', 'how-to-write-sequence-emails-with-ai', 'how-to-use-the-carrier-list', 'how-to-use-the-lead-generator', 'how-to-use-automations'],
  },
  {
    slug: 'how-to-use-follow-ups',
    group: 'sales',
    title: 'How to use Follow-ups',
    description: 'Keep every call-back, email, text, task and meeting in one list in DispatchDesk. Schedule, snooze, reschedule and complete follow-ups, with screenshots.',
    published: D,
    updated: D,
    feature: 'follow-ups',
    appPath: '/app/follow-ups',
    appLabel: 'Open Follow-ups',
    intro: 'A follow-up is a reminder to do one thing for one carrier at a set time: call back, send an email, send a text, do a task or hold a meeting. The Follow-ups page shows what is late, what is due today and what comes next.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Follow-ups',
        body: [
          { p: 'In the left menu, click **Follow-ups**.' },
          { ol: [
            'Four tabs with counts: **Overdue**, **Today**, **Upcoming** and **Done**.',
            '**Layout** switches between **List** and **Week**.',
            'Search by carrier, title or note, and filter by type and priority. In a team, a scope select switches between **Mine** and **Team**.',
            'Each row is one follow-up.',
            '**New follow-up** opens the form. The N key does the same.',
          ] },
          { img: img('how-to-use-follow-ups', '01-page.jpg', 1280, 984, 'The Follow-ups page with the four tabs, the Layout switch, the search and filters, a follow-up row and New follow-up marked') },
        ],
      },
      {
        title: 'Read a row and act on it',
        body: [
          { ol: [
            'Tick the box to select the follow-up for a bulk action.',
            'The type icon, the carrier, a priority badge for **High** and **Urgent**, and a repeat label such as **Every week**.',
            'The title and the note.',
            '**Call** starts a call to the carrier with your calling setup. It starts only when you click.',
            'The envelope opens an email with your templates. The speech bubble opens a text you send yourself.',
            '**Done** completes the follow-up.',
            'The clock snoozes it.',
            'The three dots hold **Edit**, **Reschedule** and **Delete**.',
          ] },
          { img: img('how-to-use-follow-ups', '02-row.jpg', 1280, 170, 'One follow-up row with its checkbox, carrier, title, the Call button, the email and text icons, Done, snooze and more marked') },
          { p: 'On the right of the title you see the due time and the carrier’s local time now. A late follow-up shows its time in red.' },
        ],
      },
      {
        title: 'Schedule a new follow-up',
        body: [
          { p: 'Click **New follow-up**.' },
          { ol: [
            'Search for the **Carrier** and pick it.',
            'Choose the **Type**: **Call**, **Email**, **Text**, **Task** or **Meeting**.',
            'Under **When**, click a preset (**In 1 hour**, **Later today**, **Tomorrow 9:00**, **In 2 days**, **Next week**) or set the date and time yourself. Presets use the carrier’s local time.',
            '**Repeat** makes it come back every day, every weekday, every week, every 2 weeks or every month. **Remind me** sets when you get the reminder, from the due time up to 1 day before.',
            'Set the **Priority**: **Normal**, **High** or **Urgent**.',
            'Add a **Title** and a **Note** so you know later what it was about.',
            'Click **Schedule follow-up**.',
          ] },
          { img: img('how-to-use-follow-ups', '03-new-follow-up.jpg', 1280, 526, 'The New follow-up form with Carrier, Type, When, Repeat and Remind me, Priority, Title and Note, and Schedule follow-up marked') },
          { p: 'When the carrier is in another time zone than you, a switch next to the time lets you type the time in the carrier’s time or in your own.' },
        ],
      },
      {
        title: 'Complete a follow-up',
        body: [
          { p: 'Click **Done** on the row.' },
          { ol: [
            'Optional: pick what happened, for example **Left voicemail**, **Sent info** or **Booked a meeting**.',
            'Optional: add a note about what was agreed.',
            'Click **Mark done**.',
          ] },
          { img: img('how-to-use-follow-ups', '04-complete.jpg', 1016, 910, 'The Complete window of a follow-up with the outcome choices, the Note field and the Mark done button marked') },
          { p: 'A repeating follow-up schedules its next round when you mark it done. Call follow-ups also close by themselves when you log a call for that carrier.' },
        ],
      },
      {
        title: 'Snooze it',
        body: [
          { ol: [
            'Click the clock on the row.',
            'Pick how long: **15 minutes**, **1 hour**, **3 hours**, **Tomorrow 9:00**, **Next Monday 9:00**, or **Pick a date...** for any other time.',
          ] },
          { img: img('how-to-use-follow-ups', '05-snooze.jpg', 1280, 425, 'The snooze menu of a follow-up row, listing 15 minutes, 1 hour, 3 hours, Tomorrow 9:00, Next Monday 9:00 and Pick a date') },
          { p: 'The row then shows how many times the follow-up was snoozed. If it was already late, the snooze counts from now.' },
        ],
      },
      {
        title: 'Edit, reschedule or delete',
        body: [
          { ol: [
            'Click the three dots on the row.',
            '**Edit** opens the full form. **Reschedule** changes only the time. **Delete** removes the follow-up.',
          ] },
          { img: img('how-to-use-follow-ups', '06-more.jpg', 1280, 287, 'The more menu of a follow-up row with its three items: Edit, Reschedule and Delete') },
          { p: 'Deleting a repeating follow-up also stops its future rounds.' },
        ],
      },
      {
        title: 'Pick a new time',
        body: [
          { ol: [
            'Click a preset.',
            'Or set the date and time yourself.',
            'Click **Save**.',
          ] },
          { img: img('how-to-use-follow-ups', '07-reschedule.jpg', 1272, 622, 'The Reschedule window of a follow-up with the time presets, the Date and time field and the Save button marked') },
        ],
      },
      {
        title: 'Change several at once',
        body: [
          { ol: [
            'Tick the follow-ups.',
            'A bar appears with **Mark done**, **Snooze**, **Reschedule**, **Priority** and **Delete**. **Clear selection** unticks everything.',
            'The box above the list selects every follow-up on the page.',
          ] },
          { img: img('how-to-use-follow-ups', '08-bulk.jpg', 1280, 984, 'Two follow-ups ticked on the Follow-ups page, with the bulk action bar and the select all box marked') },
        ],
      },
      {
        title: 'Clear the overdue tab first',
        body: [
          { ol: [
            'Click **Overdue**. It holds every open follow-up whose time has passed.',
            'Late follow-ups show their type icon and due time in red. Do them, snooze them or reschedule them.',
          ] },
          { img: img('how-to-use-follow-ups', '09-overdue.jpg', 1280, 984, 'The Overdue tab of the Follow-ups page with two late follow-ups, their due times shown in red') },
        ],
      },
      {
        title: 'See the week',
        body: [
          { ol: [
            'Under **Layout**, click **Week**.',
            'The arrows move a week back or forward. **This week** jumps back to today.',
          ] },
          { img: img('how-to-use-follow-ups', '10-week.jpg', 1280, 984, 'The Week layout of the Follow-ups page, with follow-ups placed on their days and the week controls marked') },
          { p: 'Click one of your open follow-ups in the week to edit it.' },
        ],
      },
      {
        title: 'Look back at what is done',
        body: [
          { ol: [
            'Click **Done**.',
            'Each completed follow-up shows the outcome you picked. The bin deletes it.',
          ] },
          { img: img('how-to-use-follow-ups', '11-done.jpg', 1280, 984, 'The Done tab of the Follow-ups page with three completed follow-ups and their outcome labels') },
        ],
      },
    ],
    goodToKnow: [
      '**Today** holds open follow-ups from now until the end of your day. **Upcoming** holds everything after that.',
      'Logging a call creates follow-ups for you. Outcomes like **No answer**, **Call back** and **Interested** schedule the next call. See [How to log call outcomes and what each one does](/help/how-to-log-call-outcomes).',
      'Follow-ups that are due today also appear in **Prospecting** and in the Power dialer under **Today’s call queue**.',
      'Reminders arrive as notifications inside DispatchDesk.',
      'In the **Team** scope you can see your teammates’ follow-ups, but you can only change your own.',
      'Shortcuts on this page: N opens a new follow-up, and / jumps to the search.',
      'The list shows 100 follow-ups per page.',
    ],
    related: ['how-to-use-prospecting', 'how-to-log-call-outcomes', 'how-to-use-the-power-dialer', 'how-to-set-up-notifications', 'how-to-use-the-carrier-page', 'how-to-use-sequences'],
  },
];
