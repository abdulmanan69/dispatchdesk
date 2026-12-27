/** Help Center articles (dispatchC). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

const INVOICES = {
  slug: 'how-to-use-invoices',
  group: 'dispatch',
  title: 'How to use Invoices',
  description: 'Create freight and dispatch-fee invoices from delivered loads in DispatchDesk, email them, record payments and follow what is past due. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'invoices',
  appPath: '/app/invoices',
  appLabel: 'Open Invoices',
  intro: 'Invoices turns a delivered load into an invoice in a few clicks. You can bill the broker for the freight on behalf of your carrier, and bill the carrier for your dispatch fee. The page also shows what is still owed and what is past due.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Invoices',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Invoices**.' },
        { ol: [
          '**New invoice** starts an invoice from a delivered load.',
          '**Export CSV for QuickBooks** downloads your invoices as a file in the QuickBooks Online invoice import layout, one row per line item.',
          'Four tiles sum up your money: **Open receivables** (sent and not fully paid), **Past due**, **Collected, last 30 days** and **Drafts**. Click **Past due** or **Drafts** to jump to that tab.',
          '**Aging (days since issued)** splits your open invoices into 0-30 days, 31-60 days, 61-90 days and Over 90 days. The card shows when you have at least one open invoice.',
        ] },
        { img: img('how-to-use-invoices', '01-invoices-page.jpg', 1280, 640, 'The Invoices page with the New invoice and Export CSV for QuickBooks buttons, the four tiles and the Aging card marked') },
      ],
    },
    {
      title: 'Find an invoice with the tabs and filters',
      body: [
        { ol: [
          'The tabs sort invoices by status: **All**, **Open** (sent or partly paid), **Past due**, **Drafts**, **Paid** and **Void**. The number next to a tab is how many invoices it holds.',
          'Search by the bill-to name or the invoice number. Press Enter to search.',
          'The kind list shows **Freight and fees**, **Freight (to brokers)** only, or **Dispatch fees (to carriers)** only. The tiles and the CSV export follow this choice.',
          'Each row shows the invoice number, who it is billed to, the load, the issue and due dates, the amount and the balance. Click a row to open the invoice.',
          'The **Status** column shows **Draft**, **Sent**, **Partly paid**, **Paid** or **Void**.',
        ] },
        { img: img('how-to-use-invoices', '02-tabs-and-list.jpg', 1280, 1063, 'The invoice list with the status tabs, the search box, the kind filter, one invoice row and its status marked') },
        { p: 'The **Past due** tab lists open invoices whose due date has passed, oldest due date first.' },
        { ol: [
          'Click **Past due**.',
          'The due date turns red.',
          'The status shows how many days the invoice is overdue.',
        ] },
        { img: img('how-to-use-invoices', '03-past-due.jpg', 1280, 475, 'The Past due tab with a red due date and a days overdue badge marked') },
        { note: 'If you are on a team, a **Mine** or **Team** list also shows next to the kind filter. **Team** shows your teammates’ invoices when you are allowed to see team data.' },
      ],
    },
    {
      title: 'Create an invoice from a delivered load',
      body: [
        { p: 'Click **New invoice**. The window lists your loads that are delivered, invoiced or paid, and canceled loads with a TONU, newest first.' },
        { ol: [
          'Type a reference number or a city under **Find a delivered load** to narrow the list.',
          'Choose the kind under **Invoice**: **Freight, to the broker** or **Dispatch fee, to the carrier**.',
          'Click **Create draft** next to the load. DispatchDesk makes a draft with the lines filled in from the load and opens it.',
          'A load that already has an invoice of this kind shows **Open #** with the invoice number instead.',
        ] },
        { img: img('how-to-use-invoices', '04-new-invoice.jpg', 1280, 992, 'The New invoice window with the load search, the Invoice kind list, a Create draft button and an Open button marked') },
        { ul: [
          'A freight invoice needs a broker on the load. It gets a line haul line, plus a detention line when the load has detention hours and a detention rate.',
          'A dispatch-fee invoice needs a carrier on the load and a dispatch fee % on the load or on the customer.',
          'A canceled load with a TONU gets a TONU line only.',
        ] },
      ],
    },
    {
      title: 'Check the line items',
      body: [
        { p: 'A draft opens ready to edit. You can change the lines only while the invoice is a draft.' },
        { ol: [
          'The top line shows the status, the due date and a link to the load.',
          'Each line has a **Type**, a **Description**, a **Qty** and a **Rate ($)**. The types are Line haul, Detention, Lumper reimbursement, Layover, TONU, Dispatch fee and Other.',
          'Add a line with **Lumper reimbursement**, **Detention**, **Layover** or **Line**.',
          'The bin icon removes a line. An invoice keeps at least one line.',
          '**Total** and **Balance due** add up as you type.',
        ] },
        { img: img('how-to-use-invoices', '05-draft-line-items.jpg', 1280, 452, 'A draft invoice with the status line, a line item, the add line buttons, the remove icon and the totals marked') },
      ],
    },
    {
      title: 'Set who pays, the due date and reminders',
      body: [
        { ol: [
          '**Bill to** and **Bill-to email** come from the broker (freight) or the carrier (dispatch fee). Change them if the invoice goes to another address.',
          '**Due date** and **Terms**. On a draft, the due date counts from the day you send the invoice, unless you pick a date yourself. Freight invoices use the broker’s days to pay or its “Net” terms, and 30 days when the broker has neither. Dispatch-fee invoices use 7 days.',
          '**Remit to** (freight invoices only) tells the broker where to send the money: the carrier, or its factoring company when there is a notice of assignment.',
          '**Notes on the invoice** are printed on it.',
          'Turn on **Email reminders to the bill-to address when it is 0, 7, 15 and 30 days past due** to remind the payer by email from your own mailbox. With the switch off, you still get reminders inside DispatchDesk. Click **Save** to apply.',
        ] },
        { img: img('how-to-use-invoices', '06-draft-details.jpg', 1280, 598, 'The invoice details with Bill to, Due date and Terms, Remit to, Notes on the invoice and the email reminders switch marked') },
      ],
    },
    {
      title: 'Save, print or send the draft',
      body: [
        { p: 'The buttons at the bottom of the invoice change with its status. A draft shows these:' },
        { ol: [
          '**Delete draft** removes the draft after you confirm. Only drafts can be deleted.',
          '**Print** opens a printable page in a new tab. **Download PDF** saves the invoice as a PDF file.',
          '**Save** keeps your changes.',
          '**Mark sent** marks the invoice as sent without emailing it. Use it when you sent the invoice another way.',
          '**Send to factoring** shows on freight invoices when the carrier has a factoring company. See [How to send an invoice to a factoring company](/help/how-to-send-an-invoice-to-factoring).',
          '**Email invoice** saves the draft and opens the email window.',
        ] },
        { img: img('how-to-use-invoices', '07-draft-buttons.jpg', 1280, 130, 'The buttons of a draft invoice: Delete draft, Print and Download PDF, Save, Mark sent, Send to factoring and Email invoice') },
        { note: 'If **Print** does nothing, allow pop-ups for DispatchDesk in your browser and click it again.' },
      ],
    },
    {
      title: 'Email the invoice',
      body: [
        { p: 'Click **Email invoice**. The email goes out from your own connected mailbox.' },
        { ol: [
          '**To** is filled with the bill-to email. You can change it.',
          '**Use a template** fills the subject and message from one of your templates.',
          'Leave **Subject** and **Message** blank to send the standard email: the subject is the invoice number and load reference, and the message is the invoice itself with its lines, total, balance, due date and remit-to. Your signature is added.',
          'Under **Attach from the load**, tick the documents to send along. The POD and BOL are ticked for you. You can attach up to 5 files and 10 MB.',
          'Click **Send**.',
        ] },
        { img: img('how-to-use-invoices', '08-email-invoice.jpg', 1280, 1081, 'The Email invoice window with the To field, Use a template, the Subject and Message fields, the load documents and the Send button marked') },
        { p: 'When you send a draft, it gets today as its issue date, its due date is set and its status becomes **Sent**. For a freight invoice, the load moves from Delivered to Invoiced.' },
      ],
    },
    {
      title: 'Work with a sent invoice',
      body: [
        { p: 'Open a sent invoice from the list. The lines are locked. You can still change the bill-to details, the due date, the terms, the remit-to, the notes and the reminder switch.' },
        { ol: [
          'The top line shows the status, the issue date and the due date.',
          '**Void** cancels an invoice that has no payments. It stays on record as void, and the load can be invoiced again.',
          '**Record payment** records money you received.',
          '**Email again** sends the invoice once more.',
        ] },
        { img: img('how-to-use-invoices', '09-sent-invoice.jpg', 1280, 976, 'A sent invoice with the status line and the Void, Record payment and Email again buttons marked') },
      ],
    },
    {
      title: 'Record a payment',
      body: [
        { p: 'Click **Record payment** on a sent or partly paid invoice.' },
        { ol: [
          'The window shows the open balance.',
          '**Amount received ($)** starts at the full balance. Type a smaller amount for a part payment. It cannot be more than the open balance.',
          '**Date received** starts at today.',
          '**Method** offers ACH, Check, Zelle, Comcheck, Wire, Factoring advance and Quick pay, or type your own. **Reference** holds the check number, ACH trace or Comcheck code.',
          'Click **Record payment**.',
        ] },
        { img: img('how-to-use-invoices', '10-record-payment.jpg', 960, 1012, 'The Record payment window with the open balance, the amount, the date, the method and reference, and the Record payment button marked') },
        { p: 'A part payment changes the status to **Partly paid**. When the balance reaches zero, the invoice becomes **Paid**, and for a freight invoice the load moves to Paid.' },
        { ol: [
          'The status shows **Partly paid**.',
          '**Paid** and **Balance due** show under the total.',
          '**Payments** lists every payment with its date, method, reference and who recorded it.',
        ] },
        { img: img('how-to-use-invoices', '11-partly-paid.jpg', 1280, 1107, 'A partly paid invoice with the status, the Paid and Balance due lines and the Payments list marked') },
      ],
    },
  ],
  goodToKnow: [
    'A freight invoice is issued in your carrier’s name and bills the broker. A dispatch-fee invoice is issued in your name (or your team’s name) and bills the carrier.',
    'Each load can have one freight invoice and one dispatch-fee invoice. Void invoices do not count, so you can invoice a load again after you void its invoice.',
    'You get a notification inside DispatchDesk when an invoice becomes past due, and again at 7, 15 and 30 days. Reminder emails to the payer go out only for invoices where you turned the switch on, and not for invoices you sent to a factoring company.',
    'The CSV export holds sent, partly paid and paid invoices. Drafts and void invoices are left out.',
    'A voided invoice cannot be brought back. An invoice with a payment on it cannot be voided.',
    'Invoice emails go out from your own mailbox and count toward your plan’s daily email limit. See **Billing** in the app.',
    'On a team, Invoices is part of the **Dispatch** tools. If you do not see it in the menu, ask your team manager to turn it on for you.',
  ],
  related: ['how-to-send-an-invoice-to-factoring', 'how-to-add-your-logo-to-invoices', 'how-to-use-loads', 'how-to-use-reports', 'how-to-connect-your-mailbox'],
};

const FACTORING = {
  slug: 'how-to-send-an-invoice-to-factoring',
  group: 'dispatch',
  title: 'How to send an invoice to a factoring company',
  description: 'Email a freight invoice with its rate confirmation, BOL and POD to your carrier’s factoring company from DispatchDesk, then record the advance and the fee.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'invoices',
  appPath: '/app/invoices',
  appLabel: 'Open Invoices',
  intro: 'When a carrier factors its freight bills, the factoring company needs the invoice and the load paperwork. DispatchDesk puts the packet together and emails it from your own mailbox. Afterwards you can record the advance, the fee and the reserve on the same invoice.',
  lead: LEAD,
  steps: [
    {
      title: 'Open a freight invoice of a carrier that factors',
      body: [
        { p: 'First set the carrier’s factoring company on its customer profile. See [How to set up factoring for a carrier](/help/how-to-set-up-factoring-for-a-carrier). Then open **Invoices** and open a freight invoice for that carrier.' },
        { ol: [
          'The top line says which company the carrier factors with.',
          'On a new draft, **Remit to** is filled with the factoring company’s remit-to address, when one is saved for it. If the box shows something else, click the **Use … remit-to** link under it.',
          'Click **Send to factoring**. The button shows on draft, sent and partly paid freight invoices. A draft is saved first.',
        ] },
        { img: img('how-to-send-an-invoice-to-factoring', '01-factored-invoice.jpg', 1280, 1107, 'A draft freight invoice with the factoring note, the Remit to box and the Send to factoring button marked') },
      ],
    },
    {
      title: 'Check the packet',
      body: [
        { ol: [
          'The first line shows where the packet goes: the factoring company, its submission email and the carrier’s client number.',
          '**Attachments** lists the files. The invoice PDF is always included and is made when you send. The newest rate confirmation, BOL and POD of the load are ticked for you. Tick or untick the other load documents as needed. A packet holds up to 5 files, and the load documents can add up to 10 MB.',
          '**Subject** and **Message** are filled in with the carrier, the client number, the invoice number, the amount, the broker and the load. Change them if your factoring company wants a different wording. Your signature is added when it is sent.',
          'Click **Send packet**.',
        ] },
        { img: img('how-to-send-an-invoice-to-factoring', '02-send-to-factoring.jpg', 1280, 1107, 'The Send to factoring window with the recipient line, the attachments, the Subject and Message fields and the Send packet button marked') },
        { p: 'If paperwork is missing on the load, the window tells you (1). Most factoring companies reject a packet without the rate confirmation and the signed POD. Upload the file on the load, then open this window again.' },
        { img: img('how-to-send-an-invoice-to-factoring', '03-missing-paperwork.jpg', 1280, 1168, 'The Send to factoring window warning that the load has no rate confirmation, BOL or POD') },
        { note: 'If the factoring company has no submission email, the window says so and **Send packet** stays off. Click **Open the customer profile** and add the email there.' },
      ],
    },
    {
      title: 'See what happens after you send',
      body: [
        { p: 'The packet goes out from your own mailbox to the factoring company. A draft invoice becomes **Sent** and its load moves to Invoiced. An invoice you already sent to the broker keeps its status.' },
        { ol: [
          'The invoice shows **Submitted to** with the company and the date.',
          'A **Factoring** box appears with four numbers: **Advanced**, **Factoring fee**, **Reserve released** and **Reserve still due**.',
          '**Payments** lists each amount you record.',
          'Click **Record payment** when the factoring company pays.',
        ] },
        { img: img('how-to-send-an-invoice-to-factoring', '04-submitted.jpg', 1280, 1255, 'A submitted invoice with the Submitted to badge, the Factoring box, the Payments list and the Record payment button marked') },
      ],
    },
    {
      title: 'Record the advance, the fee and the reserve',
      body: [
        { p: 'For a carrier that factors, the **Record payment** window has a **Type** field.' },
        { ol: [
          'Choose the **Type**: **Payment** (money from the broker), **Advance from factoring** (what the factoring company paid up front), **Reserve release** (the rest it paid later) or **Factoring fee** (what it kept).',
          'Type the amount.',
          'Or click **Use carrier terms** to fill in the amount from the advance % and fee % saved on the carrier’s customer profile.',
          'Click the button at the bottom. It reads **Record fee** for a fee and **Record payment** for the other types.',
        ] },
        { img: img('how-to-send-an-invoice-to-factoring', '05-factoring-payment.jpg', 960, 1274, 'The Record payment window with the Type field set to Factoring fee, the fee amount, the Use carrier terms link and the Record fee button marked') },
        { p: 'Every type counts toward the invoice. When the advance, the fee and the reserve together cover the total, the invoice becomes **Paid** and the load moves to Paid.' },
      ],
    },
  ],
  goodToKnow: [
    'Only freight invoices go to a factoring company. Dispatch-fee invoices do not show the button.',
    'You can send the same packet again later. The window shows when it was last sent. A second send within one minute is refused, so a double click never sends it twice.',
    'Past-due reminder emails to the broker stop for an invoice you sent to a factoring company. You still get the reminder inside DispatchDesk.',
    'The factoring fee settles that part of the invoice, but it is not money received.',
    'The packet email counts toward your plan’s daily email limit. See **Billing** in the app.',
  ],
  related: ['how-to-use-invoices', 'how-to-set-up-factoring-for-a-carrier', 'how-to-manage-load-documents', 'how-to-connect-your-mailbox'],
};

const LOGO = {
  slug: 'how-to-add-your-logo-to-invoices',
  group: 'dispatch',
  title: 'How to add your logo to invoices',
  description: 'Upload your company logo in DispatchDesk Settings so it prints at the top of your dispatch-fee invoices and the weekly statements you send to carriers.',
  published: '2026-12-23',
  updated: '2026-12-27',
  feature: 'invoices',
  appPath: '/app/settings?tab=profile',
  appLabel: 'Open Settings',
  intro: 'Upload your logo once and DispatchDesk prints it at the top of your dispatch-fee invoices and your weekly statements. The setting is in Settings, on the Profile tab.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Invoice branding',
      body: [
        { p: 'In the left menu, click **Account** to open that group, then click **Settings**. Stay on the **Profile** tab and scroll down to the **Invoice branding** card.' },
        { ol: [
          'Drop your logo file on the box, or click it to choose a file.',
          'Or click **Upload logo**.',
          'Use a PNG or JPEG file, up to 500 KB and 2000 x 2000 pixels. SVG files are not supported. A wide logo on a white or transparent background prints best.',
        ] },
        { img: img('how-to-add-your-logo-to-invoices', '01-invoice-branding.jpg', 1280, 547, 'The Invoice branding card with the drop box, the Upload logo button and the file rules marked') },
      ],
    },
    {
      title: 'Check, replace or remove the logo',
      body: [
        { p: 'After the upload, the card shows your logo on a white background, the way it prints.' },
        { ol: [
          'The preview of your logo.',
          '**Company name** is the text that describes the logo on printouts. It is your team name when you are on a team. Otherwise it is the company name from your profile, or your own name when the company name is empty.',
          '**Replace logo** uploads a new file in place of this one.',
          '**Remove** takes the logo off after you confirm. Dispatch fee invoices and weekly statements then print without a logo.',
        ] },
        { img: img('how-to-add-your-logo-to-invoices', '02-logo-uploaded.jpg', 1280, 547, 'The Invoice branding card with the logo preview, the company name, the Replace logo button and the Remove button marked') },
      ],
    },
    {
      title: 'See the logo on a dispatch-fee invoice',
      body: [
        { p: 'Open **Invoices** and open one of your dispatch-fee invoices. A small preview of your logo shows at the top right (1).' },
        { img: img('how-to-add-your-logo-to-invoices', '03-fee-invoice-logo.jpg', 1280, 365, 'A dispatch-fee invoice with the logo preview at the top right marked') },
        { p: 'Click **Print** (1) or **Download PDF** (2) at the bottom of the invoice.' },
        { img: img('how-to-add-your-logo-to-invoices', '04-print-buttons.jpg', 1280, 130, 'The Print and Download PDF buttons at the bottom of an invoice') },
        { p: 'The logo prints at the top of the page (1), above your name and contact details.' },
        { img: img('how-to-add-your-logo-to-invoices', '05-printed-invoice.jpg', 1280, 708, 'The printable dispatch-fee invoice with the logo at the top marked') },
        { note: 'Freight invoices show no logo preview, and the logo does not print on them. A freight invoice is issued in your carrier’s name, so it carries no dispatcher logo.' },
      ],
    },
  ],
  goodToKnow: [
    'The logo prints on dispatch-fee invoices (the printable page and the PDF) and on weekly statements, including the statements carriers open from their portal link.',
    'The logo does not print on freight invoices or on the invoice PDF that goes to a factoring company.',
    'Each person has their own logo. A printout carries the logo of the person who owns the invoice or the customer.',
    'If the upload is refused, check the file: it must be a real PNG or JPEG, no larger than 500 KB and no larger than 2000 x 2000 pixels.',
  ],
  related: ['how-to-use-invoices', 'how-to-send-weekly-statements', 'how-to-use-settings'],
};

const REPORTS = {
  slug: 'how-to-use-reports',
  group: 'dispatch',
  title: 'How to use Reports',
  description: 'Read gross, dispatch fees and estimated profit by carrier, broker, lane and month in DispatchDesk, export them to CSV and see how fast brokers pay you.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'invoices',
  appPath: '/app/reports',
  appLabel: 'Open Reports',
  intro: 'Reports adds up your delivered loads: gross, dispatch fees, estimated profit and rate per mile. You can split the numbers by carrier, broker, lane and month, and see how fast each broker pays your invoices.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Reports',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Reports**.' },
        { ol: [
          'The date range list sets the period for the chart and the profit tables. It starts on **This month**.',
          '**Include loads in transit** also counts loads that are on the road. Without it, a load counts once it is delivered, invoiced or paid.',
          'The four tiles always show this calendar month so far: **Gross**, **Dispatch fees**, **Loads delivered** and **Average RPM** (rate per loaded mile). The small line under each number compares it with last month up to the same day.',
        ] },
        { img: img('how-to-use-reports', '01-reports-top.jpg', 1280, 432, 'The top of the Reports page with the date range list, the Include loads in transit box and the four tiles marked') },
      ],
    },
    {
      title: 'Choose the date range',
      body: [
        { p: 'Click the date range list (1) and pick **This month**, **Last month**, **Last 90 days**, **This year** or **Custom range**. Every range ends today, except **Last month**, which is the whole month. **Last 90 days** is today and the 89 days before it.' },
        { img: img('how-to-use-reports', '02-date-range.jpg', 1280, 413, 'The date range list open with This month, Last month, Last 90 days, This year and Custom range') },
        { p: 'For your own dates:' },
        { ol: [
          'Choose **Custom range**.',
          'Pick the start date and the end date. A range can be up to five years long.',
        ] },
        { img: img('how-to-use-reports', '03-custom-range.jpg', 1280, 221, 'The Custom range choice with the start date and end date fields marked') },
        { note: 'A load is placed by its delivery date, or by its pickup date when it has no delivery date. Dates follow the time zone in your profile.' },
      ],
    },
    {
      title: 'Read Gross and profit by month',
      body: [
        { ol: [
          'The card title shows the dates the report covers.',
          'The chart has two bars for each month: **Gross** and **Est. profit**.',
          'The totals for the whole range: **Loads**, **Gross**, **Dispatch fees**, **Est. profit**, **Loaded miles**, **RPM**, **All-in RPM** (rate divided by loaded plus deadhead miles) and **Average per load**.',
          'The note says how the profit was worked out, and how many loads have no fuel numbers or no dispatch fee %.',
        ] },
        { img: img('how-to-use-reports', '04-gross-and-profit.jpg', 1280, 855, 'The Gross and profit by month card with the title, the chart, the totals and the note marked') },
        { ul: [
          '**Gross** is the load rate plus detention pay. A canceled load with a TONU counts its TONU only.',
          '**Dispatch fees** use the fee % on the load, or the fee % on the customer when the load has none.',
          '**Est. profit** is gross minus fuel and other costs, before your dispatch fee. Fuel is counted only on loads that have both an MPG and a fuel price.',
        ] },
      ],
    },
    {
      title: 'See profit by carrier',
      body: [
        { p: 'Under the chart, four tabs split the numbers.' },
        { ol: [
          'The tabs: **By carrier**, **By broker**, **By lane** and **Broker payments**.',
          'Click a column heading to sort by it. Click again to turn the order around. The table starts sorted by **Gross**, highest first.',
          'Each row is one carrier with its loads, gross, dispatch fee, estimated profit, loaded miles, RPM, all-in RPM and average per load. Click a row to open that carrier.',
          '**Export CSV** downloads the table for the chosen range.',
          'The last line shows the total for the range.',
        ] },
        { img: img('how-to-use-reports', '05-by-carrier.jpg', 1280, 938, 'The By carrier tab with the tabs, a sortable column heading, a carrier row, the Export CSV button and the total line marked') },
      ],
    },
    {
      title: 'See profit by broker and by lane',
      body: [
        { p: '**By broker** shows the same columns for each broker.' },
        { ol: [
          'Click **By broker**.',
          'Click a row to open that broker.',
        ] },
        { img: img('how-to-use-reports', '06-by-broker.jpg', 1280, 650, 'The By broker tab with a broker row marked') },
        { p: '**By lane** groups loads by origin state and destination state.' },
        { ol: [
          'Click **By lane**.',
          'Sort by **RPM** to see which lanes pay best or worst per mile.',
          'A lane is shown as two state codes, like TX → TN.',
        ] },
        { img: img('how-to-use-reports', '07-by-lane.jpg', 1280, 793, 'The By lane tab sorted by RPM with a lane marked') },
        { note: 'Each table shows the top 50 rows by gross. Anything beyond that is summed in one “Other” row at the bottom.' },
      ],
    },
    {
      title: 'Check how fast brokers pay',
      body: [
        { p: '**Broker payments** comes from your own freight invoices, not from industry data. It covers all your invoices, so the date range does not change it.' },
        { ol: [
          'Click **Broker payments**.',
          '**Pays in** is the average number of days from the invoice date to the payment. The badge is green for 30 days or less, amber for 31 to 45 days, and red for more than 45 days or when an invoice is past due.',
          '**Median** is the middle value of the days to pay. **Paid late** counts paid invoices that were paid after their due date.',
          '**Open** is what the broker still owes you, **Past due** is the part that is past its due date, and **Oldest open** is the age of the oldest unpaid invoice.',
          '**Past-due invoices** opens the Past due tab of Invoices.',
        ] },
        { img: img('how-to-use-reports', '08-broker-payments.jpg', 1280, 618, 'The Broker payments tab with the Pays in badge, the Median and Paid late columns, the Open, Past due and Oldest open columns and the Past-due invoices button marked') },
        { p: 'The table starts with the brokers that owe you the most past-due money. Click a row to open that broker.' },
      ],
    },
    {
      title: 'Switch between your numbers and the team’s',
      body: [
        { p: 'If you are on a team and are allowed to see team data, a second list shows next to the date range (1). **Just me** counts your own loads. **Team** counts the loads of everyone on the team.' },
        { img: img('how-to-use-reports', '09-team-scope.jpg', 1280, 229, 'The scope list on the Reports page with Just me and Team') },
      ],
    },
  ],
  goodToKnow: [
    'Loads without a pickup date and without a delivery date cannot be placed in a range. The note under the chart tells you how many were left out.',
    'The CSV file has one row per carrier, broker or lane, then a Total row. Its columns are Loads, Gross, Linehaul, Detention, TONU, Dispatch fee, Fuel (estimated), Other costs, Estimated profit, Loaded miles, Total miles, Rate per mile, All-in rate per mile, Average gross per load and Average fee per load.',
    'Profit is an estimate from the numbers on your loads. Fill in MPG, fuel price and other costs on each load to make it closer.',
    'The numbers refresh within about a minute after you change a load or an invoice.',
    'Reports reads your loads and invoices only. It does not show market or spot rates.',
    'On a team, Reports is part of the **Dispatch** tools. If you do not see it in the menu, ask your team manager to turn it on for you.',
  ],
  related: ['how-to-use-invoices', 'how-to-use-loads', 'how-to-use-brokers', 'how-to-use-the-rate-calculator'],
};

const POST_TRUCKS = {
  slug: 'how-to-post-trucks',
  group: 'dispatch',
  title: 'How to post trucks to brokers',
  description: 'Email an available truck to the brokers you work with in DispatchDesk: set the details, pick brokers by lane, preview each email and queue the post.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/truck-posts',
  appLabel: 'Open Post trucks',
  intro: 'Post trucks tells your brokers that a truck is empty and looking for a load. You pick the truck, check what the email says, choose up to 30 brokers and queue the post. Each broker gets a personal email from your own mailbox, not one group email.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Post trucks and pick a truck',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Post trucks**. The **Trucks** card lists your customers and carriers that have a status or a location on the fleet map.' },
        { ol: [
          'Click a truck. Each one shows its equipment and where it is. The first truck in the list is picked for you when the page opens.',
          'The count at the top shows how many trucks are available. Available trucks come first in the list.',
          'The badge shows the truck status: **Available**, **Loaded**, **Off duty**, **In the shop** or **Status not set**.',
          'The cards on the right now belong to the truck you picked.',
        ] },
        { img: img('how-to-post-trucks', '01-pick-a-truck.jpg', 1280, 551, 'The Post trucks page with a truck in the Trucks card, the available count, a Loaded badge and the truck details card marked') },
        { p: 'A truck counts as available when its status is Available, or when its stored empty time is within the next 48 hours. A truck that is off duty or in the shop never counts as available. You can still post a truck that is not available, for example one that delivers tomorrow.' },
        { note: 'If the list is empty, click **Open the fleet map** and set a status or a location for your trucks there.' },
      ],
    },
    {
      title: 'Check what the email says about the truck',
      body: [
        { p: 'The card **What the email says about** your truck starts empty. The grey text in each field is what DispatchDesk already knows about the truck. Leave a field empty to use that value, or type to replace it for this post.' },
        { ol: [
          '**Empty in** is the city and state where the truck is empty. **Available** is the date and time it is free. The hint under it shows the stored time, if there is one.',
          '**Equipment** is the trailer type. **Target rate** is the rate you want, written the way the broker should read it.',
          '**Preferred lanes** lists the lanes the carrier likes, for example TX to GA; TX to FL.',
          '**Trailer and endorsements** is for extra details such as trailer length or hazmat.',
        ] },
        { img: img('how-to-post-trucks', '02-truck-details.jpg', 1280, 636, 'The truck details card with Empty in and Available, Equipment and Target rate, Preferred lanes, and Trailer and endorsements marked') },
        { p: 'What you type here is used for this post only. It does not change the carrier record.' },
      ],
    },
    {
      title: 'Write the message',
      body: [
        { p: 'The **Message** card comes filled with a default availability email for the truck.' },
        { ol: [
          'Edit the **Subject**.',
          'Edit the **Message**. Fields in {{double braces}} are filled in for each broker and from the truck details above.',
          'Click a field button to insert it where your cursor is. There are fields for the broker (first name, company), the truck (equipment, location, available date, preferred lanes, target rate, details), the carrier (company, MC number), your phone and your signature.',
          '**Default** puts the default subject and message back.',
          '**Templates** opens your saved email templates. Pick one to load its subject and message.',
        ] },
        { img: img('how-to-post-trucks', '03-message.jpg', 1280, 894, 'The Message card with the Subject, the Message, the field buttons, and the Default and Templates buttons marked') },
      ],
    },
    {
      title: 'Pick the brokers',
      body: [
        { p: 'The **Brokers** card lists your brokers that have an email address. The brokers you hauled for most recently come first.' },
        { ol: [
          'Use the filter row to narrow the list. The filters are explained below.',
          'Tick the brokers that should get this truck.',
          '**Lanes you hauled** shows the lanes you ran for that broker in the last year, with the number of loads. **Last load** shows how long ago the latest one was.',
          'An amber badge such as **Got this truck 3 hours ago** marks a broker that already got this truck in the last 12 hours.',
          'The line under the card title counts your picks. One post can go to up to 30 brokers.',
          'Click **Preview**. The button turns on when you have a truck, at least one broker, a subject and a message.',
        ] },
        { img: img('how-to-post-trucks', '04-brokers.jpg', 1280, 718, 'The Brokers card with the filter row, two ticked brokers, the Lanes you hauled column, a Got this truck badge, the selected count and the Preview button marked') },
        { p: 'The four filters work together:' },
        { ol: [
          'Search by broker name, email or MC number.',
          'Choose a state, for example **Works TX**, to see brokers that are based in that state or that gave you loads to or from it.',
          'Type a lane as two state codes with a dash, like TX-GA.',
          'Choose **Load in the last 30 days**, **Load in the last 90 days** or **Load in the last 180 days** to see only brokers you hauled for lately.',
        ] },
        { img: img('how-to-post-trucks', '05-broker-filters.jpg', 1280, 568, 'The broker filter row with the search box, the state list, the lane box and the last load list marked') },
        { note: 'A broker without an email address is not in this list. Add the email on the **Brokers** page first.' },
      ],
    },
    {
      title: 'Preview the emails and queue the post',
      body: [
        { p: 'The preview shows every email exactly as the broker will get it. Nothing is sent yet.' },
        { ol: [
          'The first line shows the mailbox the emails go out from, and how many can go out today within your mailbox limit and your plan’s limit.',
          'Read each email. The broker’s name and the truck details are already filled in.',
          'A broker that got this truck in the last 12 hours has an amber badge and is left out of the count in the window title.',
          'Tick **Also send to brokers that got this truck in the last 12 hours** if you do want to email them again.',
          'Click **Queue emails**. **Back** closes the preview so you can change something.',
        ] },
        { img: img('how-to-post-trucks', '06-preview.jpg', 1280, 1649, 'The preview window with the mailbox line, one email, a Got this truck badge, the repeat checkbox and the Queue emails button marked') },
        { p: 'When you click **Queue emails**, DispatchDesk puts one email per broker in your mailbox queue. They go out in the background, spaced by your mailbox cooldown and inside its daily limit. A message tells you how many were queued and how many were skipped.' },
        { p: 'An email with a red **Missing fields** badge has a field with no value. It is not queued. Fill in the truck details or edit the message, then preview again.' },
        { note: 'Truck posts need a mailbox connected with an app password or with Microsoft sign-in. They never go out through a Google one-click mailbox. If you use Gmail, connect it with an app password on the **Email** page.' },
      ],
    },
    {
      title: 'Find reload ideas for the truck',
      body: [
        { p: 'Under the Brokers card, **Reload ideas out of** the truck’s city and state shows what your own past loads say about that market. It covers the last 365 days.' },
        { ol: [
          '**Brokers that gave you loads out of** the state lists each broker with the number of loads, the last load date and rate, the average rate per mile, the usual destinations and how fast they pay.',
          'Click the phone number to call the broker, or **Email** to write to that broker alone.',
          '**Your lanes out of** the state shows where your loads from there went, with the load count and the average rate per mile.',
          '**Customers’ preferred lanes from here** lists the lanes your customers asked for that start in this state.',
        ] },
        { img: img('how-to-post-trucks', '07-reload-ideas.jpg', 1280, 1002, 'The Reload ideas card with the brokers list, the phone and Email buttons, the lanes list and the customers’ preferred lanes marked') },
        { p: 'The last line shows public FMCSA census counts for the state and the city, for context only. Rates and lanes come only from loads in your workspace.' },
      ],
    },
    {
      title: 'Follow your recent posts',
      body: [
        { p: '**Recent posts** at the bottom of the page shows your last 20 posts from the past 90 days.' },
        { ol: [
          'Each post shows the truck, where it was empty and when you posted it.',
          'Each broker has a badge with the status of its email: **Queued**, **Sending**, **Sent**, **Replied**, **Bounced**, **Failed**, **Canceled** or **Deleted**.',
        ] },
        { img: img('how-to-post-trucks', '08-recent-posts.jpg', 1280, 414, 'The Recent posts card with the newest post and a Replied badge marked') },
        { p: 'Each queued email is also written to the truck’s activity, so the carrier page shows which brokers got the truck.' },
      ],
    },
  ],
  goodToKnow: [
    'Queued emails wait on the **Scheduled** tab of the **Email** page until they go out. You can cancel one there with **Cancel**.',
    'Brokers that got the same truck in the last 12 hours are skipped unless you tick the box in the preview. This keeps you from sending the same truck twice by mistake.',
    'The broker list shows up to 500 brokers by name. Search to find the others.',
    'How many emails can go out in a day depends on your mailbox daily limit and your plan’s limit. See **Billing** for your plan.',
    '**Replied** and **Bounced** show only when reply and bounce detection is on for your mailbox.',
    'Sending needs a role that may use email. On a team, Post trucks is part of the **Dispatch** tools. If you do not see it in the menu, ask your team manager.',
  ],
  related: ['how-to-use-brokers', 'how-to-connect-your-mailbox', 'how-to-use-templates', 'how-to-use-the-fleet-map', 'how-to-detect-replies-and-bounces'],
};

const RATE_CALC = {
  slug: 'how-to-use-the-rate-calculator',
  group: 'dispatch',
  title: 'How to use the Rate calculator',
  description: 'Work out rate per mile, fuel cost, dispatch fee and carrier net for a load in DispatchDesk, check it against a carrier’s rules and save it as a load.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'loads-and-brokers',
  appPath: '/app/loads/calculator',
  appLabel: 'Open the Rate calculator',
  intro: 'The Rate calculator tells you what a load really pays before you book it. Type the rate and the miles to get the rate per mile. Add deadhead, fuel and detention to see the margin, and pick a carrier to check the load against its rules.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Rate calculator',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Rate calculator**. Nothing on this page is saved until you save it as a load.' },
        { ol: [
          '**Rate con or load details** fills the form from a rate confirmation or from pasted text.',
          '**Load details** is the form with every number the calculator uses.',
          'The **Rate per mile** tile shows the main result.',
          '**Check against a carrier** compares the load with one carrier’s rules.',
          '**Breakdown** lists every result.',
          '**Reset** clears the whole page.',
          '**Save as load** turns the numbers into a load. It turns on when **Total rate ($)** and **Loaded miles** are filled in.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '01-calculator-page.jpg', 1280, 1561, 'The empty Rate calculator with its five cards and the Reset and Save as load buttons marked') },
      ],
    },
    {
      title: 'Fill the form from a rate con or pasted text',
      body: [
        { p: 'You can skip this step and type the numbers yourself.' },
        { ol: [
          '**Choose file** reads a rate con PDF or a photo. You can also drop the file on the card.',
          '**Paste text** shows or hides the text box. On this page it is open from the start.',
          'Paste the rate con text, a load board row or a broker email.',
          'Click **Fill in from text**.',
          'The **Recognized** line shows which fields were found in green. A field that was not found shows in grey with the word missing.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '02-load-text.jpg', 1272, 966, 'The Rate con or load details card with the Choose file and Paste text buttons, pasted load text, the Fill in from text button and the Recognized line marked') },
        { p: 'The calculator looks for seven key fields: origin city, destination city, total rate, loaded miles, pickup date, equipment and weight. Your own fuel price, MPG and dispatch fee stay as you typed them. Always check the filled fields against the document.' },
        { note: 'Reading a rate con has its own guide: [How to import a rate confirmation](/help/how-to-import-a-rate-confirmation).' },
      ],
    },
    {
      title: 'Enter the lane, the rate and the miles',
      body: [
        { ol: [
          'Under **Lane**, type the **Origin city** and **Destination city** and choose both states.',
          '**Pickup date** and **Delivery date** are optional. The carrier check uses them for home-time rules.',
          '**Total rate ($)** is what the broker pays for the load.',
          '**Loaded miles** is the distance from pickup to delivery. If you leave it empty, DispatchDesk fills in road miles once both cities and states are set. The note under the field says where the number came from. Check it against the rate con.',
          '**Deadhead miles** is the empty drive to the pickup. If you picked a carrier whose truck has a position on the fleet map, the field is filled from the truck’s last position while it is empty.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '03-lane-rate-miles.jpg', 1260, 892, 'The Load details card with the Lane fields, the dates, Total rate, Loaded miles with its routing note and Deadhead miles marked') },
        { p: 'Filled-in miles never replace a number you typed. If road routing is not available, the note says the miles are a straight-line estimate.' },
      ],
    },
    {
      title: 'Add the freight details and the costs',
      body: [
        { ol: [
          '**Equipment** is the trailer type the load needs.',
          '**Commodity** and **Weight (lbs)** describe the freight. Pick a commodity from the list or type your own.',
          '**Detention hours** and **Detention rate ($/hr)** add detention pay. Pick a common rate or type one.',
          '**Fuel price ($/gal)** is filled with the EIA weekly average diesel price for the origin’s region when the field is empty. The note under it names the region and the week. Change it to what the truck really pays.',
          '**Truck MPG** is the truck’s miles per gallon. Pick a value from 5.5 to 8 or type one.',
          '**Other costs ($)** is for tolls, lumper fees, permits and so on.',
          '**Dispatch fee (%)** is your fee as a percent of the gross.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '04-freight-and-costs.jpg', 1180, 898, 'The lower part of the Load details card with Equipment, Commodity and Weight, the detention fields, Fuel price, Truck MPG, Other costs and Dispatch fee marked') },
        { p: 'Equipment, commodity and weight do not change the money. The carrier check uses them.' },
      ],
    },
    {
      title: 'Read the rate per mile',
      body: [
        { ol: [
          'The big number is the rate per mile: the total rate divided by the loaded miles.',
          'The badge shows the sum. It is green at $2.50 per mile or more, amber from $2.00 and red below $2.00.',
          '**All-in** is the total rate divided by loaded plus deadhead miles. It shows when you entered deadhead.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '05-rate-per-mile.jpg', 736, 302, 'The Rate per mile tile with the rate, the sum badge and the All-in badge marked') },
        { note: 'The colors are fixed marks for a quick read. They are not a market rate and not your carrier’s floor. Use the carrier check for that.' },
      ],
    },
    {
      title: 'Check the load against a carrier',
      body: [
        { ol: [
          'In **Carrier**, search by name, MC or DOT number and pick the carrier. Rules exist only for carriers that are your customers.',
          'The grey badges under **Load check** sum up the carrier’s saved rules, such as the minimum rate per mile, the maximum weight and the trailer length.',
          'Each amber line is a rule the load breaks. If nothing is broken you see **Fits the carrier’s rules**.',
          '**Walk-away rate** is the lowest total rate that still meets the carrier’s floor. **Based on** says which floor was used: the minimum rate per loaded mile, or the cost per mile including deadhead, whichever gives the higher number. **This rate** shows how far above or below it your rate is.',
          '**Your lane history (90 days)** shows the average, lowest and highest rate per mile from your own loads between the same two states, and how many loads that is.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '06-carrier-check.jpg', 744, 1100, 'The Check against a carrier card with the Carrier field, the rule badges, a warning, the Walk-away rate block and the lane history marked') },
        { p: 'Warnings never block anything. They are there so you can decide. The check looks at the minimum rate per mile, maximum deadhead, maximum weight, trailer length, equipment, hazmat, TWIC, team drivers, states to avoid, home-time days and haul length, when the carrier has them saved.' },
        { p: 'If your rate is far above the highest rate in your lane history, an extra line reminds you to verify the broker, because very high rates are a common lure in rate con fraud.' },
      ],
    },
    {
      title: 'Read the breakdown',
      body: [
        { ol: [
          '**Rate per mile** uses loaded miles. **All-in RPM (incl. deadhead)** uses loaded plus deadhead miles.',
          '**Total miles** is loaded plus deadhead. **Deadhead share** is the deadhead part of the total miles.',
          '**Detention pay** is detention hours times the detention rate. **Gross revenue** is the total rate plus detention pay.',
          '**Fuel cost** is total miles divided by MPG, times the fuel price. The gallons are shown next to it. **Other costs** is the amount you typed.',
          '**Est. profit before dispatch fee** is gross revenue minus fuel and other costs.',
          '**Dispatch fee** is your percent of the gross revenue. **Carrier net** is the profit minus your fee.',
          '**Profit per mile** is the profit before the dispatch fee divided by total miles.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '07-breakdown.jpg', 744, 1130, 'The Breakdown card with the rate rows, the miles rows, detention and gross, fuel and other costs, profit, dispatch fee and carrier net, and profit per mile marked') },
        { note: 'Until both **Truck MPG** and **Fuel price ($/gal)** are filled in, the Fuel cost row says “Add MPG + fuel price” and fuel is not taken off the profit.' },
      ],
    },
    {
      title: 'Save the numbers as a load',
      body: [
        { p: 'Click **Save as load** at the top of the page.' },
        { ol: [
          'The **New load** window opens with your numbers already filled in. Here you can add the reference number, the broker, the facilities and appointment times, and notes.',
          'Click **Save load**. DispatchDesk saves the load and opens it on the **Loads** page. **Cancel** takes you back to the calculator with nothing saved.',
        ] },
        { img: img('how-to-use-the-rate-calculator', '08-save-as-load.jpg', 1280, 1934, 'The New load window filled with the calculator numbers, with the title and the Save load button marked') },
        { note: 'The carrier you picked in the calculator is already in the **Assigned carrier** box. To change it, search for another carrier in the box.' },
      ],
    },
  ],
  goodToKnow: [
    'Results use only the numbers you enter and your own load history. The calculator does not estimate market or spot rates.',
    'A rate con file is read on your device. Only its text is sent to fill the form, and nothing is saved until you save the load.',
    'The lane history counts loads between the two states in the last 90 days. On a team it includes the team’s loads if you are allowed to see team data.',
    'Carrier rules come from the customer page. See [How to set carrier rates and rules](/help/how-to-set-carrier-rates-and-rules).',
    'For quick single sums, such as break-even rate or a rate comparison, use **Dispatch tools**.',
    'On a team, the Rate calculator is part of the **Dispatch** tools. If you do not see it in the menu, ask your team manager.',
  ],
  related: ['how-to-import-a-rate-confirmation', 'how-to-use-loads', 'how-to-check-a-load-against-carrier-rules', 'how-to-set-carrier-rates-and-rules', 'how-to-use-dispatch-tools'],
};

const TOOLS = {
  slug: 'how-to-use-dispatch-tools',
  group: 'dispatch',
  title: 'How to use Dispatch tools',
  description: 'Use the eleven Dispatch tools in DispatchDesk: rate per mile, load comparison, break-even rate, fuel, detention, factoring, time zones and FMCSA lookup.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'dispatch-tools',
  appPath: '/app/tools',
  appLabel: 'Open Dispatch tools',
  intro: 'Dispatch tools is a set of eleven small calculators and lookups for everyday dispatch work. Each tool does one sum, shows its formula and updates as you type. Nothing you type here is saved, so you can try numbers freely.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Dispatch tools and work out a rate per mile',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Dispatch tools**. The first tool, **Rate per mile**, is open.' },
        { ol: [
          'Click a tool in the list to open it. On a small screen the list is a drop-down named **Choose a tool**.',
          'Type your numbers. Each tool starts with sample numbers that you can replace. For this tool they are **Total load rate ($)**, **Loaded miles**, **Deadhead miles**, **Fuel price ($/gal)**, **Truck MPG** and **Dispatch fee (%)**.',
          'The grey box under the fields shows the formula the tool uses.',
          'The results are on the right, with the main number on top. Here that is **Rate per loaded mile**, followed by **All-in rate per mile**, **Total miles**, **Deadhead share**, **Fuel cost**, **Dispatch fee** and **Carrier net after fuel and fee**.',
          '**Full rate calculator** opens the Rate calculator, which also checks a load against a carrier’s rules and can save it as a load.',
        ] },
        { img: img('how-to-use-dispatch-tools', '01-tools-page.jpg', 1280, 722, 'The Dispatch tools page with the tool list, the fields, the formula box, the results and the Full rate calculator button marked') },
        { p: 'Fuel price is never filled in for you in these tools. Until you type it, **Fuel cost** says “Add fuel price” and fuel is not taken off the carrier net.' },
      ],
    },
    {
      title: 'Compare up to three loads',
      body: [
        { p: 'Click **Compare loads** to rank loads by what they pay per mile, deadhead included.' },
        { ol: [
          'Give each load a name you will recognize.',
          'Type the **Rate ($)**, **Loaded miles** and **Deadhead miles**.',
          'Each card shows **Rate per mile**, **All-in per mile** and the **Deadhead** share.',
          '**Best all-in rate** marks the load with the highest all-in rate per mile.',
        ] },
        { img: img('how-to-use-dispatch-tools', '02-compare-loads.jpg', 1280, 1085, 'The Compare loads tool with three loads, the name, the fields and the results of the first load and the Best all-in rate label marked') },
        { p: 'A card with no rate is left out of the ranking, so you can compare two loads as well.' },
      ],
    },
    {
      title: 'Find the break-even rate',
      body: [
        { p: 'Click **Break-even rate** to see the lowest rate per mile that covers the truck’s costs on a trip.' },
        { ol: [
          'Costs per mile: **Fuel price ($/gal)**, **Truck MPG**, **Maintenance and tires ($/mi)** and **Driver pay ($/mi)**.',
          'Costs per month: **Insurance ($/month)**, **Truck and trailer payment ($/month)** and **Other fixed costs ($/month)**. **Miles driven per month** spreads them over each mile.',
          '**Trip loaded miles** and **Trip deadhead miles** describe the trip.',
          '**Target margin (%)** is the profit you want on top of the cost.',
          'The results show the **Break-even rate per loaded mile**, the rate **With target margin**, the **Minimum rate for this trip**, the **Operating cost per mile** and the **Fixed cost per mile**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '03-break-even.jpg', 1280, 1403, 'The Break-even rate tool with the per-mile costs, the monthly costs, the trip miles, the target margin and the results marked') },
        { p: 'The tool uses only the costs you enter. Leave a field empty if it does not apply.' },
      ],
    },
    {
      title: 'Work out what deadhead costs',
      body: [
        { p: 'Click **Deadhead cost** to see what empty miles cost.' },
        { ol: [
          'Type the **Deadhead miles**, **Fuel price ($/gal)** and **Truck MPG**. **Driver pay ($/mi)** and **Other cost ($/mi)** are optional. Leave driver pay empty for an owner-operator.',
          'The results show the **Deadhead cost**, the **Cost per empty mile**, the **Fuel per mile** and the **Gallons burned**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '04-deadhead-cost.jpg', 1280, 858, 'The Deadhead cost tool with the fields and the results marked') },
      ],
    },
    {
      title: 'Work out the fuel cost of a trip',
      body: [
        { p: 'Click **Trip fuel cost**.' },
        { ol: [
          'Type the **Trip miles (loaded + deadhead)**, the **Truck MPG** and the **Fuel price ($/gal)** you pay today.',
          'The results show the **Fuel cost**, the **Gallons** and the **Fuel per mile**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '05-trip-fuel-cost.jpg', 1280, 833, 'The Trip fuel cost tool with the fields and the results marked') },
      ],
    },
    {
      title: 'Work out detention to bill',
      body: [
        { p: 'Click **Detention** to turn in and out times into an amount.' },
        { ol: [
          'Set **Arrived (checked in)** and **Departed (loaded or empty)**.',
          '**Free time (hours)** is the time the facility gets before detention starts.',
          '**Detention rate ($/hr)** is the hourly rate from the rate con.',
          'The results show the **Detention to bill**, the **Time on site** and the **Billable hours**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '06-detention.jpg', 1280, 833, 'The Detention tool with the arrival and departure times, the free time, the detention rate and the results marked') },
        { note: 'This tool only does the sum. To record detention on a load and bill it, see [How to track detention and TONU](/help/how-to-track-detention-and-tonu).' },
      ],
    },
    {
      title: 'Work out what factoring costs',
      body: [
        { p: 'Click **Factoring cost** to see what a carrier gets when an invoice is factored.' },
        { ol: [
          'Type the **Invoice amount ($)**, the **Factoring fee (%)**, the **Reserve held (%)** and the **Days until broker pays**. Use 0 for the reserve if the factoring company holds none.',
          'The results show the **Cash today**, the **Factoring fee**, the **Reserve released later**, the **Total you receive** and the **Effective annual rate**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '07-factoring-cost.jpg', 1280, 833, 'The Factoring cost tool with the fields and the results marked') },
        { p: 'Terms differ by factoring company. Check the agreement for flat fees and tiered rates.' },
      ],
    },
    {
      title: 'Estimate your dispatcher earnings',
      body: [
        { p: 'Click **Dispatcher earnings** to see what your fee adds up to.' },
        { ol: [
          'Type the **Average load rate ($)**, the **Loads per truck per week**, your **Dispatch fee (%)** and the **Trucks you dispatch**.',
          'The results show **Your monthly earnings**, then **Per week**, **Per year**, **Per truck per month** and the **Carrier gross per month**.',
        ] },
        { img: img('how-to-use-dispatch-tools', '08-dispatcher-earnings.jpg', 1280, 833, 'The Dispatcher earnings tool with the fields and the results marked') },
        { p: 'This is an estimate from your own inputs. It is not a forecast of market rates.' },
      ],
    },
    {
      title: 'Check the time before you call',
      body: [
        { p: 'Click **Time zone board** to see the local time across the US.' },
        { ol: [
          'The board lists Eastern, Central, Mountain, Arizona, Pacific, Alaska and Hawaii time. Each row says **Good time to call** or **Outside calling hours**.',
          'Under **What time is it in**, choose a state.',
          'The result shows the local time in that state, its time zone and whether it is a good time to call now.',
        ] },
        { img: img('how-to-use-dispatch-tools', '09-time-zone-board.jpg', 1280, 1196, 'The Time zone board with the list of US time zones, the state list and the local time result marked') },
        { p: 'Calling hours here are 8:00 to 19:00 on weekdays, local time. A state with two time zones uses the zone most of the state is in.' },
      ],
    },
    {
      title: 'Convert units',
      body: [
        { p: 'Click **Unit converter**.' },
        { ol: [
          'Under **Convert**, choose weight (lbs and kg), distance (miles and km), temperature (°F and °C) or volume (gallons and liters).',
          'Type in the left field to convert one way.',
          'Or type in the right field to convert the other way.',
        ] },
        { img: img('how-to-use-dispatch-tools', '10-unit-converter.jpg', 1280, 833, 'The Unit converter with the Convert list and the two unit fields marked') },
      ],
    },
    {
      title: 'Look up a carrier at FMCSA',
      body: [
        { p: 'Click **FMCSA lookup** to pull one carrier’s public record by its number.' },
        { ol: [
          'Under **Search by**, choose **USDOT** or **MC**.',
          'Type the number.',
          'Click **Look up**.',
          'The record shows the operating authority, USDOT status, the date added to USDOT, power units, drivers, phone, email, address, operation and classification.',
          '**Add to CRM** saves the carrier to your carrier list. If it is already there, the button says **Open in your list**.',
          '**SAFER snapshot** opens the carrier’s page on the FMCSA SAFER website in a new tab.',
        ] },
        { img: img('how-to-use-dispatch-tools', '11-fmcsa-lookup.jpg', 1280, 1120, 'The FMCSA lookup with the Search by list, the number field, the Look up button, a carrier record, and the Add to CRM and SAFER snapshot buttons marked') },
        { p: 'When you click **Add to CRM**, DispatchDesk checks the operating authority again. If the authority is not active, or cannot be checked right now, it asks whether you want to save the carrier anyway.' },
        { note: 'USDOT status is the registration status. Operating authority comes from FMCSA licensing. Active means active authority with liability insurance on file.' },
      ],
    },
  ],
  goodToKnow: [
    'Nothing you type in a tool is saved. The numbers go back to the samples when you switch to another tool or leave the page.',
    'The link in your browser changes with the tool, so you can bookmark the tool you use most.',
    'The tools use only the numbers you enter. They do not estimate market or spot rates.',
    'The FMCSA lookup is the only tool that needs FMCSA to answer. If FMCSA is slow or down, you see “Lookup failed” and can try again.',
    'For a deeper check of one carrier, use [Carrier check](/help/how-to-use-carrier-check).',
    'On a team, Dispatch tools is part of the **Dispatch** tools. If you do not see it in the menu, ask your team manager.',
  ],
  related: ['how-to-use-the-rate-calculator', 'how-to-track-detention-and-tonu', 'how-to-set-up-factoring-for-a-carrier', 'how-to-use-carrier-check', 'how-to-plan-trip-fuel-cost'],
};

export const ARTICLES = [INVOICES, FACTORING, LOGO, REPORTS, POST_TRUCKS, RATE_CALC, TOOLS];
