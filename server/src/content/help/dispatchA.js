/** Help Center articles (dispatchA). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

const TODAY = {
  slug: 'how-to-use-today',
  group: 'dispatch',
  title: 'How to use the Today board',
  description: 'See every late truck, check call, detention clock, missing POD, overdue invoice and follow-up on one page, and act on each one in a click.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/today',
  appLabel: 'Open Today',
  intro: 'The Today board is one list of what needs you now, built from your loads, trucks, invoices, follow-ups and paperwork. Each row has the buttons you need to deal with it, so you can work from the top down without opening five pages.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Today board',
      body: [
        { ol: [
          'In the left menu, click **Today**. The red number beside it counts the rows that need action now.',
          'The **Check-call reminders** card sets how often the board asks you for a check call on a rolling load.',
          'The tabs split the board by kind of work. Each tab shows its count, and a tab is shown only when it has something in it.',
          'Rows are sorted into three groups: **Needs action now**, **Today** and **Coming up and paperwork**.',
          'The board reloads itself every minute. Click **Refresh** to reload it right away.',
        ] },
        { img: img('how-to-use-today', '01-today-page.jpg', 1280, 982, 'The Today board with the Today menu link, the Check-call reminders card, the tabs, the Needs action now group and the Refresh button marked') },
        { p: 'On a team, people who are allowed to see team work also get a choice at the top right: **My work** or **Whole team**.' },
      ],
    },
    {
      title: 'Set your check-call reminders',
      body: [
        { ol: [
          'Leave the **Check-call reminders** switch on to get a row on the board when a load in transit has had no update for too long. Turn it off to stop these rows.',
          'Pick the gap in the **every** list: 1, 2, 3, 4, 6, 8 or 12 hours. A new account starts at 4 hours.',
        ] },
        { img: img('how-to-use-today', '02-check-call-reminders.jpg', 1280, 489, 'The Check-call reminders card with the switch and the open list of hours marked') },
        { p: 'The setting is saved at once and you see **Reminder setting saved**. It is your own setting: each dispatcher on a team picks their own.' },
      ],
    },
    {
      title: 'Work the Needs action now group',
      body: [
        { p: 'This group holds what cannot wait: appointments that are late, at risk or have no truck, check calls that are due, detention that is running and invoices past their due date.' },
        { ol: [
          'A badge on the row tells you why it is here. Appointments show **On time**, **At risk**, **Late** or **No truck**. Dock rows show **Detention** and follow-ups can show **Overdue**.',
          '**Call** opens your phone app with the carrier, broker or customer number. It shows only when a phone number is saved. Nothing is dialed until you click.',
          '**Log check call** saves what the driver told you. It shows on check-call rows and on appointments of loads in transit.',
          '**Tracking link** makes a link you can send the broker so they can follow the load themselves.',
          '**Map** opens the truck on the Fleet map. When the load has no carrier yet, the button reads **Load** and opens the load.',
        ] },
        { img: img('how-to-use-today', '03-needs-action-now.jpg', 1280, 883, 'The Needs action now group with the At risk badge and the Call, Log check call, Tracking link and Map buttons marked on a delivery row') },
        { note: 'ETAs and on-time risk are planning estimates from the road route, recent driving speed and hours-of-service rules. Use them to decide who to call first, not as a promise to the broker.' },
      ],
    },
    {
      title: 'Log a check call',
      body: [
        { p: 'A **Check call due** row appears when a load in transit has had no update for the hours you set.' },
        { ol: [
          'Call the driver, then click **Log check call** on the row.',
        ] },
        { img: img('how-to-use-today', '04-check-call-row.jpg', 1280, 278, 'A Check call due row on the Today board with the Log check call button marked') },
        { p: 'A window opens for the call notes:' },
        { ol: [
          'Type what the driver told you in **What the driver said**.',
          'In **Where the truck is**, start typing the city and pick it from the list. This is optional. It moves the truck on the map.',
          'Under **Hours left**, you can add the driver’s remaining **Drive (11 h)**, **Shift (14 h)** and **Cycle (70 h)** hours. Write them as 6:30 or 6.5. They are optional and are used for the legal ETA.',
          'Click **Log check call**. The row leaves the board until the next check call is due.',
        ] },
        { img: img('how-to-use-today', '05-check-call-window.jpg', 1216, 1040, 'The Check call window with What the driver said, Where the truck is, the three Hours left fields and the Log check call button marked') },
        { p: 'More on this in [How to log check calls and hours left](/help/how-to-log-check-calls-and-hours-left).' },
      ],
    },
    {
      title: 'Send the broker a tracking link',
      body: [
        { p: 'Click **Tracking link** on any appointment, check-call or detention row of a planned, booked or in-transit load.' },
        { ol: [
          '**Who it is for** is filled in with the broker’s name. Change it if the link is for someone else.',
          '**Link works for** sets how long the link lasts: until 24 hours after delivery, or 1, 3, 7 or 14 days.',
          '**Show the exact GPS position** is off to start with, so the broker sees only the city the truck is near. Turn it on only if the carrier and the driver agree.',
          'Click **Create link**.',
        ] },
        { img: img('how-to-use-today', '06-tracking-link.jpg', 1216, 790, 'The Tracking link for the broker window with Who it is for, Link works for, the exact GPS switch and the Create link button marked') },
        { p: 'The link is shown only once, so send it now:' },
        { ol: [
          'Click **Copy** to copy the link.',
          'Or use **Email from my mailbox**, **Text message**, **Open the page** or **Copy message**. Nothing is sent on its own: the email and the text open as drafts for you to send.',
          'Under **Links for this load** you see each link, whether it was opened, and **Turn off** to stop it early.',
          'Click **New link** to make another one, or **Done** to close the window.',
        ] },
        { img: img('how-to-use-today', '07-tracking-link-created.jpg', 1216, 1072, 'The new tracking link with the Copy button, the four send options, the Turn off button and the New link and Done buttons marked') },
        { p: 'The broker sees the load status, the appointments, the nearest city, the ETA and whether the POD is in. They never see the driver’s name or phone number, your rates or anything else in your account.' },
      ],
    },
    {
      title: 'Watch trucks at the dock',
      body: [
        { ol: [
          'Click the **At the dock** tab to see only trucks that have arrived at a pickup or delivery and have not left. A row shows the free time that is left, or how long detention has been running.',
          'Click **Stop times** to open the load on its stops, where you record arrival and departure times and send the broker a detention notice.',
        ] },
        { img: img('how-to-use-today', '08-at-the-dock.jpg', 1280, 401, 'The At the dock tab with a Detention running at pickup row and its Stop times button marked') },
        { p: 'See [How to track detention and record a TONU](/help/how-to-track-detention-and-tonu) for the full steps.' },
      ],
    },
    {
      title: 'Work the Today group',
      body: [
        { p: 'The **Today** group holds the rest of the day: appointments that are on time, follow-ups that are due and trucks with nothing booked.' },
        { ol: [
          'A follow-up that is past its time shows **Overdue**.',
          '**Open** on a follow-up takes you to the Follow-ups page to finish it or move it.',
          'A row like “needs a load” is a truck on your fleet that is free today and has no active load. Click **Post truck** to post it to brokers.',
          'Appointments that are fine show **On time**. They are here so you can see the whole day in one place.',
        ] },
        { img: img('how-to-use-today', '09-today-group.jpg', 1280, 1000, 'The Today group with an Overdue follow-up, its Open button, the Post truck button on an empty truck and an On time badge marked') },
      ],
    },
    {
      title: 'Clear the paperwork',
      body: [
        { p: '**Coming up and paperwork** holds tomorrow’s appointments and the documents that will hold up your money.' },
        { ol: [
          '**POD missing** rows are loads delivered in the last 14 days with no proof of delivery on file. Click **Add POD** to open the load’s documents and upload it.',
          'A document that expires within 7 days, or that expired in the last 30 days, gets a row. Click **Open** to go to the carrier’s documents.',
          'An active customer with no agreement document on file gets a **No signed agreement on file** row. Click **Open** to upload the signed agreement.',
        ] },
        { img: img('how-to-use-today', '10-coming-up-and-paperwork.jpg', 1280, 741, 'The Coming up and paperwork group with the Add POD button and the Open buttons on an expiring document and a missing agreement marked') },
      ],
    },
    {
      title: 'Chase overdue invoices',
      body: [
        { ol: [
          'Click the **Overdue invoices** tab. It lists invoices you sent that are past their due date and not fully paid, with the open amount.',
          'Click **Open invoice** to see the invoice, send a reminder or record a payment. **Call** rings the broker or customer on the invoice.',
        ] },
        { img: img('how-to-use-today', '11-overdue-invoices.jpg', 1280, 470, 'The Overdue invoices tab with an overdue invoice row and its Open invoice button marked') },
        { p: 'When there is nothing left, the board says **Nothing needs you right now**.' },
      ],
    },
  ],
  goodToKnow: [
    'The board is built from your own records. Appointment rows come from the pickup and delivery times on your planned, booked and in-transit loads. A truck shows as empty only if its carrier is on your fleet and not marked off duty or in maintenance.',
    'Appointments cover today and tomorrow, plus any appointment missed in the last 3 days that is still open.',
    'A dock row appears after an arrival time is recorded for the stop, by you or by the driver.',
    'Your morning digest email takes its load, truck and invoice lines from this same board.',
    '**Call** only opens your phone app. DispatchDesk never places a call on its own.',
    'The board can be up to 30 seconds behind a change you just made. **Refresh** after that shows it.',
  ],
  related: ['how-to-log-check-calls-and-hours-left', 'how-to-share-a-load-tracking-link-with-a-broker', 'how-to-track-detention-and-tonu', 'how-to-use-loads', 'how-to-use-the-fleet-map'],
};

const BROKERS = {
  slug: 'how-to-use-brokers',
  group: 'dispatch',
  title: 'How to use Brokers',
  description: 'Keep every freight broker in one list with FMCSA check results, payment terms, how fast they really pay you, and the loads you booked with them.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/brokers',
  appLabel: 'Open Brokers',
  intro: 'Brokers is your own book of the freight brokers you work with. Each broker has a page with its FMCSA check, contact and payment terms, your notes, the emails you exchanged, how fast it paid your invoices and every load you booked with it.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the broker list',
      body: [
        { ol: [
          'In the left menu, click **Dispatch** to open that group, then click **Brokers**.',
          'Click **Add broker** to save a new broker.',
          '**Post a truck to brokers** opens Post trucks, where you email your broker contacts about an empty truck.',
          'Type in the search box and press Enter to find a broker by name, contact, MC number, email or phone.',
          'Narrow the list with **All states**. Use the sort list beside it to order brokers by name, by **Recently added** or by **Recently updated**.',
        ] },
        { img: img('how-to-use-brokers', '01-brokers-page.jpg', 1280, 860, 'The Brokers page with the Brokers menu link, the Add broker and Post a truck to brokers buttons, the search box and the state and sort lists marked') },
        { p: 'On a team, people who are allowed to see team work also get **My brokers** and **Team** in a list beside the sort. The list shows 25 brokers per page.' },
      ],
    },
    {
      title: 'Read the list',
      body: [
        { ol: [
          'Each row starts with the broker name, its MC number and its city. Click a row to open the broker page.',
          '**FMCSA check** shows the result of the last check: **No flags found**, **Notes only**, **Review before booking**, **Needs attention** or **Not checked**. **Do not use** is your own team flag.',
          '**Terms** shows the payment terms and days to pay you typed in.',
          '**Pays in** is measured from your own invoices: the average days from your invoice to the broker’s payment. It is green up to 30 days, amber from 31 to 45 days, and red above 45 days or when an invoice is past due.',
          '**Loads**, **Revenue**, **Avg RPM** and **Last load** come from the loads you booked with the broker. Canceled loads are left out.',
        ] },
        { img: img('how-to-use-brokers', '02-broker-table.jpg', 1280, 919, 'The broker table with a broker name, the FMCSA check badges, the Terms column, the Pays in column and the load columns marked') },
        { note: 'A badge is a level of attention, never a verdict on the broker. It comes only from public FMCSA data and the contacts you saved.' },
      ],
    },
    {
      title: 'Add a broker',
      body: [
        { p: 'Click **Add broker**. Only the company name is required. Everything else can be added later with **Edit**.' },
        { ol: [
          'Type the **Company name**.',
          'Add the **Contact person** and their **Email**. The email is needed to send emails and to negotiate rates from the broker page.',
          'Add the **Phone** number. It turns on the **Call** button.',
          'Add the **MC number**.',
          'Or add the **USDOT number**. With either number, DispatchDesk can check the broker against FMCSA records.',
          'Pick the **Payment terms** from the list or type your own, and type the **Days to pay**.',
          '**Credit rating** and **Credit limit ($)** are for what your factoring company or credit service tells you.',
          'Use **Notes** for anything your team should know, like contact preferences.',
          'Click **Add broker**. The new broker page opens.',
        ] },
        { img: img('how-to-use-brokers', '03-add-broker.jpg', 1280, 1324, 'The Add broker form with the company name, contact, phone, MC number, USDOT number, payment terms, credit fields, notes and the Add broker button marked') },
        { p: 'If another broker in your list already has the same MC or USDOT number, you get a message with **Open it**. The new broker is still saved, so you decide which one to keep.' },
      ],
    },
    {
      title: 'Open a broker page',
      body: [
        { p: 'Click a broker in the list. The top of the page has the actions and four totals.' },
        { ol: [
          '**Call** opens your phone app with the broker’s number. It shows only when a phone number is saved.',
          '**Email** opens a new email to the broker, sent from your own mailbox. It shows only when an email address is saved.',
          '**Edit** opens the same form you used to add the broker.',
          '**Delete** removes the broker after you confirm.',
          'The cards show **Loads**, **Revenue**, **Average RPM** and **Open invoices** for this broker. Click **Open invoices** to see those invoices.',
        ] },
        { img: img('how-to-use-brokers', '04-broker-page.jpg', 1280, 347, 'The top of a broker page with the Call, Email, Edit and Delete buttons and the four total cards marked') },
      ],
    },
    {
      title: 'Check the broker against FMCSA',
      body: [
        { p: 'The **FMCSA check** card shows what FMCSA has on file for the broker’s MC or USDOT number, with the source and date of each fact.' },
        { ol: [
          'The badge sums up the check.',
          '**Check again** reads the FMCSA records again.',
          'Turn on **Watch for FMCSA changes** to have the broker checked again about daily. You get a notification when something changes.',
          'Type a reason and click **Mark do not use** to put a private flag on the broker for your whole team.',
        ] },
        { img: img('how-to-use-brokers', '05-fmcsa-check.jpg', 784, 1872, 'The FMCSA check card with the result badge, the Check again button, the Watch for FMCSA changes switch and the Mark do not use button marked') },
        { p: 'Every fact and flag is explained in [How to check a broker against FMCSA records](/help/how-to-check-a-broker-with-fmcsa).' },
      ],
    },
    {
      title: 'Keep contact, terms and notes up to date',
      body: [
        { ol: [
          '**Contact & terms** shows the contact, phone, email and address you saved.',
          '**Days to pay (typed)** is what the broker promised. **Days to pay (measured)** is what your paid invoices show.',
          '**Credit rating** and **Credit limit** are the values you typed in.',
          '**Notes** shows your notes. Lists, bold text and links are shown as formatted text.',
        ] },
        { img: img('how-to-use-brokers', '06-contact-terms-notes.jpg', 784, 1310, 'The Contact and terms card with the contact details, the typed and measured days to pay and the credit fields marked, and the Notes card below it') },
        { p: 'To change any of this, click **Edit** at the top of the page, then **Save changes**.' },
      ],
    },
    {
      title: 'See the emails with this broker',
      body: [
        { ol: [
          'The **Emails** card lists the 20 most recent emails to this broker from DispatchDesk, with the date.',
          'The badge shows the state of each email, for example **Sent**, or **Review** for a draft that waits for you.',
        ] },
        { img: img('how-to-use-brokers', '07-emails.jpg', 784, 812, 'The Emails card on a broker page with a sent email and a Review badge marked') },
      ],
    },
    {
      title: 'Read the payment history',
      body: [
        { p: '**Payment history** is built from your own invoices to this broker. It is not industry data or a credit score.' },
        { ol: [
          '**Average days to pay** counts from the invoice date to the payment, with the median and the number of paid invoices under it.',
          '**Paid late** counts the invoices that were paid after their due date.',
          '**Open balance** is what the broker still owes you, with the age of the oldest open invoice.',
          '**Past due** is the part of the open balance that is past its due date.',
          'Below are the latest invoices. An invoice paid after its due date shows **Late**, and an open one past its due date shows **Past due**.',
        ] },
        { img: img('how-to-use-brokers', '08-payment-history.jpg', 912, 1832, 'The Payment history card with Average days to pay, Paid late, Open balance, Past due and a Late badge on an invoice marked') },
      ],
    },
    {
      title: 'Negotiate a rate',
      body: [
        { ol: [
          'Click **Negotiate with AI** to start a rate negotiation by email with this broker. The button works only when the broker has an email address.',
          'Each negotiation shows its lane, the numbers and its state, like **Needs your review** or **Agreed**. Click one to open it.',
        ] },
        { img: img('how-to-use-brokers', '09-rate-negotiations.jpg', 912, 514, 'The Rate negotiations card with the Negotiate with AI button and a negotiation that needs review marked') },
        { p: 'The AI drafts the emails. You approve the final rate and the booking. See [How to negotiate a rate with AI](/help/how-to-negotiate-a-rate-with-ai).' },
      ],
    },
    {
      title: 'Work with the load history',
      body: [
        { p: '**Load history** lists the 100 most recent loads with this broker. Click a load to open it on the Loads page.' },
        { ol: [
          '**Invoices** opens the Invoices page filtered to this broker.',
          '**Add load** opens a new load with this broker already filled in.',
          'Change a load’s status right in the row.',
          'The pencil opens the load form to edit the load.',
        ] },
        { img: img('how-to-use-brokers', '10-load-history.jpg', 1280, 729, 'The Load history card with the Invoices and Add load buttons, the status list of a load and the edit pencil marked') },
      ],
    },
    {
      title: 'Delete a broker',
      body: [
        { p: 'Click **Delete** at the top of the broker page. A window asks you to confirm.' },
        { ol: [
          'Click **Delete** to remove the broker. Its loads are kept, without a broker on them.',
          'Click **Cancel** to keep the broker.',
        ] },
        { img: img('how-to-use-brokers', '11-delete-broker.jpg', 1016, 496, 'The Delete broker window with the Delete and Cancel buttons marked') },
      ],
    },
  ],
  goodToKnow: [
    'A broker with an MC or USDOT number is checked against FMCSA once on its own, the first time you open its page.',
    'A broker without an MC or USDOT number shows **Not checked**. Add a number with **Edit** to check it.',
    '**Pays in** and **Payment history** need at least one paid invoice to this broker. Until then the list shows **No paid invoices yet**.',
    'Your brokers are private to your workspace. Other DispatchDesk customers never see your brokers, notes or flags.',
    'When you import a rate confirmation, DispatchDesk matches the broker by MC number, or offers to add it for you.',
    '**Call** only opens your phone app. DispatchDesk never places a call on its own.',
  ],
  related: ['how-to-check-a-broker-with-fmcsa', 'how-to-negotiate-a-rate-with-ai', 'how-to-use-loads', 'how-to-import-a-rate-confirmation', 'how-to-post-trucks', 'how-to-use-invoices'],
};

const BROKER_FMCSA = {
  slug: 'how-to-check-a-broker-with-fmcsa',
  group: 'dispatch',
  title: 'How to check a broker against FMCSA records',
  description: 'Check a broker’s USDOT status, broker authority, bond and contact details against public FMCSA records before you book, and watch for changes.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/brokers',
  appLabel: 'Open Brokers',
  intro: 'Before you book with a broker, check that the company is registered, that its broker authority is active and that the phone number on the rate confirmation is one FMCSA knows. DispatchDesk reads the public FMCSA records for you and shows each fact with its source and date.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the FMCSA check on a broker page',
      body: [
        { p: 'Go to **Brokers** and click a broker. The **FMCSA check** card is at the top left. A broker with an MC or USDOT number is checked once on its own the first time you open its page.' },
        { ol: [
          'The badge sums up the check: **No flags found**, **Notes only**, **Review before booking** or **Needs attention**.',
          'The facts come from FMCSA: **Legal name**, **USDOT / MC**, **USDOT status**, **Registered as a broker**, **Broker authority**, **Bond (BMC-84/85) on file**, **Registered since**, and the phone, email and address FMCSA has on file. Under each fact you see where it came from and the date.',
          '**Call back on** opens your phone app with the number FMCSA has on file. Use it to confirm a load with the broker on a number you can trust.',
          'The last line shows when the broker was checked.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '01-fmcsa-check-card.jpg', 784, 1514, 'The FMCSA check card on a broker page with the result badge, the list of FMCSA facts, the Call back button and the checked date marked') },
      ],
    },
    {
      title: 'Check again before you book',
      body: [
        { p: 'FMCSA records change. If the last check is a few days old, run it again.' },
        { ol: [
          'Click **Check again**.',
          'When the records are read, you see **FMCSA check updated** and the facts and dates on the card are refreshed.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '02-check-again.jpg', 1280, 800, 'A broker page with the Check again button and the FMCSA check updated message marked') },
      ],
    },
    {
      title: 'Read the flags',
      body: [
        { p: 'When something in the records needs a second look, a flag appears above the facts.' },
        { ol: [
          'The badge shows the highest level among the flags.',
          'Each flag says in plain words what was found, with its source and date. In this example the USDOT number was registered less than 180 days ago.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '03-flags.jpg', 784, 856, 'The FMCSA check card of a broker with the Review before booking badge and a flag about a newly registered USDOT number marked') },
        { ul: [
          '**Needs attention** (red): the USDOT registration is inactive, the broker authority is not active, a revocation is pending, a required bond is not on file, or FMCSA lists the company as not allowed to operate or out of service.',
          '**Review before booking** (amber): no FMCSA record matches the number, the company is not registered as a broker, the USDOT number is less than 180 days old, the FMCSA address is a P.O. box, the broker authority is pending, or the FMCSA phone, email or address changed since your last check.',
          '**Notes only** (blue): the USDOT number is less than a year old.',
        ] },
        { note: 'A flag is a level of attention, never a verdict. It tells you what to ask the broker about. The decision to book is yours.' },
      ],
    },
    {
      title: 'Watch a broker for changes',
      body: [
        { ol: [
          'Turn on **Watch for FMCSA changes (checked about daily)**. DispatchDesk then checks the broker again about once a day and sends you a notification when its authority, bond, out-of-service status or contact details change.',
          'To warn your team about a broker, type a short reason under **Private team flag**.',
          'Click **Mark do not use**.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '04-watch-and-team-flag.jpg', 720, 428, 'The bottom of the FMCSA check card with the Watch for FMCSA changes switch, the Private team flag reason and the Mark do not use button marked') },
      ],
    },
    {
      title: 'Use the team do not use flag',
      body: [
        { p: 'A flagged broker shows **Do not use** in the broker list and a red box on its page.' },
        { ol: [
          'The box shows the reason, who set the flag and the date. Only people in your workspace see it.',
          'Click **Remove flag** to take it off.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '05-do-not-use.jpg', 720, 450, 'The red box that says Your team marked this broker do not use, with the reason and the Remove flag button marked') },
        { p: 'The flag is a warning for your team. It does not stop anyone from booking a load with the broker.' },
      ],
    },
    {
      title: 'Add a number to a broker that is not checked',
      body: [
        { ol: [
          'A broker without an MC or USDOT number shows **Not checked**.',
          'Click **Edit** at the top of the page and add the **MC number** or the **USDOT number**. The check then runs when the page opens.',
        ] },
        { img: img('how-to-check-a-broker-with-fmcsa', '06-not-checked.jpg', 784, 668, 'The FMCSA check card of a broker without a number, with the Not checked badge and the hint to add an MC or USDOT number marked') },
      ],
    },
  ],
  goodToKnow: [
    'The check uses only public FMCSA data and the contacts you saved. It is not a credit check and does not tell you how fast a broker pays.',
    'If no FMCSA record is found for the number, check the number with the broker. This alone does not mean the broker has no authority.',
    'When you import a rate confirmation, the same check runs on the broker’s MC number and compares the phone and email on the rate confirmation with the FMCSA and saved contacts.',
    'When FMCSA is busy, the card can show the licensing record only for a while. It is checked again a few minutes later.',
    'You can run up to 30 broker checks per minute.',
    '**Call back on** only opens your phone app. DispatchDesk never places a call on its own.',
  ],
  related: ['how-to-use-brokers', 'how-to-import-a-rate-confirmation', 'how-to-negotiate-a-rate-with-ai', 'how-to-use-loads', 'how-to-use-carrier-check'],
};

const NEGOTIATE = {
  slug: 'how-to-negotiate-a-rate-with-ai',
  group: 'dispatch',
  title: 'How to negotiate a rate with AI',
  description: 'Let AI draft your counter offers to a broker by email, inside a target and a walk-away rate you set. You approve the emails, the rate and the booking.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'When a broker’s offer is too low, DispatchDesk can work the email back-and-forth with you. You set a target and a walk-away rate. The AI drafts each counter offer, reads the broker’s reply and proposes the next step. It never accepts a rate or books a load on its own.',
  lead: LEAD,
  steps: [
    {
      title: 'Before you start',
      body: [
        { ul: [
          'Connect a mailbox under **Email**, **Mailboxes**. The emails go out from your own address. See [How to connect your mailbox](/help/how-to-connect-your-mailbox).',
          'Save the broker’s email address on the broker page.',
          'The AI writing uses your own AI key if you saved one under **Settings**, **AI**. Without your own key it uses the AI messages included in your plan. **Billing** shows how many you have used this month.',
          'If AI is not available or your plan’s limit is reached, DispatchDesk drafts a standard email instead and tells you. You can carry on by hand.',
        ] },
      ],
    },
    {
      title: 'Start from a planned load',
      body: [
        { p: 'Open **Loads** and click the load. You can start a negotiation while the load is still planned and has no open negotiation.' },
        { ol: [
          'The load must be in the **Planned** status.',
          'On the **Overview** tab, click **Negotiate with AI** in the **Rate negotiation** box.',
          'When the load has a carrier with rate rules, **Load check** already shows the carrier’s walk-away rate for this load.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '01-start-from-a-load.jpg', 1280, 906, 'A planned load with the Planned status, the Negotiate with AI button and the walk-away rate in Load check marked') },
        { p: 'You can also start without a load: open the broker page and click **Negotiate with AI** on the **Rate negotiations** card. There you type the lane yourself: pickup and delivery city and state, loaded and deadhead miles, pickup date, equipment and a reference.' },
      ],
    },
    {
      title: 'Set the offer and your limits',
      body: [
        { ol: [
          'Check the **Carrier**. Its rate rules set the walk-away rate.',
          'Type the **Broker’s offer**: the rate they posted or quoted.',
          '**Target** is what the first counter asks for. Leave it blank to use the suggested amount shown under the field.',
          '**Walk-away rate** is your floor. Leave it blank to use the amount from the carrier’s rules, or type your own.',
          'Under **Emails**, choose **Ask me before every email** or **Send counters automatically within my limits**.',
          '**Rounds** is the number of counters to try, from 1 to 6.',
          'Click **Draft the first email**. Nothing is sent yet.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '02-start-form.jpg', 1280, 974, 'The Negotiate with AI form with the carrier, the broker’s offer, the target, the walk-away rate, the email choice, the rounds and the Draft the first email button marked') },
        { note: 'In automatic mode, only AI-written counters between your walk-away rate and your target go out on their own. The first email, any acceptance, walking away and answers to the broker’s questions always wait for you. Automatic counters are never sent from a Gmail mailbox connected with one-click sign-in: there they wait for your approval.' },
      ],
    },
    {
      title: 'Approve the email that waits for you',
      body: [
        { p: 'The **Rate negotiation** window opens after the first draft. You can open it again from the load or from the broker page at any time.' },
        { ol: [
          'The badge shows the state: **Draft**, **Waiting for the broker**, **Needs your review**, **Agreed**, **Walked away** or **Canceled**.',
          'The numbers show the **Broker’s offer**, **Our last counter**, your **Target** and **Walk-away**, and the **Round**.',
          'You can switch between asking you first and automatic counters at any time.',
          'The box with **Waiting for you** holds the next email. The **AI** badge means the AI wrote it. Read the subject, the text and the amount.',
          'Click **Approve and send** to send it from your mailbox.',
          'Click **Edit** to change the counter, the subject or the message and then **Send edited email**. Click **Reject** to throw the draft away.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '03-email-waiting-for-you.jpg', 1280, 1088, 'The Rate negotiation window with the state badge, the numbers, the email choice, a counter that waits for approval and the Approve and send, Edit and Reject buttons marked') },
        { p: 'Emails that wait for you are also listed in the Email center under **Needs approval**.' },
      ],
    },
    {
      title: 'Read the broker’s reply and answer',
      body: [
        { ol: [
          'The thread shows every step: the emails you sent, the broker’s replies and what the AI drafted.',
          'When the broker answers, copy the text of their email into **Paste the broker’s reply**.',
          'Click **Read reply**. The AI reads it and proposes the next step. Or click **Enter it by hand** and choose what they said and their rate yourself.',
          'To counter with your own number, type it under **Draft a counter** and click **Draft**. A counter must stay between your walk-away rate and your target.',
          'At the bottom are **Accept & book**, **Limits**, **Walk away** and **Cancel negotiation**.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '04-reply-and-actions.jpg', 1280, 1251, 'The negotiation thread, the Paste the broker’s reply box with the Read reply and Enter it by hand buttons, the Draft a counter field and the action buttons marked') },
        { p: 'With a mailbox that detects replies, DispatchDesk notices the broker’s answer and sends you a notification. If the broker does not answer within 48 hours, the negotiation moves to **Needs your review**.' },
      ],
    },
    {
      title: 'Accept and book',
      body: [
        { p: 'When the broker’s number works for you, click **Accept & book**.' },
        { ol: [
          'Check the **Agreed rate**. It cannot be below your walk-away rate.',
          'Leave **Email the broker a short confirmation** ticked to send a short confirmation from your mailbox.',
          'Click **Accept and book**. The load is booked at the agreed rate. When you started from the broker page, a booked load is created with the lane, broker and carrier.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '05-accept-and-book.jpg', 992, 628, 'The Accept and book window with the Agreed rate, the confirmation email checkbox and the Accept and book button marked') },
        { p: 'To stop instead, click **Walk away**. You can send the broker a short, polite email with it. **Cancel negotiation** ends it without sending anything.' },
      ],
    },
    {
      title: 'Change your limits',
      body: [
        { p: 'Click **Limits** in the negotiation when the market moves or the carrier changes their mind.' },
        { ol: [
          'Change the **Target**.',
          'Change the **Walk-away rate**. It cannot be above the target.',
          'Change the number of **Rounds**, from 1 to 10.',
          'Click **Save**. A waiting counter that is now outside your limits is discarded.',
        ] },
        { img: img('how-to-negotiate-a-rate-with-ai', '06-limits.jpg', 992, 884, 'The Your limits window with the Target, the Walk-away rate, the Rounds and the Save button marked') },
      ],
    },
  ],
  goodToKnow: [
    'The AI never accepts a rate and never books a load. Those two steps are always yours.',
    'Every email goes out from your own mailbox, so the broker’s replies come back to your inbox.',
    'The suggested target is the highest of your walk-away rate, the broker’s offer plus 10%, and your own average on this lane.',
    'The walk-away rate comes from the carrier’s rate rules, such as its minimum rate per mile. Set them on the customer page.',
    'Lane history comes only from loads in your own workspace. It is not a market rate.',
    'Team members need access to dispatch work and to email to use negotiations. The AI drafting also needs access to AI features.',
  ],
  related: ['how-to-use-brokers', 'how-to-use-loads', 'how-to-set-carrier-rates-and-rules', 'how-to-connect-your-mailbox', 'how-to-add-your-own-ai-key', 'how-to-approve-ai-written-emails'],
};

const LOADS = {
  slug: 'how-to-use-loads',
  group: 'dispatch',
  title: 'How to use Loads',
  description: 'Record every load you book, follow it from planned to paid in a list, board or calendar, and see rate per mile, paperwork and lane history at a glance.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'Loads is where you record the freight you book for your carriers. Each load holds the lane, the broker and carrier, the rate and miles, the appointment times and the paperwork. From there DispatchDesk works out rate per mile, checks the load against the carrier’s rules, tracks detention and creates invoices.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Loads page',
      body: [
        { ol: [
          'In the left menu, click **Dispatch** to open that group, then click **Loads**.',
          'Click **New load** to record a load.',
          '**Rate calculator** opens the calculator to check a load before you book it. **Import rate con** fills a new load from a rate confirmation.',
          'The page has three tabs: **Loads**, **Dedicated lanes** and **Lane history**.',
          'On the Loads tab, switch between **List**, **Board** and **Calendar**.',
          'The four cards add up the loads that match your filters: **Loads (filtered)**, **Total rate**, **Loaded miles** and **Average RPM**.',
        ] },
        { img: img('how-to-use-loads', '01-loads-page.jpg', 1280, 800, 'The Loads page with the Loads menu link, the New load, Rate calculator and Import rate con buttons, the tabs, the view switch and the total cards marked') },
      ],
    },
    {
      title: 'Find loads with the filters',
      body: [
        { ol: [
          'Search by reference number, city or commodity.',
          'Pick a status. **Active** shows planned, booked and in-transit loads together.',
          'The paperwork list finds loads with **Missing rate con** or **Missing POD**.',
          'Narrow by origin state and destination state.',
          'Set a first and last pickup date.',
          'Sort by **Newest pickup**, **Recently added**, **Highest rate** or **Highest RPM**.',
        ] },
        { img: img('how-to-use-loads', '02-filters.jpg', 1280, 421, 'The load filters with the search box, the open status list, the paperwork list, the origin and destination lists, the pickup dates and the sort list marked') },
        { p: 'On a team, people who are allowed to see team work also get **My loads** and **Team** in a list beside the sort. The list shows 25 loads per page.' },
      ],
    },
    {
      title: 'Read a load in the list',
      body: [
        { ol: [
          'The first column shows the lane, the reference number, the equipment and the commodity. Click a row to open the load. A warning sign beside the lane means the load has a warning from the carrier’s rules.',
          '**Rate**, **Miles** and **RPM** show the total rate, the loaded miles with deadhead (DH) under them, and the rate per loaded mile.',
          '**Paperwork** shows three chips: **RC** for the rate confirmation, **BOL** and **POD**. A green chip means the document is on file.',
          '**Status** is a list you can change right in the row.',
          'The icons at the end are **Text carrier**, **Documents**, **Edit load** and **Delete load**.',
        ] },
        { img: img('how-to-use-loads', '03-load-list.jpg', 1280, 366, 'A load row with the lane, the rate, miles and RPM, the paperwork chips, the status list and the four action icons marked') },
        { ul: [
          '**Text carrier** opens a window where you write a text for the carrier. You send it from your own messaging app and it is logged on the carrier. DispatchDesk does not send texts itself.',
          '**Delete load** asks you to confirm. The documents of the load are removed with it.',
        ] },
      ],
    },
    {
      title: 'Move a load through its statuses',
      body: [
        { ol: [
          'Click the status of a load.',
          'Pick the new status: **Planned**, **Booked**, **In Transit**, **Delivered**, **Invoiced**, **Paid** or **Canceled**.',
        ] },
        { img: img('how-to-use-loads', '04-change-status.jpg', 1280, 396, 'The status list of a load, open, with the seven statuses from Planned to Canceled marked') },
        { ul: [
          'A move forward is saved at once. A move backward, reopening a finished load or canceling a finished load asks **Change status?** first.',
          '**In Transit** marks the carrier’s truck as loaded. **Delivered** makes the truck available at the destination and fills in the delivery date if it was empty.',
          'When you move a load on without its paperwork, you get a reminder with **Upload rate con** or **Upload POD**. It never blocks the change.',
        ] },
      ],
    },
    {
      title: 'Use the board',
      body: [
        { ol: [
          'Click **Board** to see your loads in one column per status.',
          'Turn on **Show canceled** to add the column of canceled loads.',
          'Each column shows its status and the number of loads. A column shows up to 50 loads.',
          'Drag a card to another column, or click the three dots on a card and pick a status under **Move to**.',
        ] },
        { img: img('how-to-use-loads', '05-board.jpg', 1280, 754, 'The load board with the Board button, the Show canceled switch, the Booked column header and the Move to menu of a card marked') },
        { p: 'Click a card to open the load. The same rules apply as in the list: a move backward asks you to confirm with **Move load**.' },
      ],
    },
    {
      title: 'Use the calendar',
      body: [
        { ol: [
          'Click **Calendar**. Use the arrows to move a month or a week, and **Today** to come back.',
          'Switch between **Month** and **Week**.',
          'Each day shows its pickups (PU) and deliveries (DEL), in the facility’s local time. Click a day to select it.',
          'The list under the calendar shows every stop of the selected day. Click a stop to open the load.',
          'The colors match the load status. The key is at the bottom.',
        ] },
        { img: img('how-to-use-loads', '06-calendar.jpg', 1280, 1181, 'The load calendar with the arrows and Today button, the Month and Week switch, the selected day, the list of stops for that day and the status color key marked') },
      ],
    },
    {
      title: 'Add a load: who, where and when',
      body: [
        { p: 'Click **New load**. The form has the load on the left and live checks on the right.' },
        { ol: [
          '**Import rate con** fills the form from a rate confirmation. **From template** fills it from a saved template.',
          'Type the **Reference #** from the rate confirmation, leave the **Status** on **Planned** or change it, and pick the **Broker**.',
          'Under **Assigned carrier**, search for the carrier that hauls the load. This is usually one of your customers.',
          'Fill in the lane: **Origin city**, **Origin state**, **Destination city** and **Destination state**. These four are required.',
          'Set the **Pickup date** and **Delivery date**.',
          'Under **Pickup facility**, add the facility name, the address and the appointment window. Times are in the facility’s local time, and the label shows the time zone once the state is set.',
          'Do the same under **Delivery facility**.',
        ] },
        { img: img('how-to-use-loads', '07-new-load-basics.jpg', 1280, 1016, 'The top of the New load form with the Import rate con and From template buttons, the reference, status and broker, the assigned carrier, the lane, the dates and the pickup and delivery facilities marked') },
        { note: 'Appointment times drive the Today board, the calendar, the ETA checks and detention. A load without them still works, but you lose those reminders.' },
      ],
    },
    {
      title: 'Add a load: rate, miles and costs',
      body: [
        { ol: [
          '**Total rate ($)** and **Loaded miles** are required. On a new load, DispatchDesk fills in the loaded miles from the road route when it can. A note under the field tells you when the number is only a straight-line estimate.',
          '**Deadhead miles** are the empty miles to the pickup. On a new load they are filled in from the truck’s last known position when there is one.',
          'Pick the **Equipment**.',
          'Add the **Commodity** and the **Weight (lbs)**.',
          '**Detention hours** and **Detention rate ($/hr)** add detention pay to the load.',
          '**Free time before detention (hours)** is the free time from the rate confirmation. When it is blank, 2 hours are used.',
          '**Fuel price ($/gal)** is filled in with a current average diesel price on a new load. Change it to what the truck really pays.',
          '**Truck MPG** and **Other costs ($)**, such as tolls or a lumper, complete the cost side.',
          '**Dispatch fee (%)** is filled in from the customer’s fee when the carrier is your customer.',
          'Use **Notes** for anything the driver or your team must know.',
        ] },
        { img: img('how-to-use-loads', '08-new-load-money.jpg', 1280, 1296, 'The lower part of the New load form with the rate and loaded miles, deadhead miles, equipment, commodity and weight, detention fields, free time, fuel price, MPG and other costs, dispatch fee and notes marked') },
      ],
    },
    {
      title: 'Check the load before you save',
      body: [
        { p: 'The right side of the form updates while you type.' },
        { ol: [
          '**Load check** compares the load with the carrier’s saved rules, such as a minimum rate per mile, and shows the walk-away rate. It also shows **Your lane history (90 days)** from your own loads. Warnings never block booking.',
          '**Legal ETA** tells you whether the driver can legally make the delivery appointment under the hours-of-service rules. Click **Hours left** to enter the driver’s remaining hours.',
          '**Load economics** shows rate per mile, all-in rate per mile with deadhead, fuel cost, the dispatch fee, the carrier’s net and profit per mile.',
        ] },
        { img: img('how-to-use-loads', '09-load-check-eta-economics.jpg', 620, 1967, 'The right side of the New load form with the Load check, Legal ETA and Load economics cards marked') },
        { p: 'The buttons at the bottom of the form finish the job:' },
        { ol: [
          '**Save as template** keeps this lane as a template for next time.',
          '**Cancel** closes the form without saving.',
          '**Save load** saves the load and opens it.',
        ] },
        { img: img('how-to-use-loads', '10-save-the-load.jpg', 1280, 99, 'The bottom of the New load form with the Save as template, Cancel and Save load buttons marked') },
      ],
    },
    {
      title: 'Open a load',
      body: [
        { p: 'Click a load in the list, on the board or in the calendar.' },
        { ol: [
          'The load has five tabs: **Overview**, **Stops & detention**, **Documents**, **Invoices** and **Timeline**.',
          'Change the **Status** here too.',
          '**Edit load** opens the form. **Text carrier** prepares a text for the carrier.',
          '**Consolidate** puts this load on one trip with the carrier’s other open loads.',
          '**Load check** shows the same check as the form: the carrier’s rules, the walk-away rate and your lane history.',
        ] },
        { img: img('how-to-use-loads', '11-load-detail.jpg', 1280, 817, 'A load opened on the Overview tab with the five tabs, the status list, the Edit load and Text carrier buttons, the Consolidate button and the Load check card marked') },
        { ul: [
          'A planned load also shows **Rate negotiation** with **Negotiate with AI**.',
          'A booked or in-transit load shows **Reload ideas near delivery** from your own load history.',
          'On the **Invoices** tab, **Invoice the broker** and **Bill the dispatch fee** appear once the load is delivered, or after a TONU.',
        ] },
      ],
    },
    {
      title: 'Read the timeline',
      body: [
        { ol: [
          'Click **Timeline** to see everything that happened on the load, newest first.',
          'Each entry has a time and a short text, such as a check call or a status change.',
          'A badge shows who it came from: **Driver**, **Dispatcher**, **System** or **Broker link**.',
        ] },
        { img: img('how-to-use-loads', '12-timeline.jpg', 1280, 534, 'The Timeline tab of a load with a check call entry and a Driver badge marked') },
      ],
    },
    {
      title: 'Compare lanes in Lane history',
      body: [
        { ol: [
          'Click the **Lane history** tab.',
          'Each row is a lane between two states, with the number of **Loads**, the **Avg RPM**, the **Range**, the **Loaded miles** and the **Last load**.',
          'The numbers come only from loads recorded in your workspace in the last 12 months. They are not market rates.',
        ] },
        { img: img('how-to-use-loads', '13-lane-history.jpg', 1280, 1123, 'The Lane history tab with the tab, a lane row and the note that the numbers come only from your own loads marked') },
      ],
    },
  ],
  goodToKnow: [
    'Warnings from carrier rules never stop you from saving or booking a load. They are there so you decide with the numbers in front of you.',
    'Rate per mile is the total rate divided by loaded miles. The all-in rate per mile also counts the deadhead miles.',
    'Fuel price, loaded miles, deadhead miles and the dispatch fee are filled in only on a new load, and only when the field is empty. You can always type your own value.',
    'The paperwork chips turn green when a rate confirmation, BOL or POD is uploaded to the load.',
    'Canceled loads are left out of the board unless you turn on **Show canceled**, and out of broker totals.',
    'The **Dedicated lanes** tab creates planned loads for freight that repeats every week.',
  ],
  related: ['how-to-import-a-rate-confirmation', 'how-to-track-detention-and-tonu', 'how-to-set-up-dedicated-lanes-and-load-templates', 'how-to-manage-load-documents', 'how-to-use-today', 'how-to-use-invoices', 'how-to-check-a-load-against-carrier-rules'],
};

const RATE_CON = {
  slug: 'how-to-import-a-rate-confirmation',
  group: 'dispatch',
  title: 'How to import a rate confirmation',
  description: 'Fill a new load from a rate confirmation PDF, photo or pasted text. DispatchDesk reads the lane, stops, rate and broker, and you check it before saving.',
  published: '2026-12-23',
  updated: '2026-12-27',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'Typing a rate confirmation into a load form takes time and invites mistakes. Give DispatchDesk the PDF, a photo of it or the text, and it fills in the lane, the stops, the rate, the miles and the broker for you. You check the fields and save.',
  lead: LEAD,
  steps: [
    {
      title: 'Start the import on the Loads page',
      body: [
        { ol: [
          'Open **Loads** and click **Import rate con**. A new load form opens with the import box at the top.',
          'You can also click **New load** first. The form has its own **Import rate con** button.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '01-import-rate-con-button.jpg', 1280, 322, 'The top of the Loads page with the Import rate con and New load buttons marked') },
      ],
    },
    {
      title: 'Choose the file',
      body: [
        { ol: [
          'Drop the rate confirmation on the **Import a rate con** box.',
          'Or click **Choose file** and pick it. PDF files, photos (JPG, PNG, WebP) and text files work.',
          '**Paste text** is for when you only have the text, for example from an email.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '02-import-box.jpg', 1280, 342, 'The Import a rate con box in the New load form with the drop area, the Choose file button and the Paste text button marked') },
        { p: 'The file is read on your own device. A scanned PDF or a photo is read with text recognition, also on your device. The first time, the text reader is downloaded once. Only the text is sent to DispatchDesk to fill the form, and nothing is saved until you save the load.' },
      ],
    },
    {
      title: 'Check what was filled in',
      body: [
        { ol: [
          'A line under the box tells you how many of the 7 key fields were found: origin city, destination city, total rate, loaded miles, pickup date, equipment and weight.',
          'Tick **Attach … to this load as its rate confirmation** to save the file with the load when you save. It is off until you tick it.',
          '**Broker check** looks up the MC number from the rate confirmation in FMCSA records. It also compares the phone and email on the rate confirmation with the FMCSA record and with the contacts you saved for the broker.',
          'The **Reference #** is filled in, and the **Broker** is picked when its MC number matches a broker in your list.',
          'The lane is filled in.',
          'The pickup facility, its address and the appointment window are filled in, in the facility’s local time.',
          'The same for the delivery facility.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '03-filled-form.jpg', 1280, 1417, 'The New load form filled from a rate confirmation with the result line, the attach checkbox, the Broker check, the reference and broker, the lane and both facilities marked') },
        { p: 'When the broker is not in your list yet, the form shows the broker from the rate confirmation with **Add this broker**. One click saves it to Brokers and picks it for the load.' },
        { note: 'Always call the broker back on the number FMCSA has on file when the Broker check shows a flag about the phone or email on the rate confirmation. A copied rate confirmation with a changed phone number is a common way loads are stolen.' },
      ],
    },
    {
      title: 'Check the rate, the terms and the notes',
      body: [
        { ol: [
          '**Total rate ($)** and **Loaded miles** come from the rate confirmation.',
          '**Equipment**, **Commodity** and **Weight (lbs)** too.',
          '**Detention rate ($/hr)** is filled in when the rate confirmation states it.',
          '**Free time before detention (hours)** is the free time the rate confirmation gives.',
          '**Notes** gets a block that starts with “From the rate con:”. It holds the PO, pickup and appointment numbers, the trailer length, and the detention, TONU, lumper and payment terms.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '04-rate-and-notes.jpg', 1280, 1281, 'The lower part of the filled form with the rate and miles, the equipment and weight, the detention rate, the free time and the notes from the rate confirmation marked') },
        { p: 'Pick the **Assigned carrier**, fix anything that was read wrong, and click **Save load**.' },
      ],
    },
    {
      title: 'Paste the text instead',
      body: [
        { ol: [
          'Click **Paste text**.',
          'Paste the rate confirmation, a load board row or the broker’s email into the box.',
          'Click **Fill in from text**.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '05-paste-text.jpg', 1280, 450, 'The Import a rate con box with the Paste text button, the pasted load text and the Fill in from text button marked') },
        { p: 'Pasted text fills the form the same way. There is no file to attach, so upload the rate confirmation later on the load’s **Documents** tab.' },
      ],
    },
    {
      title: 'Import on the Rate calculator',
      body: [
        { p: 'To check the numbers before you commit, open **Rate calculator** from the Loads page, or from the **Dispatch** group in the left menu. Its first card, **Rate con or load details**, has the same import box with the paste box already open.' },
        { ol: [
          'Click **Choose file**, drop the file, or paste the text.',
          'The result line shows how many key fields were found.',
          '**Recognized:** lists the fields that were read. The broker and the **Broker check** are shown under it.',
          'Look at the rate per mile and the breakdown, then click **Save as load** to turn it into a load.',
        ] },
        { img: img('how-to-import-a-rate-confirmation', '06-rate-calculator.jpg', 1280, 984, 'The Rate calculator with the Choose file button, the result line, the Recognized fields and the Save as load button marked') },
        { p: 'The calculator does not carry the file over to the load. Upload the rate confirmation on the load’s **Documents** tab after you save.' },
      ],
    },
  ],
  goodToKnow: [
    'The import reads the text with fixed rules, not with AI. It needs no AI key and does not use your plan’s AI messages.',
    'Check every field before you save. Unusual layouts and poor scans can be read wrong or not at all.',
    'Limits: a PDF up to 15 MB, of which the first 8 pages are read (6 pages for a scan), a photo up to 20 MB, and pasted text up to 20,000 characters.',
    'If FMCSA cannot be reached, the Broker check shows **FMCSA unavailable**. You can still save the load and check the broker later from its page.',
    'Importing never changes fields in a way you cannot undo: nothing is saved until you click **Save load**.',
    'An attached rate confirmation turns the **RC** chip green in the load list.',
  ],
  related: ['how-to-use-loads', 'how-to-check-a-broker-with-fmcsa', 'how-to-manage-load-documents', 'how-to-use-the-rate-calculator', 'how-to-track-detention-and-tonu'],
};

const DETENTION = {
  slug: 'how-to-track-detention-and-tonu',
  group: 'dispatch',
  title: 'How to track detention and record a TONU',
  description: 'Record arrival and departure times at each stop, see the detention clock, send the broker a detention notice, and record a TONU when a load is canceled.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'Detention is only paid when you can show the times. DispatchDesk keeps the arrival and departure time of each stop on the load, counts the free time, and shows how much detention has built up. When a broker cancels after the truck was sent, you record the TONU (truck ordered, not used) on the same tab and bill it.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the stops of a load',
      body: [
        { p: 'Open **Loads**, click the load and open the **Stops & detention** tab. The **Stop times** button on the Today board brings you to the same place.' },
        { ol: [
          'The tab shows one card for the **Pickup** and one for the **Delivery**.',
          'The badge shows where the stop stands: **Not arrived**, **In free time**, **On detention** or **Departed**.',
          'When the truck leaves, click **Departed now**. That stops the clock.',
          'When the truck gets to a stop, click **Arrived now**. That starts it.',
          'Click **Enter a time** when it happened earlier and you are recording it afterwards.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '01-stops-and-detention.jpg', 1280, 547, 'The Stops and detention tab with the pickup card on detention, the Departed now button, the Arrived now button on the delivery card and the Enter a time button marked') },
        { p: 'Each card shows the **Appointment**, when the truck **Arrived**, when the **Free time ends** and when it **Departed**. Times are in the facility’s local time. While detention is running, the card shows the time and the amount so far.' },
        { note: 'The clock starts at the later of the arrival and the start of the appointment. A truck that arrives early does not start detention early.' },
      ],
    },
    {
      title: 'Enter a time by hand',
      body: [
        { ol: [
          'After **Enter a time**, choose **Arrived** or **Departed**.',
          'Set the date and time under **Time (your time)**. This one is in your own time zone.',
          'Click **Save time**. You see **Time recorded**.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '02-enter-a-time.jpg', 1118, 624, 'The delivery card with the Arrived and Departed choice, the Time field and the Save time button marked') },
        { p: 'A time must be within the last 60 days. A time you entered shows a trash icon to remove it. Times that came from the driver’s own check-in cannot be removed here.' },
      ],
    },
    {
      title: 'See the detention and tell the broker',
      body: [
        { ol: [
          'The **Detention** card shows the free time per stop, the hourly rate and what is recorded so far.',
          'Click **Detention notice for pickup** (or delivery) to draft an email to the broker.',
          'Click **Put … h on the load** to copy the recorded hours into the load’s **Detention hours**, so detention pay is counted in the load’s numbers.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '03-detention-card.jpg', 1280, 270, 'The Detention card with the recorded detention, the Detention notice for pickup button and the button that puts the hours on the load marked') },
        { p: 'The free time and the rate come from the load: **Free time before detention (hours)** and **Detention rate ($/hr)** in the load form. When the free time is blank, 2 hours are used.' },
      ],
    },
    {
      title: 'Send the detention notice',
      body: [
        { p: 'The notice opens as a normal email with the facts already written: the load, the facility, the arrival time, the appointment, when free time ended and the rate.' },
        { ol: [
          'The broker’s email address is filled in.',
          'The subject names the load. Read the message and change what you want.',
          'Click **Send now**. The email goes out from your own mailbox.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '04-detention-notice.jpg', 1280, 1152, 'The Compose email window with a drafted detention notice, with the broker address, the subject and the Send now button marked') },
        { p: 'Nothing is sent until you click. The notice button needs a broker on the load, and sending needs a connected mailbox.' },
      ],
    },
    {
      title: 'Record a TONU',
      body: [
        { p: 'When the broker cancels after your truck was dispatched, open the load’s **Stops & detention** tab and go to **Truck ordered, not used (TONU)**.' },
        { ol: [
          'Type the **TONU amount ($)** from the rate confirmation or from what the broker agreed.',
          'Write an **Evidence note**: who canceled, when the truck was dispatched or on site, and what the broker agreed.',
          'Click **Record TONU**.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '05-record-tonu.jpg', 1280, 309, 'The Truck ordered, not used card with the TONU amount, the evidence note and the Record TONU button marked') },
        { p: 'A window asks you to confirm, because this cancels the load:' },
        { ol: [
          'Click **Record TONU** to confirm.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '06-confirm-tonu.jpg', 1016, 496, 'The Record TONU confirmation window with the Record TONU button marked') },
      ],
    },
    {
      title: 'Bill the TONU',
      body: [
        { ol: [
          'The card now shows the recorded amount and that the load is canceled.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '07-tonu-recorded.jpg', 1280, 349, 'The TONU card after recording, with the line that shows the recorded amount and the canceled load marked') },
        { p: 'A canceled load normally cannot be invoiced. A load with a TONU can:' },
        { ol: [
          'The load is **Canceled**.',
          'Open the **Invoices** tab.',
          'Click **Invoice the broker** to create the invoice for the TONU.',
        ] },
        { img: img('how-to-track-detention-and-tonu', '08-bill-the-tonu.jpg', 1280, 333, 'A canceled load with the Canceled badge, the Invoices tab and the Invoice the broker button marked') },
      ],
    },
  ],
  goodToKnow: [
    'Detention at the pickup runs until the truck departs or is marked loaded. At the delivery it runs until the truck departs.',
    'Drivers who share their location through your link can check in at a stop themselves. Those times show as a driver check-in.',
    'A truck at a dock shows on the Today board under **At the dock**, with the free time left or the detention running.',
    'Upload emails, photos and signed in and out times under **Documents** on the load. They are your proof when the broker questions the bill.',
    'Recording a TONU cancels the load. Do it only when the load will not move.',
    'DispatchDesk records times and amounts. Whether detention or a TONU is paid depends on the rate confirmation and the broker.',
  ],
  related: ['how-to-use-loads', 'how-to-use-today', 'how-to-manage-load-documents', 'how-to-use-invoices', 'how-to-import-a-rate-confirmation'],
};

const LANES = {
  slug: 'how-to-set-up-dedicated-lanes-and-load-templates',
  group: 'dispatch',
  title: 'How to set up dedicated lanes and load templates',
  description: 'Save a load you haul often as a template, or set up a dedicated lane that creates planned loads on the days you pick, every week, on its own.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'Some freight comes back every week: the same shipper, the same lane, the same rate. A load template fills the new load form for you in one click. A dedicated lane goes one step further and creates the planned loads ahead of time on the weekdays you choose.',
  lead: LEAD,
  steps: [
    {
      title: 'Save a load as a template',
      body: [
        { p: 'Open the load form, either for a new load you just filled in or with **Edit load** on a load you already have.' },
        { ol: [
          'Click **Save as template** at the bottom left of the form. The load needs a lane, a rate and loaded miles first.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '01-save-as-template-button.jpg', 1280, 232, 'The bottom of the load form with the Save as template button marked') },
        { ol: [
          'Give the template a name you will recognize, like the shipper and the lane.',
          'Click **Save template**.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '02-name-the-template.jpg', 992, 670, 'The Save as template window with the Template name field and the Save template button marked') },
        { p: 'The template keeps the lane, the facilities, the appointment times, the rate, the equipment, the carrier and the broker. Dates, the reference number and the status stay with each load.' },
      ],
    },
    {
      title: 'Start a new load from a template',
      body: [
        { ol: [
          'Click **New load**, then **From template** at the top of the form.',
          'Pick the **Template**. The line under it shows its lane, rate and carrier.',
          'Set the **Pickup date**. The appointment times from the template are placed on this day, in each facility’s time zone.',
          'Click **Use template**.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '03-from-template.jpg', 1210, 1294, 'The New load from template window with the From template button, the Template list, the Pickup date and the Use template button marked') },
        { p: 'The form is filled in. Check it before you save:' },
        { ol: [
          'The lane comes from the template.',
          'The pickup date is the day you picked. The delivery date follows from the template.',
          'The broker is set.',
          'The carrier is set.',
          'The rate and the loaded miles are set. Add the **Reference #** for this load and click **Save load**.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '04-filled-from-template.jpg', 1280, 1171, 'A new load form filled from a template with the lane, the dates, the broker, the carrier and the rate and miles marked') },
      ],
    },
    {
      title: 'Create a dedicated lane',
      body: [
        { p: 'Open **Loads**, click the **Dedicated lanes** tab and click **New dedicated lane**.' },
        { ol: [
          'Give the lane a **Name**.',
          'Fill in the origin and destination city and state.',
          'Add the **Pickup facility** and the **Delivery facility**.',
          'Type the **Rate ($)** and the **Loaded miles**, and pick the **Equipment**. Rate and loaded miles are required.',
          'Add the **Commodity** and the **Weight (lbs)**.',
          'Pick the **Broker**.',
          'Pick the **Carrier** that hauls this lane. Leave it empty to assign each load yourself.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '05-new-dedicated-lane.jpg', 1280, 913, 'The New dedicated lane window with the name, the lane, the facilities, the rate, miles and equipment, the commodity and weight, the broker and the carrier marked') },
      ],
    },
    {
      title: 'Set the weekly schedule',
      body: [
        { ol: [
          'Under **Pickup days**, click the weekdays the freight picks up. They are days in the pickup facility’s time zone. With no days picked, it stays a plain template.',
          'Set the **Pickup time** and, if there is a window, **Pickup until**. These are in the facility’s local time.',
          'Set the **Delivery time** and **Delivery until**.',
          '**Transit days** is how many days after the pickup the load delivers.',
          '**Create loads ahead (days)** is how far ahead the planned loads are made, from 1 to 30 days.',
          'Leave the switch on **Active**. Turn it off to pause the lane.',
          'Click **Add lane**.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '06-weekly-schedule.jpg', 1280, 980, 'The Weekly schedule section with the pickup days, the pickup and delivery times, the transit days, the days ahead, the Active switch and the Add lane button marked') },
        { note: 'Changes to a lane apply to loads created from now on. Loads that were already created stay as they are, so edit or delete those on the Loads tab.' },
      ],
    },
    {
      title: 'Manage your lanes and templates',
      body: [
        { ol: [
          'The **Dedicated lanes** tab lists every template and lane.',
          '**New dedicated lane** adds another one.',
          '**Schedule** shows the days and time, and how far ahead loads are made. **Next pickup** shows the next one. A template without days shows **Template only**.',
          'The **Active** switch pauses a lane and turns it back on.',
          'The pencil opens the lane to edit it. The trash icon deletes it after you confirm. Loads it already created are kept.',
          'When you add a lane, the planned loads for the days ahead are created right away, and a message tells you how many.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '07-dedicated-lanes-list.jpg', 1280, 747, 'The Dedicated lanes tab with the tab, the New dedicated lane button, the schedule and next pickup of a lane, the Active switch, the edit and delete icons and the message that planned loads were created marked') },
      ],
    },
    {
      title: 'Work the planned loads',
      body: [
        { p: 'The loads a lane creates are normal loads on the **Loads** tab.' },
        { ol: [
          'Each one has its pickup date from the schedule.',
          'Each one starts as **Planned**. When the broker confirms, add the reference number and the rate confirmation and move it to **Booked**.',
        ] },
        { img: img('how-to-set-up-dedicated-lanes-and-load-templates', '08-planned-loads.jpg', 1280, 589, 'The load list filtered to a dedicated lane, with the pickup date and the Planned status of a created load marked') },
      ],
    },
  ],
  goodToKnow: [
    'New planned loads are created about every hour for the days ahead, so the list stays filled without you.',
    'A lane never creates two loads for the same pickup day, also when you edit it or turn it off and on again.',
    'Pausing a lane stops new loads. It does not remove the ones already created.',
    'Templates and lanes belong to the person who made them. Teammates do not see yours in **From template**.',
    'Planned loads show on the calendar and on the Today board like any other load, so a week of dedicated freight is visible at a glance.',
  ],
  related: ['how-to-use-loads', 'how-to-import-a-rate-confirmation', 'how-to-use-today', 'how-to-track-detention-and-tonu', 'how-to-manage-load-documents'],
};

const LOAD_DOCS = {
  slug: 'how-to-manage-load-documents',
  group: 'dispatch',
  title: 'How to manage load documents',
  description: 'Upload the rate confirmation, BOL and POD to a load, confirm each file’s type, and see at a glance which loads still miss paperwork before you invoice.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'A load is not finished until its paperwork is in: the rate confirmation when you book, the bill of lading at pickup and the proof of delivery at the end. Keep the files on the load itself, so you can find them when you invoice and when a broker asks.',
  lead: LEAD,
  steps: [
    {
      title: 'See which loads miss paperwork',
      body: [
        { ol: [
          'In the load list, the **Paperwork** column shows three chips: **RC** (rate confirmation), **BOL** and **POD**. A grey chip means that document is missing.',
          'Click the paperclip, **Documents**, to open the documents of a load without leaving the list.',
          'A green chip means the document is on file.',
        ] },
        { img: img('how-to-manage-load-documents', '01-paperwork-in-the-list.jpg', 1280, 444, 'The load list with the grey paperwork chips of a load, its Documents button and the green chips of a load with all three documents marked') },
        { p: 'To list only the loads that need work, use the paperwork filter above the list: **Missing rate con** or **Missing POD**.' },
      ],
    },
    {
      title: 'Open the Documents tab',
      body: [
        { ol: [
          'Click a load and open its **Documents** tab. The number beside it counts the files.',
          'Click **Choose files** and pick one or more files.',
          'Or drop the files on this box. PDF, images, Word, Excel and CSV files work, up to 15 MB each and up to 10 files at a time.',
        ] },
        { img: img('how-to-manage-load-documents', '02-documents-tab.jpg', 1280, 701, 'The Documents tab of a load with the tab, the Choose files button and the drop hint marked') },
      ],
    },
    {
      title: 'Confirm the type of each file',
      body: [
        { p: 'Nothing is uploaded yet. Each file gets a row so you can check what it is.' },
        { ol: [
          'DispatchDesk guesses the **Type** from the file name: **Rate confirmation**, **BOL** or **POD**.',
          'A file with an unclear name starts as **Other**. Pick the right type: the list also has **Lumper receipt**, **Scale ticket** and **Fuel receipt**.',
          '**Expires (optional)** is for a document that runs out. Most load documents do not need it.',
          'The X takes a file off the list.',
          'Click **Upload … files**.',
          '**Clear** empties the list without uploading.',
        ] },
        { img: img('how-to-manage-load-documents', '03-confirm-types.jpg', 1280, 1141, 'Four chosen files with their Type lists, the Expires field, the remove button, the Upload 4 files button and the Clear button marked') },
        { note: 'The type matters. Only a file typed Rate confirmation, BOL or POD turns its chip green and clears the missing paperwork reminders.' },
      ],
    },
    {
      title: 'Work with the uploaded documents',
      body: [
        { ol: [
          'Each document shows its name, its type, its size, the date and who uploaded it. Click the name to download it.',
          '**Download** saves the file to your device.',
          '**Edit type or expiry** changes the type or the expiry date.',
          '**Replace file** swaps the file for a newer one, for example a signed copy.',
          '**Delete** removes the document after you confirm.',
        ] },
        { img: img('how-to-manage-load-documents', '04-document-list.jpg', 1280, 673, 'The document list of a load with one document and its Download, Edit type or expiry, Replace file and Delete buttons marked') },
      ],
    },
    {
      title: 'Fix a wrong type',
      body: [
        { p: 'Click the pencil, **Edit type or expiry**, on a document.' },
        { ol: [
          'Pick the right **Type**.',
          'Set or clear the **Expires** date. Leave it blank if the document does not expire.',
          'Click **Save**.',
        ] },
        { img: img('how-to-manage-load-documents', '05-edit-document.jpg', 1000, 702, 'The Edit document window with the Type list, the Expires date and the Save button marked') },
      ],
    },
    {
      title: 'Check the paperwork is complete',
      body: [
        { ol: [
          'Back in the load list, all three chips of the load are green.',
        ] },
        { img: img('how-to-manage-load-documents', '06-paperwork-complete.jpg', 1280, 349, 'The load list with the three green paperwork chips of the load marked') },
        { p: 'The load is ready to invoice once it is delivered. See [How to use Invoices](/help/how-to-use-invoices).' },
      ],
    },
  ],
  goodToKnow: [
    'When you move a load to **Delivered** without a POD, DispatchDesk reminds you with **Upload POD**. The Today board also lists delivered loads that miss a POD.',
    'When you import a rate confirmation, tick the attach box in the form and the file is saved to the load for you.',
    'Rate confirmation, BOL and POD files are shared on the carrier’s statement portal when the load is delivered.',
    'A document that came from the driver or the carrier shows a **From driver** or **From carrier** badge.',
    'Uploaded files count toward your plan’s storage.',
    'Deleting a load also removes its documents.',
  ],
  related: ['how-to-use-loads', 'how-to-import-a-rate-confirmation', 'how-to-use-invoices', 'how-to-track-detention-and-tonu', 'how-to-use-today', 'how-to-manage-carrier-documents'],
};

export const ARTICLES = [TODAY, BROKERS, BROKER_FMCSA, NEGOTIATE, LOADS, RATE_CON, DETENTION, LANES, LOAD_DOCS];
