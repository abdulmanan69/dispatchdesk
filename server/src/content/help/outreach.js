/** Help Center articles (outreach). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });
const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

export const ARTICLES = [
  {
    slug: 'how-to-use-email',
    group: 'outreach',
    title: 'How to use Email',
    description: 'Write, schedule and track email in DispatchDesk from your own mailbox: the composer, templates, every tab, statuses and limits. With screenshots.',
    published: '2026-12-23',
    updated: '2026-12-23',
    feature: 'email',
    appPath: '/app/email',
    appLabel: 'Open Email',
    intro: 'The Email page is where you write email to carriers and brokers, and where you see everything that was sent, scheduled, saved or failed. Every email goes out from your own connected mailbox.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Email',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Email**.' },
          { ol: [
            'The four cards at the top show **Mailboxes connected**, **Sent today** (next to the daily limit of your plan), **Scheduled** and **Daily limit**.',
            'The tabs: **Compose**, **Needs approval**, **Sent**, **Replies**, **Scheduled**, **Drafts**, **Failed**, **Templates**, **Mailboxes**, **Suppression** and **Signature**.',
            'The page opens on **Compose**, with a **New email** form.',
          ] },
          { img: img('how-to-use-email', '01-email-page.jpg', 1280, 1302, 'The Email page with the four number cards, the row of tabs and the New email form marked') },
          { note: 'You need a connected mailbox to send. Without one you can still save drafts. See [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
        ],
      },
      {
        title: 'Write an email',
        body: [
          { ol: [
            '**From**: leave **Default mailbox**, or pick another connected mailbox.',
            '**To**: the address you are writing to.',
            '**Insert template** fills the subject and message from one of your templates.',
            '**Subject**. Merge fields work here too.',
            '**Message**. Your signature and an unsubscribe link are added when the email is sent.',
          ] },
          { img: img('how-to-use-email', '02-compose.jpg', 1280, 1060, 'The New email form with From, To, Insert template, Subject and Message marked') },
          { p: 'Merge fields are placeholders in double curly brackets, like {{my_company}} or {{my_phone}}. They are replaced with real values. See [How to use merge fields](/help/how-to-use-merge-fields).' },
        ],
      },
      {
        title: 'Insert a template',
        body: [
          { p: 'Click **Insert template** to open the template picker.' },
          { ol: [
            'Type in the search box to find a template by its name or wording.',
            'Click a category to narrow the list. **All** shows everything. The number is how many templates the category holds.',
            'Click a template, or move with the arrow keys and press Enter. The number on the right is how many times you have used it.',
            '**Manage** opens the template library in a new tab.',
          ] },
          { img: img('how-to-use-email', '03-insert-template.jpg', 1280, 1060, 'The template picker with the search box, the category buttons, a template and the Manage link marked') },
          { p: 'The picker only fills in the form. Nothing is sent until you click a send button. To make or change templates, see [How to use Templates](/help/how-to-use-templates).' },
        ],
      },
      {
        title: 'Preview before you send',
        body: [
          { ol: [
            'Click **Preview**.',
            'You see the subject and message with the merge fields filled in, and your signature below.',
          ] },
          { img: img('how-to-use-email', '04-preview.jpg', 1280, 964, 'The Preview tab of the composer showing the subject, the message with merge fields filled in and the signature') },
          { p: 'If a merge field is wrong, a yellow box tells you before you send:' },
          { ol: [
            'This message has a misspelled field and a carrier field.',
            '**Not a merge field** means a spelling mistake. **No value here for** means the field is real, but this email has nothing to fill it with.',
          ] },
          { img: img('how-to-use-email', '05-merge-field-warnings.jpg', 1280, 1175, 'The composer with a message that has two merge field problems and the yellow warning box marked') },
          { note: 'On the **Compose** tab no carrier is chosen, so carrier fields such as {{first_name}} and {{company}} have no value here. To have them filled in, open the carrier’s page and click **Email** there. If you send anyway, the app asks you to confirm with **Some merge fields are not filled**.' },
        ],
      },
      {
        title: 'Send, schedule or save',
        body: [
          { ol: [
            '**Send now** sends the email right away from your mailbox.',
            '**Schedule…** opens **Send at (your local time)**. Pick a day and time, then click **Schedule**.',
            '**Save draft** keeps the email on the **Drafts** tab.',
            '**Preview** shows up when the email has merge fields.',
            '**AI draft** opens a small form: choose a **Purpose** and a **Tone**, add **Notes for the AI**, then click **Generate draft**. The draft lands in the subject and message. Read it before you send.',
          ] },
          { img: img('how-to-use-email', '06-send-schedule-ai-draft.jpg', 1280, 1578, 'The composer with Send now, the Send at field and Schedule button, Save draft, Preview and the AI draft form marked') },
          { ul: [
            'The **Purpose** choices are **Carrier introduction**, **Follow-up**, **Broker introduction**, **Broker rate negotiation** and **Custom (describe in notes)**. The **Tone** choices are **Professional**, **Friendly** and **Direct**.',
            '**AI draft** needs AI to be on for your account. See [How to use the AI dispatcher](/help/how-to-use-the-ai-dispatcher).',
            'If your mail provider refuses the email, a red **Not sent.** box shows the reason, and the email is saved on the **Failed** tab.',
          ] },
        ],
      },
      {
        title: 'Needs approval',
        body: [
          { p: 'Emails that AI wrote for you wait here. Nothing on this tab is sent until you approve it.' },
          { ol: [
            'The number on the **Needs approval** tab is how many emails are waiting.',
            '**Review** opens one email so you can read it, change it, approve it or reject it.',
            'Tick several rows and click **Approve selected** to approve them together.',
          ] },
          { img: img('how-to-use-email', '07-needs-approval.jpg', 1280, 1200, 'The Needs approval tab with the waiting count, the Review button and the Approve selected button marked') },
          { p: 'The full guide is [How to approve AI-written emails](/help/how-to-approve-ai-written-emails).' },
        ],
      },
      {
        title: 'Sent',
        body: [
          { p: 'The **Sent** tab lists every email that your mail provider accepted.' },
          { ol: [
            'Search by subject or recipient.',
            '**Replied** means the carrier or broker answered.',
            '**Bounced** means the address did not accept the email.',
            '**AI** marks an email that AI wrote.',
          ] },
          { img: img('how-to-use-email', '08-sent.jpg', 1280, 1821, 'The Sent tab with the search box and the Replied, Bounced and AI badges in the Status column marked') },
          { p: 'Click a row to open the email.' },
          { ol: [
            'The details: status, recipient, mailbox, carrier or broker, and when it was sent.',
            'The text that was sent.',
            '**Mark replied** records an answer you got another way, for example by phone. It also stops the sequences that carrier is in and creates a follow-up for you.',
          ] },
          { img: img('how-to-use-email', '09-sent-email.jpg', 1280, 846, 'A sent email opened, with its details, its text and the Mark replied button marked') },
        ],
      },
      {
        title: 'Replies',
        body: [
          { ol: [
            'Click **Replies**.',
            'Each row is a sent email that got an answer, newest answer first.',
          ] },
          { img: img('how-to-use-email', '10-replies.jpg', 1280, 1111, 'The Replies tab listing sent emails that were answered, with the Replied date and badge') },
          { p: 'Replies show up here on their own only when reply detection is on for the mailbox, or when you click **Mark replied**. The reply itself stays in your mailbox: DispatchDesk does not show its text. See [How to detect replies and bounces](/help/how-to-detect-replies-and-bounces).' },
        ],
      },
      {
        title: 'Scheduled',
        body: [
          { ol: [
            'The **Sends** column shows when each email is due.',
            '**Cancel** stops an email before it goes out.',
          ] },
          { img: img('how-to-use-email', '11-scheduled.jpg', 1280, 1169, 'The Scheduled tab with the Sends column and the Cancel button marked') },
          { p: 'Scheduled email goes out in the background, also when you are not signed in. Sequence emails and bulk emails wait on this tab too.' },
        ],
      },
      {
        title: 'Drafts',
        body: [
          { ol: [
            '**Edit** opens **Edit draft**, where you can change **To**, **Subject** and **Message**, then click **Save** or **Send now**.',
            'The bin deletes the draft.',
          ] },
          { img: img('how-to-use-email', '12-drafts.jpg', 1280, 1010, 'The Drafts tab with the Edit button and the delete button of a draft marked') },
        ],
      },
      {
        title: 'Failed',
        body: [
          { p: 'An email lands on the **Failed** tab when it could not be sent. Click a row to see why.' },
          { ol: [
            'The red box holds the reason your mail provider gave.',
          ] },
          { img: img('how-to-use-email', '13-failed-reason.jpg', 1280, 726, 'A failed email opened, with the reason from the mail provider in a red box marked') },
          { ol: [
            '**Retry** tries to send it again right away.',
            'The bin deletes it.',
          ] },
          { img: img('how-to-use-email', '14-failed.jpg', 1280, 1051, 'The Failed tab with the Retry button and the delete button marked') },
        ],
      },
      {
        title: 'Templates',
        body: [
          { ol: [
            '**New template** makes an email template without leaving the page.',
            '**Template library** opens the full Templates page, which also has text message templates.',
            'Click a row to edit that template. The bin on the right deletes it.',
          ] },
          { img: img('how-to-use-email', '15-templates-tab.jpg', 1280, 1210, 'The Templates tab of the Email page with New template, Template library and a template row marked') },
        ],
      },
      {
        title: 'Mailboxes',
        body: [
          { ol: [
            '**Connect mailbox** adds a mailbox.',
            'Each connected mailbox has a card with its status, what it sent today, its limits and its reply detection.',
          ] },
          { img: img('how-to-use-email', '16-mailboxes-tab.jpg', 1280, 1810, 'The Mailboxes tab with the Connect mailbox button and a connected mailbox card marked') },
          { p: 'Every button on this tab is explained in [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
        ],
      },
      {
        title: 'Suppression',
        body: [
          { p: 'This tab holds your **Do-not-email list**. Addresses on it are never emailed.' },
          { ol: [
            'Type an address and click **Add**.',
            'The list shows each address, why it is there (**Manual**, **Unsubscribed** or **Bounced**) and when it was added.',
          ] },
          { img: img('how-to-use-email', '17-suppression-tab.jpg', 1280, 1387, 'The Suppression tab with the add form and the do-not-email list marked') },
          { p: 'More in [How to manage unsubscribes and your do-not-email list](/help/how-to-manage-your-do-not-email-list).' },
        ],
      },
      {
        title: 'Signature',
        body: [
          { ol: [
            '**Email signature** is added at the end of every email you send. To put it somewhere else in one email, write {{signature}} at that spot.',
            '**Mailing address** is printed small at the bottom of every email, above the unsubscribe link. US law (CAN-SPAM) requires a physical postal address in sales emails. A PO box works.',
            'Click **Save signature**.',
          ] },
          { img: img('how-to-use-email', '18-signature-tab.jpg', 1280, 1285, 'The Signature tab with the Email signature box, the Mailing address box and the Save signature button marked') },
        ],
      },
    ],
    goodToKnow: [
      'Your plan has a daily email limit, and each mailbox has its own daily limit and a pause between sends. When a limit is reached, waiting emails stay on **Scheduled** and go out when there is room again. See **Billing** in the app or [the pricing page](/pricing).',
      'A scheduled email that your mail provider refuses is tried up to three times, then it moves to **Failed**.',
      'Every email carries an unsubscribe link. An address on your do-not-email list, or a carrier marked **Do not email**, cannot be emailed: the app tells you why.',
      'You can delete drafts and failed emails. Sent and scheduled emails are kept for your records. Cancel a scheduled email if you do not want it to go out.',
      'To attach files, open the composer from a carrier’s page or a load’s page. There you can attach documents already stored on that carrier or load: up to 5 files and 10 MB per email.',
      'Emails you send to a carrier also show on that carrier’s page.',
    ],
    related: ['how-to-connect-your-mailbox', 'how-to-use-templates', 'how-to-use-merge-fields', 'how-to-detect-replies-and-bounces', 'how-to-use-sequences'],
  },
  {
    slug: 'how-to-connect-your-mailbox',
    group: 'start',
    title: 'How to connect your mailbox',
    description: 'Connect your own mailbox to DispatchDesk with Google or Microsoft sign-in or an app password, then set sending limits and the default sender.',
    published: '2026-12-23',
    updated: '2026-12-23',
    feature: 'email',
    appPath: '/app/email',
    appLabel: 'Open Email',
    intro: 'DispatchDesk sends email from your own mailbox, so carriers and brokers see your address and answer to you. Connect a mailbox once, and the composer, sequences and bulk email can use it.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Mailboxes tab',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Email**.' },
          { ol: [
            'Click the **Mailboxes** tab.',
            '**Connect mailbox** opens the full list of ways to connect.',
            '**Continue with Google** connects a Gmail or Google Workspace mailbox with one sign-in.',
            '**Continue with Microsoft** connects an Outlook.com or Microsoft 365 mailbox with one sign-in.',
            '**Other provider** is for every other mailbox, and for Gmail with an app password.',
          ] },
          { img: img('how-to-connect-your-mailbox', '01-mailboxes-tab.jpg', 1280, 1093, 'The Mailboxes tab with Connect mailbox, Continue with Google, Continue with Microsoft and Other provider marked') },
        ],
      },
      {
        title: 'Choose how to connect',
        body: [
          { p: 'Click **Connect mailbox**. The window has two parts.' },
          { ol: [
            '**Sign in with your provider**: one click, then you sign in on the Google or Microsoft page and allow DispatchDesk to send mail. No password is typed into DispatchDesk.',
            '**Connect with an app password or SMTP**: pick your provider, then enter your address and an app password. The choices are **Gmail (app password)**, **Outlook / Microsoft 365 (SMTP)**, **Yahoo Mail**, **AOL Mail**, **Zoho Mail**, **iCloud Mail**, **Hostinger email**, **GoDaddy Workspace email**, **Fastmail** and **Other SMTP server**.',
          ] },
          { img: img('how-to-connect-your-mailbox', '02-connect-a-mailbox.jpg', 1280, 1065, 'The Connect mailbox window with the sign-in buttons and the list of app password providers marked') },
          { p: 'Which one to choose depends on what you want to send:' },
          { ul: [
            'A Gmail mailbox connected with **Continue with Google** sends one-to-one email only. Sequence emails, bulk email and truck posts never go out through it. This follows the rules Google sets for Gmail.',
            'A Gmail mailbox connected with **Gmail (app password)** can send everything: one-to-one email, sequences, bulk email and truck posts.',
            'A mailbox connected with **Continue with Microsoft** can send everything too.',
            'Replies and bounces are detected for a mailbox connected with an app password, with **Detect replies and bounces** turned on. A mailbox connected with **Continue with Microsoft** can detect them too, after you allow Microsoft to let DispatchDesk read mail. A **Continue with Google** mailbox cannot.',
          ] },
          { note: 'If you plan to run sequences from Gmail, connect it with **Gmail (app password)**.' },
        ],
      },
      {
        title: 'Connect with an app password',
        body: [
          { p: 'Click your provider, for example **Gmail (app password)**. An app password is a separate password that your mail provider makes for one app. It is not the password you sign in with.' },
          { ol: [
            'The steps to get an app password from this provider.',
            '**Official instructions** opens the provider’s own help page.',
            '**Email address**: the mailbox you want to send from.',
            '**App password**: paste the app password here. It is stored encrypted.',
            '**Sender name** is the name recipients see. Leave it empty to use your own name. **Label** is the name of this mailbox inside DispatchDesk.',
            '**All providers** goes back to the list.',
          ] },
          { img: img('how-to-connect-your-mailbox', '03-app-password-form.jpg', 1280, 1129, 'The Connect Gmail (app password) form with the provider steps, Official instructions, Email address, App password, Sender name and Label marked') },
        ],
      },
      {
        title: 'Check the server and sending settings',
        body: [
          { p: 'For the listed providers the server settings are filled in for you. Click **Server and sending settings** to see or change them. For **Other SMTP server** you type them yourself: your mail provider or host gives you these values.' },
          { ol: [
            '**SMTP server**, **Port** and **Security** say where the mail is handed over. **Username** is only needed when it differs from the email address. **Emails per day** and **Seconds between sends** are the limits of this mailbox.',
            '**Detect replies and bounces** is optional. See [How to detect replies and bounces](/help/how-to-detect-replies-and-bounces).',
            '**Test connection** checks the address and password with your mail server without saving anything.',
            '**Connect mailbox** checks the sign-in once more and saves the mailbox.',
          ] },
          { img: img('how-to-connect-your-mailbox', '04-server-and-sending-settings.jpg', 1280, 1430, 'The connect form with Server and sending settings open, the Detect replies and bounces box, Test connection and Connect mailbox marked') },
          { p: 'If the mail server refuses the sign-in, the mailbox is not saved and the form shows the reason. The most common causes are a normal password in place of an app password, or a typing mistake in the address.' },
        ],
      },
      {
        title: 'Read the mailbox card',
        body: [
          { p: 'Every connected mailbox gets a card on the **Mailboxes** tab.' },
          { ol: [
            'The status: **Connected**, **Needs attention** when the last send or test failed, or **Disconnected**.',
            '**Sent today** next to the daily limit of this mailbox, the pause **Between sends**, and the **Last send**.',
            'Reply and bounce detection for this mailbox, with a **Settings** or **Set up** button.',
            '**Default sender**: the mailbox used when you do not pick one. On another card the switch reads **Make default**.',
            '**Send test** sends a short test email from this mailbox to your own sign-in address.',
            '**Limits** opens the sending limits.',
            '**Disconnect** erases the stored password or sign-in for this mailbox.',
          ] },
          { img: img('how-to-connect-your-mailbox', '05-mailbox-card.jpg', 884, 694, 'A connected mailbox card with the status, the sending numbers, reply detection, Default sender, Send test, Limits and Disconnect marked') },
          { ul: [
            'The first mailbox you connect becomes the default sender.',
            'When a mailbox needs attention or is disconnected, a **Reconnect** button takes the place of the default switch. Click it to sign in again or to enter a new app password.',
            'After **Disconnect**, the card stays and the button reads **Remove**. **Remove** deletes the mailbox entry. Your sent history is kept.',
            'Scheduled emails of a disconnected mailbox go out through another connected mailbox.',
          ] },
        ],
      },
      {
        title: 'Set the sending limits',
        body: [
          { p: 'Click **Limits** on a mailbox card.' },
          { ol: [
            '**Label**: the name of the mailbox in the **From** list.',
            '**Daily limit**: the most emails this mailbox sends in one day, from 1 to 5000.',
            '**Cooldown between sends (seconds)**: the pause after each email, from 0 to 3600 seconds.',
            'Click **Save**.',
          ] },
          { img: img('how-to-connect-your-mailbox', '06-sending-limits.jpg', 960, 804, 'The Sending limits window with Label, Daily limit, Cooldown between sends and Save marked') },
          { p: 'The daily email limit of your plan applies on top of the mailbox limit. Mail providers have their own limits as well, so a low daily limit and a pause between sends keep a new mailbox out of trouble. When a limit is reached, waiting emails stay scheduled and go out when there is room again.' },
        ],
      },
      {
        title: 'Know what a Google sign-in mailbox can do',
        body: [
          { p: 'A mailbox connected with **Continue with Google** has two notes on its card.' },
          { ol: [
            'It sends one-to-one email only. Sequences, bulk email and truck posts go through another mailbox.',
            'Reply detection is not available for it. **Why** explains that this needs an app-password connection.',
          ] },
          { img: img('how-to-connect-your-mailbox', '07-google-one-click-mailbox.jpg', 884, 782, 'A mailbox connected with Google sign-in, with the one-to-one email note and the reply detection note marked') },
          { p: 'You can keep such a mailbox for single emails and connect a second mailbox with an app password for sequences. If the Google sign-in mailbox is your only one, sequence emails, bulk email and truck posts are not sent.' },
        ],
      },
    ],
    goodToKnow: [
      'DispatchDesk never asks for the password you sign in to your mailbox with. Use the provider sign-in or an app password.',
      'App passwords and sign-in tokens are stored encrypted. **Disconnect** erases them.',
      'You can connect several mailboxes and choose one in the **From** list of the composer. **Default mailbox** uses the default sender.',
      'To write your first email, see [How to use Email](/help/how-to-use-email).',
    ],
    related: ['how-to-use-email', 'how-to-detect-replies-and-bounces', 'how-to-manage-your-do-not-email-list', 'how-to-use-sequences'],
  },
  {
    slug: 'how-to-detect-replies-and-bounces',
    group: 'outreach',
    title: 'How to detect replies and bounces',
    description: 'Turn on reply and bounce detection for an app-password mailbox in DispatchDesk, see what a reply or a bounce changes, and mark replies by hand.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/email',
    appLabel: 'Open Email',
    intro: 'With reply detection on, DispatchDesk reads new messages in your inbox every few minutes. A reply from a carrier stops its sequence and gives you a follow-up. A bounced email puts the address on your do-not-email list.',
    lead: LEAD,
    steps: [
      {
        title: 'Turn it on when you connect a mailbox',
        body: [
          { p: 'Detection works for mailboxes connected with an app password. A mailbox connected with **Continue with Microsoft** can also detect replies: open the reply detection row on its card, click **Turn on with Microsoft** and allow DispatchDesk to read mail. For an app-password mailbox, in the connect form, below the address and password:' },
          { ol: [
            'Turn on **Detect replies and bounces**.',
            '**IMAP server** is filled in for the listed providers. For another provider, type the IMAP server your mail host gives you.',
            '**Security**: leave **SSL/TLS (port 993)** unless your mail host says otherwise.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '01-turn-on-when-connecting.jpg', 1280, 1244, 'The connect form for a Gmail app password mailbox with the Detect replies and bounces switch, IMAP server and Security marked') },
          { p: 'The inbox is read with the same address and app password as sending. For the connect form itself, see [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
        ],
      },
      {
        title: 'Turn it on for a mailbox you already connected',
        body: [
          { p: 'Go to **Email**, then the **Mailboxes** tab. Each card has a row for reply detection.' },
          { ol: [
            '**Reply and bounce detection is off**: click **Set up**.',
            'A mailbox with detection on shows when its inbox was last checked. **Settings** opens the same window.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '02-mailbox-cards.jpg', 1280, 504, 'Two mailbox cards, one with reply detection off and a Set up button, one with the inbox checked and a Settings button') },
          { p: 'The **Replies and bounces** window opens.' },
          { ol: [
            'Turn on **Detect replies and bounces**.',
            'Check the **IMAP server**.',
            'Check **Security**.',
            '**Test connection** signs in to the inbox once and tells you if it worked. Nothing is saved.',
            'Click **Save**.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '03-replies-and-bounces-settings.jpg', 1216, 942, 'The Replies and bounces window with the switch, IMAP server, Security, Test connection and Save marked') },
          { note: 'Some providers need IMAP access turned on in their own settings first. When that is the case, a note under the fields tells you.' },
        ],
      },
      {
        title: 'Check that it works',
        body: [
          { p: 'Open **Settings** on the mailbox card again after a few minutes.' },
          { ol: [
            '**Last checked** is the last time the inbox was read. **Status** is **Working**, **Waiting for the first check**, or **Error** with the reason from your mail server.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '04-detection-status.jpg', 1216, 1006, 'The Replies and bounces window with the Last checked time and the Working status marked') },
          { ul: [
            'Each mailbox is checked about every five minutes.',
            'Only mailboxes that sent an email in the last 14 days are checked. A quiet mailbox is checked again after its next send.',
            'The first check looks at the newest 50 messages in the inbox. Older mail is not read.',
            'Nothing in your inbox is marked as read, moved or deleted, and nothing is sent from the inbox.',
          ] },
        ],
      },
      {
        title: 'What happens when a carrier replies',
        body: [
          { p: 'When a reply to one of your emails arrives:' },
          { ul: [
            'The email is marked **Replied**.',
            'Every sequence that carrier is in stops, so no more automatic emails go out to someone who answered.',
            'A follow-up named **Reply from** with the sender is created for you, and you get a notification.',
            'The reply is logged on the carrier’s page.',
          ] },
          { ol: [
            'Click the **Replies** tab to see every answered email, newest answer first.',
            'The **Status** column shows **Sent** and **Replied**.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '05-replies-tab.jpg', 1280, 1111, 'The Replies tab of the Email page with the tab and the Sent and Replied badges of an answered email marked') },
          { p: 'The reply text stays in your mailbox. Read and answer it there, or write back from the carrier’s page. An automatic answer, such as an out-of-office message, is only logged on the carrier: it does not stop a sequence.' },
        ],
      },
      {
        title: 'What happens when an email bounces',
        body: [
          { p: 'A bounce is a notice from a mail server that your email could not be delivered. Open a bounced email from the **Sent** tab:' },
          { ol: [
            'The **Bounced** badge.',
            'When it bounced and the reason the mail server gave.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '06-bounced-email.jpg', 1280, 654, 'A sent email opened, with the Bounced badge and the bounce time and reason marked') },
          { p: 'A bounce also does this:' },
          { ul: [
            'The address is added to your do-not-email list with the reason **Bounced**.',
            'Carriers with that address are marked **Do not email**.',
            'Scheduled emails to that address are canceled, and the sequences of those carriers stop.',
            'You get a notification with the reason.',
          ] },
          { p: 'If the address was only mistyped, fix it on the carrier and take it off the list. See [How to manage unsubscribes and your do-not-email list](/help/how-to-manage-your-do-not-email-list).' },
        ],
      },
      {
        title: 'Mark a reply by hand',
        body: [
          { p: 'Use this when detection is off for the mailbox, or when the carrier answered another way, for example by phone. On the **Sent** tab, click the email.' },
          { ol: [
            'Click **Mark replied**.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '07-mark-replied.jpg', 1280, 846, 'A sent email opened with the Mark replied button at the bottom right marked') },
          { p: 'The result is the same as a detected reply: the email shows on the **Replies** tab, the carrier’s sequences stop and a follow-up is created.' },
        ],
      },
      {
        title: 'Mailboxes that cannot detect replies',
        body: [
          { p: 'A Gmail mailbox connected with **Continue with Google** can only send. On its card the reply detection row has a **Why** button.' },
          { ol: [
            'The window explains that you need to connect this mailbox with an app password to detect replies and bounces.',
          ] },
          { img: img('how-to-detect-replies-and-bounces', '08-google-one-click-cannot-detect.jpg', 1216, 386, 'The Replies and bounces window of a Google sign-in mailbox with the note that it can only send mail marked') },
          { p: 'To get detection for that address, connect it again with **Gmail (app password)** and turn on **Detect replies and bounces**. For such a mailbox you can still use **Mark replied**.' },
        ],
      },
    ],
    goodToKnow: [
      'A message counts as a reply when it answers one of your DispatchDesk emails, when it comes from a carrier or broker address you emailed in the last 30 days, or when it comes from a carrier in a running sequence. Other mail is ignored.',
      'If you use Google Voice with the same Gmail address, its missed call, voicemail and text notices are logged on the carrier with that phone number.',
      'To turn detection off, open **Settings** on the mailbox card, turn the switch off and click **Save**.',
      'Disconnecting a mailbox also turns its detection off.',
      'Detection needs the mailbox password to stay valid. If you change the app password at your provider, reconnect the mailbox.',
    ],
    related: ['how-to-connect-your-mailbox', 'how-to-use-email', 'how-to-manage-your-do-not-email-list', 'how-to-use-sequences'],
  },
  {
    slug: 'how-to-approve-ai-written-emails',
    group: 'outreach',
    title: 'How to approve AI-written emails',
    description: 'Review, edit, approve or reject the emails AI wrote for your sequences in DispatchDesk, one at a time or several together. With screenshots.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/email',
    appLabel: 'Open Email',
    intro: 'When AI writes an email for you, it can wait for your OK before it goes out. Those emails sit on the **Needs approval** tab of the Email page. Nothing there is sent until you approve it.',
    lead: LEAD,
    steps: [
      {
        title: 'Know which emails wait for approval',
        body: [
          { p: 'An email lands on **Needs approval** in these cases:' },
          { ul: [
            'A sequence email step is set to **AI writes, I approve**. Every email of that step waits for you.',
            'A step is set to **AI writes and sends**, but the AI mentioned a figure, such as a rate or a percentage, that is not in your brief or on the carrier record. The email is held so you can check it.',
            'The AI could not write the email and the step has no text of its own. The email waits for you to write it.',
            'AI wrote an email in a rate negotiation that is set to ask for your approval.',
          ] },
          { p: 'To set up AI steps in a sequence, see [How to use Sequences](/help/how-to-use-sequences).' },
        ],
      },
      {
        title: 'Open Needs approval',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Email**.' },
          { ol: [
            'Click **Needs approval**. The number on the tab is how many emails are waiting.',
            'The **Status** column tells you what each email needs: **Ready**, **Check figures**, **Needs writing** or **Sequence ended**.',
            '**Review** opens the email. A click on the row does the same.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '01-needs-approval-tab.jpg', 1280, 1200, 'The Needs approval tab with the tab, the Status column and a Review button marked') },
          { p: 'The other columns show who the email is **To**, its **Subject** with an **AI** badge when AI wrote it, the sequence it comes **From**, and how long it has been **Waiting**. The oldest email is at the top.' },
        ],
      },
      {
        title: 'Review, edit and approve one email',
        body: [
          { ol: [
            'The details: who wrote it, the recipient, the carrier, the sequence, the mailbox it goes out from and how long it has waited.',
            '**Subject**: change it if you want.',
            '**Message**: read every line, and change what you want. Your signature and the unsubscribe link are already handled.',
            '**Approve & send** saves your changes and sends the email.',
            '**Reject** stops the email.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '02-review-email.jpg', 1280, 1118, 'The Review email window with the details, Subject, Message, Approve & send and Reject marked') },
          { p: 'After **Approve & send** the app says **Approved. It goes out within a minute, within your mailbox limits.** The email moves to **Scheduled** and then to **Sent**.' },
        ],
      },
      {
        title: 'Reject an email',
        body: [
          { p: 'Click **Reject** in the **Review email** window. The app asks you to confirm.' },
          { ol: [
            'For a sequence email, a rejection does more than drop this one email: the carrier leaves the sequence, and its other emails waiting for approval are canceled too.',
            'Click **Reject** to confirm, or **Cancel** to go back.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '03-reject.jpg', 960, 520, 'The Reject this email question with the explanation and the red Reject button marked') },
          { note: 'To keep the carrier in the sequence, do not reject. Edit the email and approve it.' },
        ],
      },
      {
        title: 'Check figures',
        body: [
          { p: 'An email with the status **Check figures** was written for a step that sends on its own, but the AI used a number the app could not find in your brief or on the carrier record.' },
          { ol: [
            'The yellow box names the figure.',
            'Find it in the **Message**. Correct it or take it out, then click **Approve & send**. If the figure is right, approve the email as it is.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '04-check-figures.jpg', 1280, 1196, 'A held email with the yellow note that names a figure the AI wrote and the Message box marked') },
          { p: 'To avoid this, put the figures you want the AI to use, such as your fee, into the brief of the sequence step.' },
        ],
      },
      {
        title: 'Needs writing',
        body: [
          { p: '**Needs writing** means the AI could not write the email, for example because the AI usage limit was reached.' },
          { ol: [
            'The yellow box gives the reason.',
            'The **Message** holds your brief for the AI, not an email. Replace it with the email you want to send.',
            '**Approve & send** stays off until you change the text.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '05-needs-writing.jpg', 1280, 1225, 'An email the AI could not write, with the reason, the brief in the Message box and the disabled Approve & send button marked') },
          { p: 'If the sequence step has its own subject and message next to the AI brief, that text is sent when the AI fails, and nothing waits here.' },
        ],
      },
      {
        title: 'Sequence ended',
        body: [
          { p: '**Sequence ended** means the carrier is no longer in the sequence, for example because it replied while the email was waiting.' },
          { ol: [
            'The red box gives the reason. This email cannot be sent.',
            'Click **Reject** to clear it from the list. To write to the carrier anyway, write a new email.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '06-sequence-ended.jpg', 1280, 1196, 'A waiting email whose sequence ended, with the red note and the Reject button marked') },
        ],
      },
      {
        title: 'Approve several emails together',
        body: [
          { ol: [
            'Tick the emails you have read. The box in the header row ticks all of them.',
            'Click **Approve selected**. The number of ticked emails shows in the button.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '07-approve-selected.jpg', 1280, 1200, 'The Needs approval list with two emails ticked and the Approve selected button marked') },
          { ol: [
            'Click **Approve & send** to confirm.',
          ] },
          { img: img('how-to-approve-ai-written-emails', '08-approve-selected-confirm.jpg', 960, 440, 'The Approve and send 2 emails question with the Approve & send button marked') },
          { p: 'Emails approved this way go out as they are, without edits. Emails that need writing, emails whose sequence ended, and emails to an address on your do-not-email list are left in the list, and the app tells you how many were not approved and why. You can approve up to 100 emails in one go.' },
        ],
      },
    ],
    goodToKnow: [
      'Approved emails count toward the daily email limit of your plan and of the mailbox. When your plan limit for the day is reached, the rest stay on **Needs approval**.',
      'You need a connected mailbox to approve. See [How to connect your mailbox](/help/how-to-connect-your-mailbox).',
      'Merge fields you type while you edit, such as {{first_name}}, are filled in when you approve. See [How to use merge fields](/help/how-to-use-merge-fields).',
      'Each approval is logged on the carrier’s page.',
      'The sequence does not wait for your approval. The carrier moves to its next step on schedule while an email waits here, so approve or reject waiting emails soon.',
    ],
    related: ['how-to-use-sequences', 'how-to-use-email', 'how-to-use-the-ai-dispatcher', 'how-to-use-merge-fields'],
  },
  {
    slug: 'how-to-manage-your-do-not-email-list',
    group: 'outreach',
    title: 'How to manage unsubscribes and your do-not-email list',
    description: 'See who unsubscribed or bounced, add or remove addresses on your do-not-email list in DispatchDesk, and mark one carrier as Do not email.',
    published: '2026-12-23',
    updated: '2026-12-27',
    appPath: '/app/email',
    appLabel: 'Open Email',
    intro: 'Your do-not-email list holds every address that must not get email from you. People land on it when they unsubscribe, when their address bounces, or when you add them yourself. DispatchDesk refuses to email an address on the list.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the list',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Email**.' },
          { ol: [
            'Click the **Suppression** tab. On a narrow screen, scroll the row of tabs to the right to find it.',
            'The **Do-not-email list**: each address, with the newest at the top, and when it was **Added**.',
            'The **Reason** column says how the address got here: **Unsubscribed**, **Bounced** or **Manual**.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '01-do-not-email-list.jpg', 1280, 1132, 'The Suppression tab of the Email page with the tab, the do-not-email list and the Reason column marked') },
          { ul: [
            '**Unsubscribed**: the person clicked the unsubscribe link in one of your emails.',
            '**Bounced**: reply and bounce detection saw that the address does not accept mail. See [How to detect replies and bounces](/help/how-to-detect-replies-and-bounces).',
            '**Manual**: you added the address yourself.',
          ] },
        ],
      },
      {
        title: 'Add an address yourself',
        body: [
          { p: 'Do this when someone asks you by phone or in a reply to stop emailing them.' },
          { ol: [
            'Type the address in the box.',
            'Click **Add**.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '02-add-an-address.jpg', 1280, 1387, 'The do-not-email list with an address typed into the box and the Add button marked') },
          { p: 'The address is added with the reason **Manual**. At the same moment your carriers with that email address are marked **Do not email**, and scheduled emails to the address are canceled.' },
        ],
      },
      {
        title: 'Find or remove an address',
        body: [
          { ol: [
            'Type part of an address in **Search**.',
            'The bin removes the address from the list. There is no confirm step.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '03-search-and-remove.jpg', 1280, 1079, 'The do-not-email list filtered with the Search box, with the remove button of the one result marked') },
          { note: 'Removing an address does not clear **Do not email** on the carrier. Until you turn that switch off on the carrier’s page, the carrier still cannot be emailed.' },
          { p: 'Only remove someone who unsubscribed when that person asked you to email them again.' },
        ],
      },
      {
        title: 'Mark one carrier as Do not email',
        body: [
          { p: 'Each carrier has its own switch. In the left menu, click **Carrier list**, then click the carrier to open its page.' },
          { ol: [
            'A red **Do not email** badge under the carrier’s name shows that email is blocked.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '04-carrier-do-not-email.jpg', 1280, 485, 'The top of a carrier page with the red Do not email badge under the carrier name marked') },
          { p: 'Scroll down on the **Overview** tab to the **Pipeline** card.' },
          { ol: [
            'Turn **Do not email** on or off.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '04b-do-not-email-switch.jpg', 800, 706, 'The Pipeline card of a carrier page with the Do not email switch turned on and marked') },
          { p: 'The switch blocks email to this carrier from the composer, from sequences and from bulk email. It does not put the address on the do-not-email list, so use it for a carrier you want to leave alone for now.' },
        ],
      },
      {
        title: 'What the recipient sees',
        body: [
          { p: 'Every email you send from DispatchDesk ends with an unsubscribe link. A click on it opens this page.' },
          { ol: [
            'The recipient clicks **Unsubscribe** to confirm.',
          ] },
          { img: img('how-to-manage-your-do-not-email-list', '05-unsubscribe-page.jpg', 992, 612, 'The public Unsubscribe page that names the sender and the address, with the Unsubscribe button marked') },
          { p: 'The page then says **You’re unsubscribed**. On your side:' },
          { ul: [
            'The address is added to your list with the reason **Unsubscribed**.',
            'Your carriers with that address are marked **Do not email**.',
            'Scheduled emails to the address are canceled.',
            'Sequences that are running for those carriers stop.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'When you try to email a blocked address, the app refuses and tells you why: the address is on your do-not-email list, or the carrier is marked do-not-email.',
      'The list is your own. An unsubscribe stops email from you, the sender named on the page.',
      'You cannot switch the unsubscribe link off. Together with your mailing address it keeps your sales email in line with the US CAN-SPAM rules. Set the mailing address on the **Signature** tab, see [How to use Email](/help/how-to-use-email).',
      'Addresses are stored in lower case, and adding the same address twice keeps the first entry and its reason.',
    ],
    related: ['how-to-use-email', 'how-to-detect-replies-and-bounces', 'how-to-connect-your-mailbox', 'how-to-use-sequences'],
  },
  {
    slug: 'how-to-use-templates',
    group: 'outreach',
    title: 'How to use Templates',
    description: 'Build a library of email and text message templates in DispatchDesk: starter packs, the editor, merge fields, preview, search, duplicate and delete.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/templates',
    appLabel: 'Open Templates',
    intro: 'A template is a message you write once and use many times. The Templates page keeps your email templates and your text message templates. Merge fields fill in the carrier, the load and your own details each time you use one.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Templates',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Templates**.' },
          { ol: [
            'Two tabs: **Email** and **Text messages**. The number is how many templates each one holds.',
            'The starter pack button. It reads **Add starter templates** before you add the pack, **Add N missing starters** when some are missing, and **Starter pack added** when you have them all.',
            '**New email template** opens an empty editor.',
            'Search, category and sort order for the list.',
            'Each template is a card. Click a card to edit it.',
          ] },
          { img: img('how-to-use-templates', '01-templates-page.jpg', 1280, 956, 'The Templates page with the Email and Text messages tabs, the starter pack button, New email template, the filters and a template card marked') },
          { p: 'The starter pack is a set of ready-made templates for carrier outreach, follow-ups, onboarding, broker requests, detention, TONU, POD and invoices. Add it, then edit the wording so it sounds like you. Adding it twice does not make doubles.' },
        ],
      },
      {
        title: 'Read a template card',
        body: [
          { ol: [
            'The name of the template. Below it are the subject and the first lines of the message.',
            'The category: **Carrier**, **Broker**, **Driver**, **Follow-up** or **Other**.',
            'How many times you used it and when you last did. **starter** marks a template from the starter pack.',
            'The pencil opens the editor.',
            'The two sheets make a copy, with **(copy)** at the end of the name. Use it to make a second version of a template.',
            'The bin deletes the template.',
          ] },
          { img: img('how-to-use-templates', '02-template-card.jpg', 1280, 472, 'One template card with its name, category badge, use count and the edit, duplicate and delete buttons marked') },
        ],
      },
      {
        title: 'Search, filter and sort',
        body: [
          { ol: [
            '**Search name or wording** looks in the name, the subject and the message.',
            'The category list shows one category. **All categories** shows everything.',
            'The sort order: **Most used**, **Recently used** or **Name**.',
          ] },
          { img: img('how-to-use-templates', '03-search-and-filters.jpg', 1280, 682, 'The template list narrowed with a search word, the Follow-up category and the Name sort order') },
        ],
      },
      {
        title: 'Write an email template',
        body: [
          { p: 'Click **New email template**.' },
          { ol: [
            '**Name**: what you will look for in the template picker. Recipients never see it.',
            '**Category**: the group the template belongs to.',
            '**Subject**: the subject line. Merge fields work here too.',
            '**Message**: the text. Your signature and an unsubscribe link are added when the email is sent, so leave them out.',
            'Click a merge field to insert it where your cursor was, in the subject or the message. The groups are **Carrier or broker**, **You**, **Load** and **Invoice**.',
            'Click **Create template**.',
          ] },
          { img: img('how-to-use-templates', '04-new-email-template.jpg', 1280, 1664, 'The New email template editor with Name, Category, Subject, Message, the merge field buttons and Create template marked') },
          { p: 'What each merge field stands for is listed in [How to use merge fields](/help/how-to-use-merge-fields). To place your signature somewhere other than the end, write {{signature}} at that spot.' },
        ],
      },
      {
        title: 'Preview a template',
        body: [
          { ol: [
            'Click the **Preview** tab in the editor.',
            '**Sample data** fills the merge fields with a made-up carrier. Your own name, phone and email are real where you have them.',
            'The subject, the message and your signature, the way a recipient would get them.',
          ] },
          { img: img('how-to-use-templates', '05-preview-sample-data.jpg', 1280, 906, 'The Preview tab of the template editor with Sample data chosen and the filled-in email marked') },
          { p: 'To see the template with a real carrier from your list:' },
          { ol: [
            'Click **A carrier**.',
            'Search for the carrier and pick it. The cross lets you pick another one.',
            'The same template with that carrier’s details.',
          ] },
          { img: img('how-to-use-templates', '06-preview-a-carrier.jpg', 1280, 865, 'The Preview tab with A carrier chosen, a carrier picked and the email filled with that carrier’s details') },
          { ul: [
            'A yellow line **Not a merge field** names a field with a spelling mistake.',
            'A yellow line **This carrier has no value for** names fields this carrier cannot fill. Load and invoice fields fill in when you use the template from a load or an invoice.',
            'The preview saves nothing. **Unsaved changes** at the bottom reminds you to click **Create template** or **Save template**.',
          ] },
        ],
      },
      {
        title: 'Delete a template',
        body: [
          { p: 'Click the bin on a card. The app asks first.' },
          { ol: [
            'The question tells you what happens. Messages already sent are not affected.',
            'Click **Delete**.',
          ] },
          { img: img('how-to-use-templates', '07-delete-template.jpg', 1016, 496, 'The Delete template question with the explanation and the red Delete button marked') },
          { note: 'When sequence steps use the email template, the question says how many. A step that has no subject and message of its own will then have nothing to send, so change those steps first. See [How to use Sequences](/help/how-to-use-sequences).' },
        ],
      },
      {
        title: 'Text message templates',
        body: [
          { ol: [
            'Click the **Text messages** tab.',
            'DispatchDesk never sends texts. A template is copied and opened in Google Voice or your messaging app, and you press Send there.',
            '**New text template** opens the editor. This tab has its own starter pack too.',
          ] },
          { img: img('how-to-use-templates', '08-text-messages.jpg', 1280, 883, 'The Text messages tab with the tab, the note that DispatchDesk never sends texts and New text template marked') },
          { p: 'Click a card to edit a text template.' },
          { ol: [
            '**Message**: a text template has no subject and no signature.',
            'The counter shows the length and about how many texts it takes. Merge fields change the final length.',
            'The merge fields you can insert.',
            '**Save template** turns on after you change something.',
          ] },
          { img: img('how-to-use-templates', '09-edit-text-template.jpg', 1280, 1268, 'The Edit text template window with the Message box, the character counter, the merge field buttons and Save template marked') },
          { p: 'A text template can be up to 1,000 characters long. Keep texts short: one or two sentences read best on a phone.' },
        ],
      },
      {
        title: 'Use a template',
        body: [
          { p: 'Templates show up wherever you write a message:' },
          { ul: [
            'In the email composer, click **Insert template**. See [How to use Email](/help/how-to-use-email).',
            'In bulk email and in sequence email steps you pick an email template the same way.',
            'In the text message window of a carrier and in the dialer you pick a text template.',
          ] },
          { p: 'The picker fills in the message with the merge fields already replaced. You can still change the text before you send it. Each use adds one to the count on the card.' },
        ],
      },
    ],
    goodToKnow: [
      'Editing a template does not change emails that are already sent or scheduled.',
      'Templates are your own: each user has a separate library.',
      'Each of the two tabs can hold up to 500 templates.',
      'The **Templates** tab on the Email page shows the same email templates in a plain list.',
      'A merge field with no value goes out empty when the message is sent. Use **Preview** with a real carrier to catch that early.',
    ],
    related: ['how-to-use-merge-fields', 'how-to-use-email', 'how-to-use-sequences', 'how-to-approve-ai-written-emails'],
  },
  {
    slug: 'how-to-use-merge-fields',
    group: 'outreach',
    title: 'How to use merge fields',
    description: 'Every merge field DispatchDesk supports in emails, texts and templates, what each one fills in, and how to catch empty or misspelled fields.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/templates',
    appLabel: 'Open Templates',
    intro: 'A merge field is a placeholder in double curly brackets, such as {{first_name}} or {{company}}. When a message is used, DispatchDesk replaces it with the real value: the name of the carrier, the load number, your phone. One template then fits every carrier.',
    lead: LEAD,
    steps: [
      {
        title: 'Insert a merge field',
        body: [
          { p: 'You can type a merge field by hand anywhere you write an email, a text message or a template. In the template editor you can also click it. Go to **Templates** and open a template, or click **New email template**.' },
          { ol: [
            'Click in the **Subject** or the **Message** where the value should go, then click a field below. It is inserted where your cursor was.',
            '**Carrier or broker**: the company and person you are writing to.',
            '**You**: your own details.',
            '**Load**: details of one load.',
            '**Invoice**: details of one invoice.',
          ] },
          { img: img('how-to-use-merge-fields', '01-insert-a-merge-field.jpg', 1280, 1664, 'The template editor with a message that uses merge fields and the four groups of merge field buttons marked') },
          { p: 'The editor itself is explained in [How to use Templates](/help/how-to-use-templates).' },
        ],
      },
      {
        title: 'Fields for the carrier or broker',
        body: [
          { p: 'These are filled from the carrier or broker the message is for.' },
          { ul: [
            '{{company}}: the company name.',
            '{{first_name}}: the first name of the main contact. When no name is known it becomes the word "there", so "Hi {{first_name}}" reads "Hi there".',
            '{{contact_name}}: the full name of the main contact.',
            '{{mc}}: the MC number.',
            '{{dot}}: the USDOT number.',
            '{{city}}: the city.',
            '{{state}}: the state.',
            '{{equipment}}: the equipment types, for example dry van or reefer.',
          ] },
        ],
      },
      {
        title: 'Fields for you',
        body: [
          { ul: [
            '{{my_name}}: your name.',
            '{{my_first_name}}: your first name.',
            '{{my_company}}: your company. This is your team name, or the company name in **Settings**.',
            '{{my_phone}}: your phone number.',
            '{{my_email}}: the address of the mailbox the email goes out from. Without a mailbox it is your sign-in address.',
            '{{signature}}: your email signature, or your name when you have no signature. Email only. You only need it to move the signature: without it, the signature is added at the end.',
          ] },
        ],
      },
      {
        title: 'Fields for a load',
        body: [
          { p: 'These are filled when the message is written from a load, for example an email to the broker of that load.' },
          { ul: [
            '{{carrier_company}}: the carrier you dispatch for on this load.',
            '{{carrier_mc}}: that carrier’s MC number.',
            '{{carrier_dot}}: that carrier’s USDOT number.',
            '{{broker_company}}: the broker company.',
            '{{load_ref}}: the load or reference number.',
            '{{pickup_city}}: the pickup city and state.',
            '{{pickup_date}}: the pickup date and appointment.',
            '{{pickup_address}}: the pickup facility and address.',
            '{{delivery_city}}: the delivery city and state.',
            '{{delivery_date}}: the delivery date and appointment.',
            '{{delivery_address}}: the delivery facility and address.',
            '{{rate}}: the load rate.',
            '{{rate_per_mile}}: the rate per loaded mile.',
            '{{miles}}: the loaded miles.',
            '{{commodity}}: the commodity.',
            '{{weight}}: the weight.',
            '{{track_link}}: the tracking or location link. It is filled in places where such a link was just made.',
          ] },
        ],
      },
      {
        title: 'Fields for an invoice',
        body: [
          { p: 'These are filled when the message is written from an invoice.' },
          { ul: [
            '{{invoice_number}}: the invoice number.',
            '{{amount_due}}: the balance due.',
            '{{invoice_due_date}}: the due date.',
          ] },
        ],
      },
      {
        title: 'Check the result before you send',
        body: [
          { p: 'In the template editor, click **Preview**, then **A carrier**.' },
          { ol: [
            'Pick one of your carriers.',
            'The message with every field replaced by that carrier’s details and your own.',
          ] },
          { img: img('how-to-use-merge-fields', '02-filled-in-for-a-carrier.jpg', 1280, 865, 'The template preview for one carrier, with the carrier picker and the filled-in email marked') },
          { p: 'The email composer has a **Preview** too. It shows the email for the carrier, broker or load you opened the composer from.' },
        ],
      },
      {
        title: 'Fix the warnings',
        body: [
          { ol: [
            'Fields that could not be filled stay visible in the preview, in their curly brackets.',
            '**Not a merge field** means the name is not one DispatchDesk knows, most often a spelling mistake. Here {{frist_name}} should be {{first_name}}.',
            '**This carrier has no value for** lists real fields that have nothing to show. Here the load fields are empty, because a preview with a carrier has no load.',
          ] },
          { img: img('how-to-use-merge-fields', '03-warnings.jpg', 1280, 964, 'A template preview with a misspelled field and four load fields, and the two yellow warning lines marked') },
          { ul: [
            'A misspelled field is sent exactly as you typed it, curly brackets included. Always fix these.',
            'A real field with no value is left out when the message is sent, so the spot stays empty. The composer warns you first with **Some merge fields are not filled**.',
            'To fill a carrier field, add the missing detail on the carrier’s page. To fill {{my_phone}} or {{my_company}}, add it in **Settings**.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'Merge fields work in email subjects and messages, text message templates, sequence steps and call scripts.',
      'Capital letters and spaces inside the brackets do not matter: {{First_Name}} and {{ first_name }} both work.',
      'On the **Compose** tab of the Email page no carrier is chosen, so only the fields for you are filled there. Open the composer from a carrier’s page to fill the carrier fields.',
      'Some older names still work, for example {{sender_name}} for {{my_name}} and {{company_name}} for {{company}}. Use the names in this guide for new templates.',
      'Sample data in a template preview is made up and is never sent.',
    ],
    related: ['how-to-use-templates', 'how-to-use-email', 'how-to-use-sequences', 'how-to-approve-ai-written-emails'],
  },
  {
    slug: 'how-to-use-automations',
    group: 'outreach',
    title: 'How to use Automations',
    description: 'Set up rules in DispatchDesk that create follow-ups, start sequences, move stages, add tags or notify you. Every trigger and action explained.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/automations',
    appLabel: 'Open Automations',
    intro: 'An automation is a rule with two halves: when something happens to a carrier, then the app does one thing for you. Use rules for the small jobs you would otherwise forget, such as a follow-up for every new opportunity.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Automations',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **Automations**.' },
          { ol: [
            '**New automation** makes a rule.',
            'The **On** switch turns a rule on or off without deleting it.',
            'The **Rule** column describes each rule in one sentence.',
            '**Runs** counts how many times the rule ran. **Last run** shows when it last did.',
            'The pencil opens the rule. The bin deletes it. A click on the row opens the rule too.',
          ] },
          { img: img('how-to-use-automations', '01-automations-page.jpg', 1280, 935, 'The Automations page with New automation, the On switch, the Rule column, the Runs and Last run columns and the edit and delete buttons marked') },
        ],
      },
      {
        title: 'Make a rule',
        body: [
          { p: 'Click **New automation**.' },
          { ol: [
            '**Name**: a name for your own list.',
            '**When**: what sets the rule off.',
            'The detail of the trigger. Here it is the **Stage** the carrier moves to.',
            '**Then**: what the app does.',
            'The detail of the action. Here it is the **Follow-up note**.',
            '**Due after (days)**: how many days later the follow-up is due. It only shows for follow-ups.',
            '**Active**: turn it off to save the rule without running it yet.',
            'The gray box reads your rule back as a sentence. Check that it says what you mean.',
            'Click **Save**.',
          ] },
          { img: img('how-to-use-automations', '02-new-automation.jpg', 1208, 1172, 'The New automation window with Name, When, Stage, Then, Follow-up note, Due after, Active, the rule sentence and Save marked') },
        ],
      },
      {
        title: 'Choose when the rule runs',
        body: [
          { ol: [
            'Click **When**.',
            'Pick one of the three triggers.',
          ] },
          { img: img('how-to-use-automations', '03-when-choices.jpg', 1272, 1236, 'The When list open with its three choices: A carrier is added, A carrier moves to stage and A call is logged with outcome') },
          { ul: [
            '**A carrier is added**: runs when a carrier comes into your list, whether you add it by hand or save it from a lead search.',
            '**A carrier moves to stage**: runs when a carrier changes pipeline stage.',
            '**A call is logged with outcome**: runs when a call with that carrier is logged.',
          ] },
          { p: 'For **A carrier moves to stage**, choose the stage:' },
          { ol: [
            'Click **Stage**.',
            '**Any stage** runs on every stage change. The others are the stages of your pipeline: **All Leads**, **Prospecting**, **Sequence**, **Opportunities**, **Trials**, **Customers** and **Archived**.',
          ] },
          { img: img('how-to-use-automations', '04-stage-choices.jpg', 1272, 1236, 'The Stage list open with Any stage and the seven pipeline stages') },
          { p: 'For **A call is logged with outcome**, choose the outcome:' },
          { ol: [
            'Click **Outcome**.',
            '**Any outcome** runs after every logged call. The others are **No Answer**, **Busy**, **Voicemail**, **Interested**, **Not Interested**, **Call Back**, **Follow Up**, **Converted**, **Wrong Number** and **Do Not Call**. Scroll the list to see the last ones.',
          ] },
          { img: img('how-to-use-automations', '05-outcome-choices.jpg', 1272, 1236, 'The Outcome list open with Any outcome and the call outcomes') },
        ],
      },
      {
        title: 'Choose what the rule does',
        body: [
          { ol: [
            'Click **Then**.',
            'Pick one of the five actions. Each rule does one thing. For two things, make two rules with the same trigger.',
          ] },
          { img: img('how-to-use-automations', '06-then-choices.jpg', 1272, 1236, 'The Then list open with its five choices: Create a follow-up, Enroll in sequence, Move to stage, Add tag and Notify me') },
          { p: '**Create a follow-up** makes a call follow-up for the carrier, due after the number of days you set. The **Follow-up note** is what the follow-up says. Leave it empty and the note names the rule. The follow-up goes to the dispatcher the carrier is assigned to, or to you.' },
          { p: '**Enroll in sequence** starts one of your email sequences for the carrier.' },
          { ol: [
            '**Then** is set to **Enroll in sequence**.',
            '**Sequence**: pick the sequence. You need at least one, see [How to use Sequences](/help/how-to-use-sequences).',
            'The sentence names the sequence.',
          ] },
          { img: img('how-to-use-automations', '07-enroll-in-sequence.jpg', 1208, 988, 'A rule that enrolls a carrier in a sequence after an Interested call, with Then, Sequence and the rule sentence marked') },
          { p: '**Move to stage** moves the carrier in your pipeline.' },
          { ol: [
            '**Then** is set to **Move to stage**.',
            '**Target stage**: the stage the carrier moves to.',
            'The sentence names the stage.',
          ] },
          { img: img('how-to-use-automations', '08-move-to-stage.jpg', 1208, 988, 'A rule that moves a carrier to Opportunities after an Interested call, with Then, Target stage and the rule sentence marked') },
          { p: '**Add tag** puts a tag on the carrier. A tag that does not exist yet is made for you.' },
          { ol: [
            '**Then** is set to **Add tag**.',
            '**Tag**: up to 40 characters.',
            'The sentence shows the tag.',
          ] },
          { img: img('how-to-use-automations', '09-add-tag.jpg', 1208, 988, 'A rule that adds the tag hot lead after an Interested call, with Then, Tag and the rule sentence marked') },
          { p: '**Notify me** sends you a notification in the app, with a link to the carrier.' },
          { ol: [
            '**Then** is set to **Notify me**.',
            '**Notification text**: what the notification says. The name of the carrier is added below it.',
            'The sentence shows the text.',
          ] },
          { img: img('how-to-use-automations', '10-notify-me.jpg', 1208, 1028, 'A rule that notifies you after an Interested call, with Then, Notification text and the rule sentence marked') },
        ],
      },
      {
        title: 'Pause, change or delete a rule',
        body: [
          { ul: [
            'To pause a rule, turn off its **On** switch in the list. Turn it on again when you want.',
            'To change a rule, click it, change what you want and click **Save**.',
            'To delete a rule, click the bin.',
          ] },
          { ol: [
            'The rule stops running right away.',
            'Click **Delete**.',
          ] },
          { img: img('how-to-use-automations', '11-delete-automation.jpg', 1016, 456, 'The Delete automation question with the note that the rule stops running immediately and the Delete button marked') },
          { p: 'Deleting a rule does not undo what it already did: follow-ups, tags and stage moves stay.' },
        ],
      },
    ],
    goodToKnow: [
      'Rules run for carriers in your own pipeline only. On a team, each rule belongs to the person who made it and runs for that person’s carriers, also when a team lead works on them.',
      'Every run is written into the carrier’s activity, so you can see which rule did what.',
      '**Create a follow-up** is skipped for a carrier marked **Do not call**, because the follow-up is a call.',
      'A rule with **Move to stage** can set off your stage rules in turn. The app stops such a chain after a few steps, so two rules cannot move a carrier back and forth forever.',
      'A sequence still follows its own rules when a rule enrolls a carrier: for example, a carrier marked **Do not email** gets no email.',
      'How many automations you can have depends on your plan. See **Billing** in the app or [the pricing page](/pricing).',
      'Your account role must allow automations. If the page says **Automations are not included in your role**, ask an administrator.',
    ],
    related: ['how-to-use-sequences', 'how-to-use-email', 'how-to-use-templates', 'how-to-use-the-ai-dispatcher'],
  },
  {
    slug: 'how-to-use-the-ai-dispatcher',
    group: 'outreach',
    title: 'How to use the AI dispatcher',
    description: 'Ask the AI dispatcher in DispatchDesk about dispatching, and use its tools for email drafts, call scripts, objections and load analysis.',
    published: '2026-12-23',
    updated: '2026-12-23',
    feature: 'ai-dispatcher',
    appPath: '/app/ai',
    appLabel: 'Open AI dispatcher',
    intro: 'The AI dispatcher is an assistant that knows truck dispatching. You can ask it questions in a chat, and four tools write an email draft, a call script, answers to an objection, or a comment on a load. It can read the documents in your knowledge base to answer in your own words.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the AI dispatcher',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **AI dispatcher**.' },
          { ol: [
            'The badge shows which AI you use: **Using your own key**, or **Using DispatchDesk AI** with how many AI requests you have used this month.',
            '**Knowledge base** opens your documents. The number is how many the AI can read.',
            'The five tabs: **Chat**, **Email drafts**, **Call scripts**, **Objections** and **Load analysis**.',
            '**Conversations** lists your earlier chats. **New** starts an empty one.',
            'Six example questions. Click one to ask it.',
            'The box where you type your own question.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '01-ai-dispatcher-page.jpg', 1280, 1709, 'The AI dispatcher page with the AI source badge, the Knowledge base button, the five tabs, the Conversations list, the example questions and the message box marked') },
          { note: 'The answers in these screenshots are examples made for this guide. Your answers will differ.' },
        ],
      },
      {
        title: 'Ask a question in Chat',
        body: [
          { p: 'Type a question and press Enter, or click **Send**. Shift+Enter starts a new line. An answer can take up to a minute or two.' },
          { ol: [
            'Your question.',
            'The answer.',
            'The sources the answer used. A book marks a document from your knowledge base. A globe marks a web page, and a click opens it. The numbers in square brackets in the answer point to these sources.',
            '**Copy** copies the answer.',
            '**Knowledge base** lets the AI search your documents for this question. **Web research** lets it search the web too.',
            '**Send**.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '02-chat-answer.jpg', 1280, 1709, 'A chat with a question, the AI answer, two knowledge base sources, the Copy button, the Knowledge base and Web research switches and Send marked') },
          { ul: [
            'The chat remembers the last messages of the conversation, so you can ask a follow-up such as "make it shorter".',
            'The AI is told how many carriers you have in each pipeline stage and how many follow-ups are open. It does not see other users’ data.',
            '**Knowledge base** is on by default. **Web research** works only when web search is set up on the DispatchDesk side. When it is not, the switch is gray and reads **(not configured)**.',
            'To delete a conversation, point at it in the list and click the bin. Its messages are removed for good.',
          ] },
        ],
      },
      {
        title: 'Draft an email',
        body: [
          { ol: [
            'Click **Email drafts**.',
            '**Purpose**: **Carrier introduction**, **Follow-up**, **Broker introduction**, **Broker rate negotiation** or **Custom**. **Tone**: **Professional**, **Friendly** or **Direct**.',
            '**Details**: the equipment, lanes, load details and what you offer. The more you give, the less generic the email.',
            'Click **Draft email**.',
            'The draft, with a subject and a message. It has no signature: yours is added when you send it from DispatchDesk.',
            '**Copy** copies the subject and message. **Open composer** opens the Email page, where you paste it.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '03-email-drafts.jpg', 1280, 1261, 'The Email drafts tab with Purpose and Tone, Details, the Draft email button, the draft and the Copy and Open composer buttons marked') },
          { p: 'You can also draft right inside the email composer with **AI draft**, where the AI knows the carrier you are writing to. See [How to use Email](/help/how-to-use-email).' },
        ],
      },
      {
        title: 'Write a call script',
        body: [
          { ol: [
            'Click **Call scripts**.',
            '**Scenario**: **Cold call**, **Follow-up call**, **Voicemail**, **Onboarding call** or **Custom**.',
            '**Notes**: who you are calling, for example the fleet size and equipment.',
            'Click **Generate script**.',
            'The script: an opener, qualifying questions, your pitch, likely objections with answers, and a close.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '04-call-scripts.jpg', 1280, 1272, 'The Call scripts tab with Scenario, Notes, the Generate script button and the script marked') },
        ],
      },
      {
        title: 'Answer an objection',
        body: [
          { ol: [
            'Click **Objections**.',
            'Type what the carrier said.',
            'Or click one of the four common objections to fill the box.',
            'Click **Get responses**.',
            'Three short answers you can say on the phone, and one question to keep the talk going.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '05-objections.jpg', 1280, 970, 'The Objections tab with the objection box, the four example objections, Get responses and the suggested answers marked') },
        ],
      },
      {
        title: 'Analyze a load',
        body: [
          { ol: [
            'Click **Load analysis**.',
            'Fill in the load. **Total rate ($)** and **Loaded miles** are required. **Origin**, **Destination**, **Equipment**, **Deadhead miles**, **Truck MPG**, **Diesel $/gal** and **Dispatch fee %** make the result more complete.',
            'Click **Analyze load**.',
            'Eight numbers: **Rate / loaded mile**, **All-in rate / mile**, **Fuel cost**, **Estimated net**, **Total miles**, **Deadhead**, **Dispatch fee** and **Net / total mile**.',
            'The numbers are calculated by the app, not by the AI.',
            'The AI comment: what looks workable and what to ask the broker.',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '06-load-analysis.jpg', 1280, 1378, 'The Load analysis tab with the load form, Analyze load, the eight number tiles, the note about the numbers and the AI comment marked') },
          { ul: [
            'The all-in rate per mile divides the rate by loaded miles plus deadhead miles.',
            'Without **Truck MPG** and **Diesel $/gal** there is no fuel cost, and the tile reads **Add MPG & diesel**.',
            'The AI does not know live market rates. Check the lane on your rate tool before you counter.',
          ] },
        ],
      },
      {
        title: 'When the page says AI is off',
        body: [
          { p: 'AI needs a provider: either DispatchDesk AI through your plan, or your own key. Without one the page looks like this.' },
          { ol: [
            'The page tells you AI is off. The assistant never makes up a canned answer, so it stays off until a provider is connected.',
            '**Add your own key** opens **Settings**, on the **AI** tab. See [How to add your own AI key](/help/how-to-add-your-own-ai-key).',
            'You can still upload documents in the meantime. See [How to use the knowledge base](/help/how-to-use-the-knowledge-base).',
          ] },
          { img: img('how-to-use-the-ai-dispatcher', '07-ai-is-off.jpg', 1280, 898, 'The AI dispatcher page with the AI is off message, the Add your own key button and the upload knowledge documents link marked') },
        ],
      },
    ],
    goodToKnow: [
      'With DispatchDesk AI, your plan has a monthly limit of AI requests. The badge counts them, and every chat answer and tool result is one request. See **Billing** in the app or [the pricing page](/pricing).',
      'With your own key, requests do not count toward the monthly limit of your plan. Your AI provider bills you for them.',
      'Tool results are kept too: they appear under **Conversations** with names that start with **Tool:**.',
      'AI can be wrong. Read every draft before you send it, and check figures, dates and names yourself.',
      'The AI never sends an email or places a call. It only writes text for you.',
      'AI also writes sequence emails that wait for your OK. See [How to approve AI-written emails](/help/how-to-approve-ai-written-emails).',
    ],
    related: ['how-to-use-the-knowledge-base', 'how-to-add-your-own-ai-key', 'how-to-approve-ai-written-emails', 'how-to-use-email'],
  },
  {
    slug: 'how-to-use-the-knowledge-base',
    group: 'outreach',
    title: 'How to use the knowledge base',
    description: 'Upload your own documents so the AI dispatcher in DispatchDesk answers from them and cites them: file types, status, reprocess and delete.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/ai/knowledge',
    appLabel: 'Open Knowledge base',
    intro: 'The knowledge base is a set of documents the AI dispatcher can read: your procedures, your carrier packet checklist, your call scripts, your training notes. When a document helps with a question, the AI uses it and names it as a source.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the knowledge base',
        body: [
          { p: 'In the left menu, click **Outreach** to open that group, then click **AI dispatcher**.' },
          { ol: [
            'Click **Knowledge base**. The number in brackets is how many documents the AI can read for you.',
          ] },
          { img: img('how-to-use-the-knowledge-base', '01-open-knowledge-base.jpg', 1280, 424, 'The top of the AI dispatcher page with the Knowledge base button marked') },
          { p: 'The page has two parts.' },
          { ol: [
            '**Add a document**: the upload form.',
            'The list of documents.',
          ] },
          { img: img('how-to-use-the-knowledge-base', '02-knowledge-base-page.jpg', 1280, 983, 'The Knowledge base page with the Add a document form and the list of documents marked') },
        ],
      },
      {
        title: 'Add a document',
        body: [
          { ol: [
            '**File**: click **Choose File** and pick a PDF, TXT, Markdown or CSV file of up to 20 MB.',
            '**Title**: the name the AI shows as the source. Leave it empty to use the file name.',
            'Click **Upload & index**.',
          ] },
          { img: img('how-to-use-the-knowledge-base', '03-add-a-document.jpg', 1280, 347, 'The Add a document form with a chosen file, the Title box and the Upload & index button marked') },
          { p: 'The app reads the text of the file and cuts it into short passages. When it is done, a message tells you how many passages were indexed, and the document is ready to use.' },
          { note: 'The file needs real text. A PDF that is only a scan or a photo has no text to read, and the upload ends with an error. Save such a document as text first.' },
        ],
      },
      {
        title: 'Read the document list',
        body: [
          { ol: [
            '**Document**: the title, with the file name below it.',
            '**Visibility**: **Private** means only you. **Shared** marks a document that DispatchDesk shares with every user.',
            '**Status**: the number of passages when the document is ready, **Processing** while it is read, or **Error** with the reason.',
            '**Added by**: who uploaded it and when.',
            'The round arrows read the file again. Use them after an error.',
            'The bin deletes the document.',
          ] },
          { img: img('how-to-use-the-knowledge-base', '04-document-list.jpg', 1280, 398, 'The document list with the document name, Visibility, Status, Added by, the reprocess button and the delete button marked') },
          { p: 'You can reprocess and delete your own documents. Shared documents have no buttons for you.' },
        ],
      },
      {
        title: 'Delete a document',
        body: [
          { p: 'Click the bin on the row.' },
          { ol: [
            'The file and its index are removed. The AI stops using the document.',
            'Click **Delete**.',
          ] },
          { img: img('how-to-use-the-knowledge-base', '05-delete-document.jpg', 1016, 456, 'The Delete document question with the note that the file and its index are removed and the Delete button marked') },
          { p: 'To change a document, delete it and upload the new version.' },
        ],
      },
      {
        title: 'Use your documents in a chat',
        body: [
          { p: 'On the **Chat** tab of the AI dispatcher, the **Knowledge base** switch below the message box is on by default. With it on, the app looks for the passages that fit your question best and gives them to the AI together with the question.' },
          { ul: [
            'When a document was used, its title shows under the answer with a book next to it.',
            'Turn the switch off for a question where your documents would get in the way.',
            'Ask with the words your documents use. A question about "detention" finds a document that says "detention".',
          ] },
          { p: 'The chat is explained in [How to use the AI dispatcher](/help/how-to-use-the-ai-dispatcher).' },
        ],
      },
    ],
    goodToKnow: [
      'Your private documents are used only in your own conversations. Other users, also on your team, do not see them.',
      'Only DispatchDesk administrators can share a document with everyone, so you have no **Visibility** choice in the form.',
      'Short, clear documents work best: one topic per file, plain headings, no scans.',
      'Uploaded files count toward the storage of your plan. See **Billing** in the app.',
      'You can upload documents even while AI is off for your account. They are used as soon as AI is on.',
      'Do not upload documents with passwords, bank details or other secrets.',
    ],
    related: ['how-to-use-the-ai-dispatcher', 'how-to-add-your-own-ai-key', 'how-to-approve-ai-written-emails', 'how-to-use-templates'],
  },
  {
    slug: 'how-to-add-your-own-ai-key',
    group: 'outreach',
    title: 'How to add your own AI key',
    description: 'Connect your own AI provider key in DispatchDesk Settings: Claude, OpenAI, Gemini, Groq, OpenRouter or another compatible provider. Test and remove it.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/settings?tab=ai',
    appLabel: 'Open Settings',
    intro: 'The AI features in DispatchDesk can run on your own account with an AI provider. You paste an API key from that provider once. From then on the AI dispatcher and AI emails use your key, and your provider bills you for the use.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Settings, then AI',
        body: [
          { p: 'In the left menu, click **Account** to open that group, then click **Settings**.' },
          { ol: [
            'Click the **AI** tab.',
            'The badge shows what AI runs on now: **Using your own key**, **Using DispatchDesk AI**, or **AI is off**.',
            'How many AI calls you made this month through DispatchDesk AI, and how many with your own key.',
            'The form for your key.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '01-settings-ai.jpg', 1280, 1054, 'The AI tab of Settings with the tab, the AI status badge, the usage line and the key form marked') },
        ],
      },
      {
        title: 'Choose your provider',
        body: [
          { ol: [
            'Click **Provider**.',
            'Pick the company your key comes from: **Claude by Anthropic**, or under **OpenAI-compatible** one of **OpenAI**, **Google Gemini**, **Groq**, **OpenRouter** and **Other OpenAI-compatible**.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '02-choose-provider.jpg', 1280, 770, 'The Provider list open with Claude by Anthropic and the OpenAI-compatible providers') },
          { p: 'You get the key itself from the provider, in your account on their website. The line under the **API key** box says where. DispatchDesk does not create keys.' },
        ],
      },
      {
        title: 'Enter the key',
        body: [
          { ol: [
            '**Provider**: here **Claude by Anthropic**.',
            '**Model**: leave it empty to use the default model named in the hint, or type the model name you want.',
            '**API key**: paste the whole key, without spaces.',
            '**Test** makes one tiny request to your provider with what you entered. Nothing is saved yet.',
            '**Save** stores the key.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '03-claude-key.jpg', 1280, 725, 'The key form for Claude by Anthropic with Provider, Model, the empty API key box, Test and Save marked') },
          { note: 'Treat an API key like a password. Paste it only into this box, and never into a chat, an email or a document.' },
          { p: 'Click **Test** before **Save**. **Save** stores the key without trying it, so a wrong key would only show up later, when an AI feature fails.' },
        ],
      },
      {
        title: 'Use an OpenAI-compatible provider',
        body: [
          { p: 'For the providers under **OpenAI-compatible** the form has one more box.' },
          { ol: [
            '**Provider**: here **Groq**.',
            '**Model**: filled in with a common model of that provider. You can change it. For **OpenRouter** and **Other OpenAI-compatible** you must type the model name yourself.',
            '**Base URL**: the web address of the provider’s API. It is filled in for the listed providers. For **Other OpenAI-compatible**, type the address your provider gives you. It must start with https://',
            '**API key**: paste the key of that provider.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '04-openai-compatible-provider.jpg', 1280, 871, 'The key form for Groq with Provider, Model, Base URL and the empty API key box marked') },
        ],
      },
      {
        title: 'Check, change or remove a saved key',
        body: [
          { ol: [
            'The badge reads **Using your own key**.',
            'The key itself is never shown again. You only see its last four characters. Leave the box empty to keep the key.',
            '**Test** tries the saved key.',
            'The result: a green line when the provider answered, a red line with the reason when it did not.',
            '**Remove** deletes your key from DispatchDesk.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '05-saved-key.jpg', 1280, 902, 'The AI tab with a saved key: the Using your own key badge, the key ending, Test, the green test result and Remove marked') },
          { ul: [
            'To change the model only, type the new model and click **Save**. The key stays.',
            'To change the provider or the **Base URL**, enter the key again. A saved key is used only with the provider and address it was saved for.',
            'You can test up to five times a minute.',
          ] },
          { p: 'When you click **Remove**, the app asks first.' },
          { ol: [
            'After removal, AI goes back to DispatchDesk AI and the limit of your plan.',
            'Click **Remove**.',
          ] },
          { img: img('how-to-add-your-own-ai-key', '06-remove-key.jpg', 1016, 456, 'The Remove your AI key question with the explanation and the red Remove button marked') },
        ],
      },
    ],
    goodToKnow: [
      'With your own key, AI calls do not count toward the monthly AI limit of your plan. Your provider bills you by its own prices.',
      'Your key is stored encrypted and is yours alone. Team members do not use it: each person adds a key of their own.',
      'If your provider rejects the key later, for example because you deleted it there, AI features show an error that points back to this tab.',
      'Each **Test** is a real, very small request to your provider and counts as one call with your own key.',
      'Deleting the key at your provider does not remove it here. Click **Remove** here too.',
      'What you can do with AI is in [How to use the AI dispatcher](/help/how-to-use-the-ai-dispatcher).',
    ],
    related: ['how-to-use-the-ai-dispatcher', 'how-to-use-the-knowledge-base', 'how-to-approve-ai-written-emails', 'how-to-use-email'],
  },
];
