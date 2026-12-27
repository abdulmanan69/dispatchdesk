/** Help Center articles (start). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

export const ARTICLES = [
  {
    slug: 'getting-started',
    group: 'start',
    title: 'How to get started with DispatchDesk',
    description: 'Create your DispatchDesk account, verify your email, take the welcome tour, follow the Getting started checklist and learn the menu and the top bar.',
    published: '2026-12-23',
    updated: '2026-12-27',
    appPath: '/app',
    appLabel: 'Open DispatchDesk',
    intro: 'This guide takes you from a new account to knowing where everything is. You sign up, verify your email, take a one-minute tour and then follow a short checklist on the Dashboard.',
    lead: LEAD,
    steps: [
      {
        title: 'Create your account',
        body: [
          { p: 'On the DispatchDesk site, click **Start free**. The **Create your account** form opens.' },
          { ol: [
            'Type your **Full name** and your **Email**. You sign in with this email, and it cannot be changed later in Settings.',
            '**Phone** is optional.',
            'Choose a **Password**. The three checks under the field turn green as you type: **At least 8 characters**, **A letter** and **A number**.',
            'Tick **I agree to the Terms and Privacy Policy**.',
            'Click **Create account**.',
          ] },
          { img: img('getting-started', '01-create-account.jpg', 864, 1356, 'The Create your account form with the name and email, phone, password, terms checkbox and Create account button marked') },
          { p: 'You are signed in straight away and land on the Dashboard. Your free trial starts now, and you do not need a card. If the form shows a **Continue with Google** button, you can use it instead of a password.' },
        ],
      },
      {
        title: 'Take the welcome tour',
        body: [
          { p: 'On a computer, a short tour starts by itself the first time you open the Dashboard. It points at each part of the screen and takes about a minute.' },
          { ol: [
            'Click **Next** to see the next stop.',
            'Click **Skip tour** to close it. You can start it again later.',
          ] },
          { img: img('getting-started', '02-welcome-tour.jpg', 1280, 829, 'The Welcome to DispatchDesk tour window with the Next button and the Skip tour link marked') },
          { p: 'Each stop highlights one part of the app and explains it.' },
          { ol: [
            'The highlighted part and its short explanation.',
            'Where you are in the tour.',
            '**Back** and **Next** move between stops. On the last stop the button says **Done**.',
          ] },
          { img: img('getting-started', '03-tour-step.jpg', 1280, 707, 'A tour stop that highlights the Leads group in the menu, with the progress counter and the Back and Next buttons marked') },
          { p: 'The tour does not start by itself on a phone or a small window. A few pages have their own short tour the first time you open them: Lead generator, Power dialer, Fleet map, Email and Follow-ups.' },
        ],
      },
      {
        title: 'Follow the first steps on your Dashboard',
        body: [
          { p: 'A new account shows two helpers at the top of the Dashboard.' },
          { ol: [
            'Three stops to your first signed carrier: **Open lead generator**, **See the dialer** and **Set up a sequence**. This block shows until you have your first carrier.',
            'Already have a list? Use **Import a CSV**, or **search for a carrier** to look one up.',
            'The **Getting started** checklist has seven steps: **Choose how you call**, **Connect your mailbox**, **Create a sequence**, **Generate your first leads**, **Start the power dialer**, **Install the Chrome extension** and **Add a truck to the fleet map**. Click a step to go to the right page.',
            '**Take the tour** starts the welcome tour again.',
            '**Hide** removes the checklist.',
          ] },
          { img: img('getting-started', '04-first-dashboard.jpg', 1280, 1734, 'A new account’s Dashboard with the three first stops, the import and search links, the Getting started checklist, and the Take the tour and Hide buttons marked') },
          { p: 'You do not tick the steps yourself. Each step ticks itself when your account has the real thing, for example a saved calling choice, a connected mailbox or a logged call. The counter shows how many of the seven are done, and the checklist goes away when all seven are.' },
          { p: 'Good next reads: [How to set up calling](/help/how-to-set-up-calling), [How to connect your mailbox](/help/how-to-connect-your-mailbox), [How to use Sequences](/help/how-to-use-sequences) and [How to use the Lead generator](/help/how-to-use-the-lead-generator).' },
        ],
      },
      {
        title: 'Verify your email',
        body: [
          { p: 'DispatchDesk sends a verification email to the address you signed up with. Open it and click the link. The link works for 48 hours.' },
          { ol: [
            'Until you verify, a line under the top bar says **Verify your email address to secure your account**. Click **Resend link** to get a fresh email.',
            'During your trial, the next line shows how many days are left. **See plans** opens Billing.',
          ] },
          { img: img('getting-started', '05-verify-banner.jpg', 1280, 370, 'The lines under the top bar: the verify your email reminder with Resend link, and the free trial line with See plans') },
          { note: 'If the line says **Verify your email to start saving changes. Until then you can look around.**, you need to verify before the app lets you save anything.' },
          { p: 'The link opens the **Email verification** page.' },
          { ol: [
            'You see **Your email address is verified.**',
            'Click **Go to dashboard**. If you are not signed in on that device, the button says **Log in**.',
          ] },
          { img: img('getting-started', '06-email-verified.jpg', 864, 474, 'The Email verification page with the confirmation message and the Go to dashboard button marked') },
        ],
      },
      {
        title: 'Sign in the next time',
        body: [
          { p: 'On the DispatchDesk site, click **Log in**.' },
          { ol: [
            'Type your **Email**.',
            'Type your **Password**. The eye icon shows what you typed.',
            '**Forgot password?** sends you a link to set a new one.',
            'Click **Log in**.',
          ] },
          { img: img('getting-started', '07-log-in.jpg', 864, 840, 'The Log in form with the email field, the password field, the Forgot password link and the Log in button marked') },
        ],
      },
      {
        title: 'Find your way around the menu',
        body: [
          { p: 'The menu on the left holds every page. The pages you use every day sit at the top: **Dashboard**, **Carrier list**, **Sequences**, **Follow-ups**, **Pipeline**, **Customers**, **Today** and **Lead generator**. On a team, **Team chat** is there too.' },
          { p: 'Everything else is in the groups below them. A group is closed until you click its name. Click the name again to close it. DispatchDesk remembers which groups you left open, and it opens a group by itself when you are on one of its pages.' },
          { p: 'While a sequence has calls due, the **Dial order** list under the groups shows who to call next. See [How to use sequences](/help/how-to-use-sequences).' },
          { p: 'In the picture every group is open and the **Dial order** list is hidden, so you can see the whole menu.' },
          { ol: [
            'The pages you use every day. **Dashboard** is your home page with your numbers.',
            '**Leads**: Find carriers, Carrier check, Market, New authority and Import CSV.',
            '**Sales**: Prospecting, Power dialer, Call scripts and Opportunities.',
            '**Dispatch**: Brokers, Fleet map, Loads, Invoices, Reports, Post trucks, Rate calculator and Dispatch tools.',
            '**Outreach**: Email, Templates, Automations and AI dispatcher.',
            '**Grow**: Training, Community and Team.',
            '**Account**: Billing, Settings and Browser extension.',
            '**Dial order** shows while a sequence has calls due. Its arrow hides or shows the list of who to call next.',
            'Four clocks show the time in the Pacific, Mountain, Central and Eastern zones. A colored dot means it is business hours there (weekdays, 8 AM to 7 PM), so you know who you can call now.',
            'The button next to the logo collapses the menu to icons. Click it again to open the menu. Your choice is remembered.',
          ] },
          { img: img('getting-started', '08-menu.jpg', 960, 2745, 'The left menu with the top pages, the open Leads, Sales, Dispatch, Outreach, Grow and Account groups, the Dial order title, the four time zone clocks and the collapse button marked') },
          { ul: [
            'A number next to **Sequences**, **Follow-ups**, **Today** or **Prospecting** is work that is waiting. A closed group shows the total of its pages. A red number on Follow-ups means something is overdue. A red number on Today means something needs action now.',
            'Under the clocks, **Leads saved today** shows how many leads you saved today against your plan’s daily limit. Click it to open Billing.',
            'During your trial, a chip at the bottom shows the days left with an **Upgrade** link.',
            'On a phone, the menu is hidden. Tap the menu button at the top left to open it.',
          ] },
        ],
      },
      {
        title: 'Use the top bar',
        body: [
          { ol: [
            'Search your carriers. Type a name, an MC or DOT number or a phone number, then press Enter. The Carrier list opens with the matches.',
            '**Jump to** opens a menu where you type the name of any page or action. Ctrl+K opens it too (⌘K on a Mac).',
            'The theme button switches between light, dark and your computer’s setting.',
            'The bell shows your notifications. The number is how many are unread.',
            'Your name opens your account menu.',
          ] },
          { img: img('getting-started', '09-top-bar.jpg', 1280, 281, 'The top bar with the carrier search, the Jump to button, the theme button, the notification bell and the account button marked') },
          { p: 'More about these: [How to search and use keyboard shortcuts](/help/how-to-search-and-use-keyboard-shortcuts) and [How to set up notifications](/help/how-to-set-up-notifications).' },
        ],
      },
      {
        title: 'Open your account menu',
        body: [
          { p: 'Click your name at the top right. The top of the menu shows your name, your email and your role. If you are on a team, the team name is there too.' },
          { ol: [
            '**Settings**: your profile, password, theme, notifications, calendar, calling and more.',
            '**Billing**: your plan and trial.',
            '**Take the tour** starts the tour of the page you are on. On a page without its own tour, it takes you to the Dashboard and starts the welcome tour.',
            '**Help** opens this Help Center in a new tab.',
            '**Public site** goes to the DispatchDesk website.',
            '**Log out** signs you out on this device.',
          ] },
          { img: img('getting-started', '10-user-menu.jpg', 1120, 760, 'The account menu with Settings, Billing, Take the tour, Help, Public site and Log out marked') },
          { p: 'When your browser lets you install DispatchDesk as an app, the menu also shows **Install app** or **Add to Home Screen**. See [How to install DispatchDesk on your phone or computer](/help/how-to-install-dispatchdesk-on-your-phone).' },
        ],
      },
      {
        title: 'Use the AI and Map buttons',
        body: [
          { p: 'Two buttons sit at the bottom right of every page on a computer or tablet.' },
          { ol: [
            '**AI** opens the AI dispatcher.',
            '**Map** opens the Market map with time zones, your carriers by state and a trip planner. Alt+M opens it too.',
            'While a sequence has work due, one more button shows to the left of **AI**. It names the next step and the carrier, for example **Call** and the first word of the carrier name, and the number on it is how many are due. Click it to open a small call panel.',
          ] },
          { img: img('getting-started', '11-ai-and-map.jpg', 1120, 600, 'The AI and Map buttons at the bottom right corner of the app, with the call button of a running sequence to their left') },
          { p: 'On a phone these buttons are hidden. Use **AI dispatcher** and **Market** in the menu instead.' },
        ],
      },
    ],
    goodToKnow: [
      'Your free trial needs no card. When it ends without a plan, your data is safe and you can still view it, but adding, calling and sending wait until you choose a plan. See **Billing** in the app or [the pricing page](/pricing).',
      'If the verification email does not arrive, check your spam folder, then click **Resend link** in the line under the top bar.',
      'On a team, your manager chooses your work areas. Without **Leads & sales** or without **Dispatch**, the pages of that area are not in your menu.',
      'A call never starts by itself. It starts only when you click a call button.',
      'You can change your name, phone, company name and time zone any time in **Settings**, on the **Profile** tab. Your time zone decides what counts as “today” on the Dashboard.',
      'The fastest way to your first carriers is **Find carriers** or the **Lead generator**. If you already have a spreadsheet, use **Import CSV**.',
    ],
    related: ['how-to-use-the-dashboard', 'how-to-set-up-calling', 'how-to-connect-your-mailbox', 'how-to-use-the-lead-generator', 'how-to-search-and-use-keyboard-shortcuts'],
  },
  {
    slug: 'how-to-use-the-dashboard',
    group: 'start',
    title: 'How to use the Dashboard',
    description: 'Read your DispatchDesk Dashboard: calls, new leads, pipeline, today’s sequence steps, follow-ups, call outcomes and recent activity, for 7, 30 or 90 days.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app',
    appLabel: 'Open the Dashboard',
    intro: 'The Dashboard is the first page you see after you sign in. It shows your numbers for a period you choose, what is due today, and what you did last. Almost everything on it is a link to the page where you do the work.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Dashboard and choose the period',
        body: [
          { p: 'Click **Dashboard** at the top of the left menu, or click the DispatchDesk logo.' },
          { ol: [
            'The top of the page shows today’s date, a greeting and which period the numbers cover.',
            'Click the date range to change the period.',
            'Choose **Last 7 days**, **Last 30 days** or **Last 90 days**. The page opens on **Last 30 days** each time.',
          ] },
          { img: img('how-to-use-the-dashboard', '01-date-range.jpg', 1280, 386, 'The top of the Dashboard with the greeting, the date range box and its three choices marked') },
        ],
      },
      {
        title: 'Read the eight numbers',
        body: [
          { p: 'The four cards on top and the strip under them are your key numbers. Click a card to open its page.' },
          { ol: [
            '**Calls made**: calls you logged in the period. Opens Prospecting.',
            '**New leads**: carriers added in the period, with your total number of carriers under it. Opens the Carrier list.',
            '**Active opportunities**: your open opportunities right now, with how many carriers are on trial. Opens Opportunities.',
            '**Signed customers**: your customers right now, with how many signed in the period. Opens Customers.',
            '**Due in sequence today**: sequence steps that are due today or already late, with how many carriers are in the Sequence stage. Opens Prospecting.',
            '**Pending follow-ups**: every follow-up that is still open. The line under it turns red and shows how many are overdue. Opens Follow-ups.',
            '**Emails sent**: emails from the period that your mail provider accepted. Opens the Sent tab of Email.',
            '**Lead to customer**: customers signed in the period as a share of the leads added in the period. The line under it shows what share of all your carriers are customers.',
          ] },
          { img: img('how-to-use-the-dashboard', '02-numbers.jpg', 1280, 469, 'The four stat cards and the strip of four more numbers on the Dashboard, each marked') },
        ],
      },
      {
        title: 'See your calls and leads by day, and your pipeline',
        body: [
          { ol: [
            'The **Calls and new leads** chart draws one point per day: calls in green and new leads in purple.',
            'Point at a day to see its exact numbers.',
            '**Pipeline** shows how many carriers are in each stage. Archived carriers are left out.',
            '**Open board** opens the Pipeline page.',
          ] },
          { img: img('how-to-use-the-dashboard', '03-chart-and-pipeline.jpg', 1280, 649, 'The Calls and new leads chart with one day’s numbers showing, and the Pipeline card with the Open board link marked') },
        ],
      },
      {
        title: 'Check what is due today',
        body: [
          { ol: [
            '**Today’s sequence** lists up to eight sequence steps that are due. Each row shows the carrier, the kind of step, the sequence and the day of the plan. A late step says **Overdue** in red.',
            '**Call queue** opens Prospecting, where you work them.',
            '**Upcoming follow-ups** lists your next eight open follow-ups, oldest first. Late ones are red.',
            '**All** opens the Follow-ups page.',
            '**Call outcomes** counts how your calls in the period ended, most common first.',
          ] },
          { img: img('how-to-use-the-dashboard', '04-today-cards.jpg', 1280, 936, 'The Today’s sequence, Upcoming follow-ups and Call outcomes cards with their lists and links marked') },
          { p: 'Click a carrier name in either list to open that carrier.' },
        ],
      },
      {
        title: 'Look back at recent activity and customers',
        body: [
          { ol: [
            '**Recent activity** shows your last 20 actions: calls, emails, notes, new carriers and stage changes, with how long ago.',
            'Click the carrier name under an action to open that carrier.',
            '**Recent customers** shows the last five carriers that signed, with their MC number, state and signing date. Click a name to open the customer.',
            '**All** opens the Customers page.',
          ] },
          { img: img('how-to-use-the-dashboard', '05-activity-and-customers.jpg', 1280, 910, 'The Recent activity list and the Recent customers card with an activity row, a carrier link and the All link marked') },
        ],
      },
      {
        title: 'New account: the welcome block and the checklist',
        body: [
          { p: 'Until you have carriers, the Dashboard shows extra help in place of the lists.' },
          { ol: [
            'The welcome block shows while you have no carriers. Its three stops open the Lead generator, the Power dialer and Sequences.',
            'The **Getting started** card counts how many of its seven setup steps are done.',
            'A finished step gets a green tick by itself. Click an open step to go and do it.',
            '**Take the tour** replays the welcome tour. **Hide** removes the card.',
          ] },
          { img: img('how-to-use-the-dashboard', '06-new-account.jpg', 1280, 1401, 'A new account’s Dashboard with the welcome block, the Getting started counter, a finished step and the Take the tour and Hide buttons marked') },
          { p: 'The card goes away by itself when all seven steps are done. [How to get started with DispatchDesk](/help/getting-started) walks through it.' },
        ],
      },
      {
        title: 'On a team: switch between your numbers and the team’s',
        body: [
          { p: 'Team owners and managers, and members who are allowed to see team data, get one more box next to the date range.' },
          { ol: [
            'Click the scope box.',
            'Choose **Just me** for your own numbers or **Team** for everyone’s. With **Team**, Recent activity also shows who did each action.',
          ] },
          { img: img('how-to-use-the-dashboard', '07-team-scope.jpg', 1280, 340, 'The scope box on a team manager’s Dashboard with the Just me and Team choices marked') },
        ],
      },
    ],
    goodToKnow: [
      'The numbers refresh at most every 30 seconds, so a call you just logged can take a moment to show.',
      'Days follow the time zone in **Settings**, on the **Profile** tab. If “today” looks wrong, check your time zone there.',
      '**Lead to customer** shows a dash when no leads were added in the period.',
      'Empty cards tell you what fills them, for example **Nothing due today** or **No calls logged yet**.',
      'The Dashboard has no plan limit. Every plan and the free trial see the same page.',
    ],
    related: ['getting-started', 'how-to-use-sequences', 'how-to-set-up-notifications'],
  },
  {
    slug: 'how-to-set-up-calling',
    group: 'start',
    title: 'How to set up calling',
    description: 'Choose the phone app or service DispatchDesk opens when you click Call, test the link, set the automation around each call and log your first call.',
    published: '2026-12-23',
    updated: '2026-12-23',
    feature: 'power-dialer',
    appPath: '/app/settings?tab=calling',
    appLabel: 'Open Calling settings',
    intro: 'DispatchDesk does not replace your phone. When you click a call button, it opens the phone app or service you already use with the carrier’s number filled in, then helps you log the result. This guide shows how to pick that app and place your first call.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Calling tab',
        body: [
          { ol: [
            'Click your name at the top right, choose **Settings**, then open the **Calling** tab.',
          ] },
          { img: img('how-to-set-up-calling', '02-calling-tab.jpg', 1280, 370, 'The Settings page with the Calling tab marked in the row of tabs above the How calls are placed card') },
          { p: 'You can also get here from the Power dialer: click **Calling setup** at the top of that page and the same settings open in a window.' },
        ],
      },
      {
        title: 'Choose how calls are placed',
        body: [
          { p: 'The **How calls are placed** card lists every calling option. Pick the one you already use.' },
          { ol: [
            'Click an option: **Default phone app**, **Google Voice**, **8x8 Work**, **RingCentral app**, **Dialpad app**, **Zoom Phone**, **Microsoft Teams**, **callto: link**, **SIP softphone**, **Custom link** or **Twilio bridge (automatic logging)**.',
            'Read the short description and do the setup steps listed for your choice. Most of them happen outside DispatchDesk, for example signing in to your calling app or making it the default calling app on your computer.',
            'After you save (see the automation step below), click **Show example link** to check the setup.',
            'The result shows the exact link DispatchDesk will open for each call. It ends with **Nothing is dialed by the server.**',
          ] },
          { img: img('how-to-set-up-calling', '01-choose-provider.jpg', 1280, 895, 'The How calls are placed card with the list of calling options, the setup steps for Google Voice, the Show example link button and the example link marked') },
          { ul: [
            '**Default phone app**, **8x8 Work**, **RingCentral app** and **Dialpad app** hand the number to the calling app that your computer or phone uses for phone links.',
            '**Google Voice** opens Google Voice on the web with the number filled in. You press Call there.',
            '**Zoom Phone**, **Microsoft Teams** and **callto: link** open that app with the number.',
          ] },
          { note: 'If you change the option, **Show example link** is switched off and shows **Save to test the new settings**. Save first, then test.' },
        ],
      },
      {
        title: 'Use a SIP softphone or a custom link',
        body: [
          { p: 'If your phone system is not in the list, it may still work through a link.' },
          { ol: [
            'Choose **SIP softphone** for a softphone connected to your phone system, or **Custom link** for any web dialer or app that documents a call link.',
            'Type the link in **Link template**. Put **{number}** where the full number goes (like +15551234567) or **{digits}** for the ten digits only (like 5551234567).',
          ] },
          { img: img('how-to-set-up-calling', '03-custom-link.jpg', 1280, 895, 'The Custom link option selected with the SIP softphone and Custom link choices and the Link template field marked') },
          { p: 'The link must start with https:// or with an app link such as sip:. Your phone provider’s help pages tell you the exact format.' },
        ],
      },
      {
        title: 'Or connect Twilio for automatic logging',
        body: [
          { p: '**Twilio bridge (automatic logging)** is the one option where the phone system reports back. When you click a call button, Twilio rings your own phone first, then connects the carrier when you answer. You need your own Twilio account.' },
          { ol: [
            'Choose **Twilio bridge (automatic logging)**.',
            'Type your **Account SID** and **Auth token** from your Twilio account. The token is stored encrypted and is never shown again.',
            'In **Caller ID**, type a Twilio number you own or a verified number. In **Your phone**, type the phone Twilio should ring first.',
          ] },
          { img: img('how-to-set-up-calling', '04-twilio.jpg', 1280, 1007, 'The Twilio bridge option selected with the Account SID and Auth token fields and the Caller ID and Your phone fields marked') },
          { p: 'Save, then click **Check Twilio connection** to make sure the account details work. With Twilio the call length comes from the phone system, and unanswered calls can be logged for you.' },
        ],
      },
      {
        title: 'Set the automation around each call and save',
        body: [
          { p: 'The **Automation around each call** card has four switches.' },
          { ol: [
            '**Open the log-call form as soon as a call starts** opens the form right after your click. A timer runs from that click, so the call length is filled in for you.',
            '**Power dialer: move to the next carrier after you save** loads the next carrier in a dialer session when you save a call.',
            'The calling hours switch warns you before a call outside 8 AM to 7 PM on weekdays in the carrier’s local time. You can still call after you confirm.',
            '**Log unanswered and busy calls automatically** works only with the Twilio bridge. It logs those calls and schedules a follow-up about a day later, inside business hours in the carrier’s time.',
            'Click **Save calling settings**.',
          ] },
          { img: img('how-to-set-up-calling', '05-automation.jpg', 1280, 618, 'The Automation around each call card with its four switches and the Save calling settings button marked') },
          { p: 'A call is never placed without your click, and carriers marked do not call are always blocked.' },
        ],
      },
      {
        title: 'Switch calling apps from the Power dialer',
        body: [
          { p: 'You do not have to go back to Settings to change the app. The Power dialer start screen has a quick choice.' },
          { ol: [
            'Under **Dial with**, click **Google Voice**, **8x8 Work**, **RingCentral app**, **Dialpad app** or **Phone app**. The choice is saved at once.',
            'Click **More…** for the other options.',
            '**Calling setup** opens all the calling settings in a window.',
          ] },
          { img: img('how-to-set-up-calling', '06-dial-with.jpg', 1280, 1030, 'The Power dialer start screen with the Dial with choices, the More button and the Calling setup button marked') },
        ],
      },
      {
        title: 'Place your first call',
        body: [
          { p: 'Call buttons appear wherever you see a carrier’s phone number, for example at the top of a carrier’s page.' },
          { ol: [
            'Click the **Call** button with the phone number. Your calling app opens with the number filled in.',
            'If you called without the button, for example from your desk phone, click **Log call** to record it.',
          ] },
          { img: img('how-to-set-up-calling', '07-click-to-call.jpg', 1280, 488, 'The top of a carrier page with the Call button that shows the phone number and the Log call button marked') },
          { p: 'When the calling hours switch is on and it is outside calling hours where the carrier is, DispatchDesk asks first.' },
          { ol: [
            'The **Outside calling hours** message shows the carrier’s local time.',
            'Click **Call anyway** to go ahead, or **Cancel** to wait.',
          ] },
          { img: img('how-to-set-up-calling', '08-outside-hours.jpg', 1016, 496, 'The Outside calling hours message with the carrier’s local time and the Call anyway button marked') },
          { p: 'If your browser blocks the new tab, a message appears with an **Open call** button. Click it to open the call.' },
        ],
      },
      {
        title: 'Log the call',
        body: [
          { p: 'The **Log call** form opens when the call starts, if you left that switch on.' },
          { ol: [
            'The timer counts from your click.',
            'Click the **Outcome**: **No answer**, **Busy**, **Voicemail**, **Interested**, **Not interested**, **Call back**, **Follow up**, **Converted**, **Wrong number** or **Do not call**. A line under the buttons says what that outcome will do.',
            'Type what was said in **Notes**.',
            'Leave **Duration (minutes)** empty to use the timer, or type the length yourself.',
            'Keep **Schedule an automatic follow-up** ticked to get a follow-up. Pick a time in **Follow up at**, or leave it empty for the next business day. **Use the timer as the call length** uses the timer when the duration is empty.',
            'Click **Save call**.',
          ] },
          { img: img('how-to-set-up-calling', '09-log-call.jpg', 1272, 1610, 'The Log call form with the call timer, the outcome buttons, Notes, Duration, the follow-up checkboxes and the Save call button marked') },
          { ul: [
            '**No answer**, **Busy** and **Voicemail** schedule a call-back for the next business day.',
            '**Interested** moves the carrier to Opportunities and ends its active sequences.',
            '**Not interested** stops sequences and tags the carrier. You can also tick **Also move the carrier to Archived**.',
            '**Converted** marks the carrier as a signed customer.',
            '**Do not call** turns on do-not-call for the carrier and stops its sequences.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'DispatchDesk never places a call by itself. Every call starts with your click.',
      'Except with the Twilio bridge, DispatchDesk cannot hear whether the call connected. The timer measures the time from your click, so correct the duration if it is off.',
      'A carrier marked do not call cannot be called from any call button.',
      'Calling hours use the carrier’s local time, not yours.',
      'The calling choice is yours alone. On a team, each member sets up their own.',
      'Text messages are never sent by DispatchDesk. Text steps open your own app with the message ready.',
    ],
    related: ['getting-started', 'how-to-use-the-carrier-page', 'how-to-record-call-and-text-consent', 'how-to-use-prospecting'],
  },
  {
    slug: 'how-to-set-up-notifications',
    group: 'account',
    title: 'How to set up notifications',
    description: 'Read alerts in the bell menu and on the Notifications page, choose which reminders you get, turn on push alerts on your devices and get a daily digest email.',
    published: '2026-12-23',
    updated: '2026-12-28',
    appPath: '/app/notifications',
    appLabel: 'Open Notifications',
    intro: 'DispatchDesk tells you when something needs you: a follow-up is due, a carrier replied, a driver checked in, a document is about to expire. This guide shows where those alerts appear and how to choose which ones reach you, in the app, on your phone and by email.',
    lead: LEAD,
    steps: [
      {
        title: 'Read alerts in the bell menu',
        body: [
          { ol: [
            'Click the bell in the top bar. The number on it is how many alerts you have not read yet.',
            'The menu lists your latest alerts. A dot marks the unread ones. Click an alert to mark it as read and open the page it is about.',
            '**Mark all read** clears the number without opening anything.',
            '**View all** opens the Notifications page with the full list.',
          ] },
          { img: img('how-to-set-up-notifications', '01-bell-menu.jpg', 1028, 1044, 'The open bell menu with the bell and its unread number, an unread alert, the Mark all read link and the View all link marked') },
          { p: 'When there is nothing new, the menu says **You’re all caught up.**' },
        ],
      },
      {
        title: 'Go through the Notifications page',
        body: [
          { p: 'The Notifications page keeps every alert until you delete it. Open it with **View all** in the bell menu.' },
          { ol: [
            '**All** shows everything. **Unread** shows only what you have not read, with a count.',
            'Click an alert to mark it as read and open the carrier, load or page it belongs to. The small tag after the title says what kind of alert it is.',
            'The tick marks one alert as read without opening it.',
            'The bin deletes the alert at once. There is no undo.',
            '**Mark all read** marks every alert as read. It shows only while something is unread.',
            '**Settings** opens the notification settings described next.',
          ] },
          { img: img('how-to-set-up-notifications', '02-notifications-page.jpg', 1280, 1102, 'The Notifications page with the All and Unread tabs, an alert, its mark as read and delete buttons, Mark all read and Settings marked') },
        ],
      },
      {
        title: 'Open the notification settings',
        body: [
          { ol: [
            'Click **Settings** on the Notifications page. Or click your name at the top right, choose **Settings**, then open the **Notifications** tab.',
          ] },
          { img: img('how-to-set-up-notifications', '03-notifications-tab.jpg', 1280, 370, 'The Settings page with the Notifications tab marked in the row of tabs above the Notification preferences card') },
        ],
      },
      {
        title: 'Choose your reminders',
        body: [
          { p: 'The **Notification preferences** card has five switches. Each one saves the moment you click it.' },
          { ol: [
            '**In-app notifications** covers community replies and follow-up reminders in the bell. All other notifications always show in the bell.',
            '**Email notifications** lets the daily digest come by platform email when you have no mailbox connected. It needs a verified email address.',
            '**Follow-up reminders** alerts you when a follow-up is due, in the app and by push on devices where push is on.',
            '**Daily digest email** sends one email each morning. See the last step of this guide.',
            '**Community replies** alerts you when someone replies to your posts or comments in the Community.',
          ] },
          { img: img('how-to-set-up-notifications', '04-preferences.jpg', 1280, 704, 'The Notification preferences card with the five switches marked: in-app, email, follow-up reminders, daily digest and community replies') },
          { p: 'When up to three follow-ups come due at the same time, you get one alert for each. When more are due, you get a single alert with the count, so the bell does not fill up.' },
        ],
      },
      {
        title: 'Turn on push alerts on this device',
        body: [
          { p: 'Push alerts reach your phone or computer even when DispatchDesk is closed. You turn them on once for your account and once on each device.' },
          { ol: [
            'In the **Push notifications** card, turn on **Send push notifications**. This switch applies to all your devices.',
            'Under **This device**, click **Turn on for this device**. Your browser asks for permission. Choose to allow.',
          ] },
          { img: img('how-to-set-up-notifications', '05-push-off.jpg', 1280, 1295, 'The Push notifications card with the Send push notifications switch and the Turn on for this device button marked') },
          { p: 'If the card says notifications are blocked for this site, allow them in your browser’s site settings and reload the page. If it says the browser does not support push, use a recent Chrome, Edge, Firefox or Safari.' },
          { p: 'On an iPhone or iPad, push works only after you add DispatchDesk to your Home Screen. Until then the card shows this message in place of the button.' },
          { ol: [
            'Follow the message: add DispatchDesk to your Home Screen, open it from there, then come back to this card and turn push on.',
          ] },
          { img: img('how-to-set-up-notifications', '07-iphone.jpg', 776, 374, 'The This device section on an iPhone with the message to add DispatchDesk to the Home Screen first marked') },
          { p: '[How to install DispatchDesk on your phone or computer](/help/how-to-install-dispatchdesk-on-your-phone) shows the steps.' },
        ],
      },
      {
        title: 'Choose which push alerts you get and manage devices',
        body: [
          { ol: [
            '**Send push notifications** is the main switch. Turn it off to stop push on every device at once.',
            'Under **What to send**, turn single kinds of alerts on or off, for example **Email replies and bounces**, **Follow-ups due and missed calls** or **Documents expiring**. An alert you turn off here still appears in the bell menu. **Team chat messages** is the switch for new messages in [team chat](/help/how-to-use-team-chat). Those show on the Team chat page, not in the bell menu.',
            'This browser shows **On for this device**. **Send a test** sends a test alert here. **Turn off on this device** stops push on this browser only.',
            '**Devices** lists every phone and browser where push is on. **Test** sends a test alert to that device, and the bin removes it.',
          ] },
          { img: img('how-to-set-up-notifications', '06-push-on.jpg', 1280, 1586, 'The Push notifications card with push turned on: the main switch, the What to send list, the On for this device row and the Devices list marked') },
          { note: 'The number of devices is limited. When you add one more than the card allows, it replaces the device that was used least recently. Signing out turns push off on that device.' },
        ],
      },
      {
        title: 'Get the daily digest email',
        body: [
          { p: 'The digest is one email at 7 AM in your time zone. It lists your overdue follow-ups and the ones due today, the sequence calls, texts and tasks waiting for you, and the loads that need attention.' },
          { ul: [
            'Turn on **Daily digest email** and keep **Follow-up reminders** on. The digest is sent only while both are on.',
            'The digest is sent from your connected mailbox. Without one, DispatchDesk sends it itself, which needs **Email notifications** turned on and a verified email address.',
            'On a day with nothing due, no email is sent.',
          ] },
          { p: 'If something is missing, an amber line under **Daily digest email** tells you what. [How to connect your mailbox](/help/how-to-connect-your-mailbox) covers the mailbox.' },
        ],
      },
    ],
    goodToKnow: [
      'The bell shows a number up to 9. With more unread alerts it shows **9+**.',
      'The bell menu shows your latest alerts. The Notifications page shows all of them, 25 to a page.',
      'Turning a push alert off never hides it in the app. It still appears in the bell menu.',
      'The digest uses the time zone in **Settings**, on the **Profile** tab.',
      'A test alert can be sent once every few seconds. If nothing arrives, check that your device allows notifications from your browser.',
      'Notification settings are personal. On a team, every member sets their own.',
    ],
    related: ['getting-started', 'how-to-install-dispatchdesk-on-your-phone', 'how-to-connect-your-mailbox', 'how-to-use-the-dashboard'],
  },
  {
    slug: 'how-to-connect-your-calendar',
    group: 'account',
    title: 'How to add loads and follow-ups to your calendar',
    description: 'Create a private calendar link in Settings and add it to Google Calendar, Apple Calendar or Outlook to see pickups, deliveries and follow-ups there.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/settings?tab=calendar',
    appLabel: 'Open Calendar settings',
    intro: 'You can see your DispatchDesk dates in the calendar you already use. You create one private link, add it to your calendar app once, and the app keeps itself up to date. This guide shows how to create the link, add it and turn it off.',
    lead: LEAD,
    steps: [
      {
        title: 'Create your calendar link',
        body: [
          { ol: [
            'Click your name at the top right, choose **Settings**, then open the **Calendar** tab.',
            'In the **Calendar feed** card, click **Create calendar link**.',
          ] },
          { img: img('how-to-connect-your-calendar', '01-create-link.jpg', 1280, 577, 'The Calendar tab in Settings with the Calendar feed card and the Create calendar link button marked') },
          { p: 'The calendar shows your pickups and deliveries (with appointment times when they are set), your pending follow-ups, invoice due dates and document expiration dates. It covers two weeks back to 60 days ahead.' },
        ],
      },
      {
        title: 'Add the link to your calendar app',
        body: [
          { p: 'The link appears right after you create it. Add it to your calendar now, because it is shown only this once.' },
          { ol: [
            '**Your private calendar link** is the address your calendar app reads.',
            '**Copy** copies the link, for calendar apps where you paste an address yourself.',
            'Tick **Leave out carrier, broker and customer names** before you add the link if the calendar is shared or shown on a screen other people see. Events then show without those names.',
            '**Add to Google Calendar** opens Google Calendar with the link ready to add.',
            '**Open in Apple Calendar or Outlook** hands the link to the calendar app on your computer or phone.',
            'Anyone who has the link can see these events, so keep it private.',
          ] },
          { img: img('how-to-connect-your-calendar', '02-your-link.jpg', 1280, 716, 'The Calendar feed card right after creating a link, with the private link, Copy, the leave out names checkbox, the two calendar buttons and the privacy warning marked') },
          { p: 'Your calendar app then asks you to confirm the new calendar. That part happens in Google Calendar, Apple Calendar or Outlook, not in DispatchDesk.' },
        ],
      },
      {
        title: 'Come back later: replace the link',
        body: [
          { p: 'When you open the **Calendar** tab again, the card says the link is on but does not show it.' },
          { ol: [
            'This line tells you the link is on. For your privacy it is shown only once, when it is created.',
            'Click **Create a new link** if you need to see a link again, for example to add it to a second calendar, or if the old one was shared by mistake. Confirm with **Create new link**. The old link stops working right away, so add the new one to every calendar that used the old one.',
            '**Turn off** stops the calendar link completely.',
          ] },
          { img: img('how-to-connect-your-calendar', '03-link-on.jpg', 1280, 441, 'The Calendar feed card when a link already exists, with the link is on message and the Create a new link and Turn off buttons marked') },
        ],
      },
      {
        title: 'Turn the link off',
        body: [
          { ol: [
            'Click **Turn off**. DispatchDesk tells you that calendars using the link stop updating. Events already shown there may stay until the calendar app removes them.',
            'Click **Turn off** again to confirm.',
          ] },
          { img: img('how-to-connect-your-calendar', '04-turn-off.jpg', 1016, 496, 'The Turn off the calendar link message with its explanation and the red Turn off button marked') },
          { p: 'You can create a new link at any time. It will be a different link, so add it to your calendar app again.' },
        ],
      },
    ],
    goodToKnow: [
      'Calendar apps check the link for changes every few hours, so a new load or follow-up does not show there at once. How often is up to the calendar app.',
      'The calendar is read-only. Changing or deleting an event in your calendar app does not change anything in DispatchDesk.',
      'The link shows your own loads, follow-ups, invoices and documents. On a team, each member creates their own link.',
      'Canceled loads are left out, and only follow-ups that are still pending are shown.',
      'The calendar holds up to 500 events. If you have more, the upcoming ones closest to today are kept first.',
    ],
    related: ['how-to-set-up-notifications', 'how-to-use-invoices', 'how-to-manage-carrier-documents', 'getting-started'],
  },
  {
    slug: 'how-to-search-and-use-keyboard-shortcuts',
    group: 'account',
    title: 'How to search and use keyboard shortcuts',
    description: 'Find any carrier from the top search box, jump to a carrier, load, broker or page with Ctrl+K, and learn every keyboard shortcut in DispatchDesk.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app',
    appLabel: 'Open DispatchDesk',
    intro: 'Two things at the top of every page get you anywhere fast: the search box and the jump menu. This guide shows both, then lists every keyboard shortcut in the app.',
    lead: LEAD,
    steps: [
      {
        title: 'Search carriers from the top bar',
        body: [
          { ol: [
            'Click the search box in the top bar and type a company name, an MC number or a USDOT number. Press **Enter**.',
            '**Jump to** next to it opens the jump menu, described below.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '01-top-search.jpg', 1280, 296, 'The top bar with a search typed in the search box and the Jump to button with its Ctrl and K keys marked') },
          { p: 'The search opens the Carrier list with your matches.' },
          { ol: [
            'Your search is filled in on the Carrier list. Change it here or add filters.',
            'Click a carrier to open it.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '02-search-results.jpg', 1280, 1186, 'The Carrier list after a top bar search, with the search field and the first matching carrier marked') },
          { ul: [
            'The search looks at the company name, the DBA name, the email address and the city.',
            'When you type three or more digits, it also looks at the USDOT and MC numbers (numbers that start with what you typed) and at phone numbers (anywhere in the number).',
          ] },
        ],
      },
      {
        title: 'Open the jump menu',
        body: [
          { p: 'Press **Ctrl+K** on Windows or **⌘K** on a Mac, on any page. You can also click **Jump to** in the top bar, or press **/** when you are not typing in a field. On the Follow-ups page, **/** jumps to that page’s search box instead.' },
          { ol: [
            'Type here to search. Without typing, you get the lists below.',
            '**Actions** start something: **Add carrier**, **Log a load**, **Start dialer session**, **New email**, **Ask the AI dispatcher**, **FMCSA lookup by USDOT or MC** and **Calculate rate per mile**.',
            '**Go to** opens a page. Type a few letters of a page name to find any page in the menu.',
            'Use the **↑** and **↓** keys to move and **Enter** to open. **Esc** closes the menu, and so does **Ctrl+K** again.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '03-jump-menu.jpg', 1272, 1464, 'The jump menu with the search field, the Actions list, the Go to list of pages and the keyboard hints at the bottom marked') },
        ],
      },
      {
        title: 'Find a carrier, load or broker from the jump menu',
        body: [
          { ol: [
            'Type two or more letters or digits.',
            '**Carriers** that match appear first, with their MC number, USDOT number and state.',
            '**Brokers** and **Loads** that match come next. Press **Enter** to open the highlighted row, or click any row.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '04-jump-search.jpg', 1272, 984, 'The jump menu after typing a word, with the search field, the matching carriers and a matching broker marked') },
          { ul: [
            'Type **#** and a load reference to find a load, for example #4108.',
            'Type **MC** and a number to find a broker by MC number.',
            'Loads and brokers are searched only if you work with the dispatch pages. On a team, that depends on your work areas.',
            'When nothing matches, the menu says **No matches**.',
          ] },
        ],
      },
      {
        title: 'Use the Power dialer keys',
        body: [
          { p: 'The Power dialer is built for the keyboard. The start screen reminds you of the keys.' },
          { ol: [
            'The **Shortcuts** line under **Start** lists the keys.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '05-dialer-shortcuts.jpg', 744, 1140, 'The Session card on the Power dialer start screen with the Shortcuts line under the Start button marked') },
          { p: 'During a session, with a call step on screen:' },
          { ul: [
            '**C** places the call. Your calling app opens, as with a click on the call button.',
            '**1** to **9** and **0** choose the outcome: **1** No answer, **2** Busy, **3** Voicemail, **4** Interested, **5** Not interested, **6** Call back, **7** Follow up, **8** Converted, **9** Wrong number, **0** Do not call.',
            '**Ctrl+Enter** saves the call.',
            '**S** skips to the next carrier.',
          ] },
          { p: 'The letter and number keys are switched off while you type in a field, such as the notes.' },
        ],
      },
      {
        title: 'Step through carriers with [ and ]',
        body: [
          { p: 'When you open a carrier from a list, the carrier page remembers that list.' },
          { ol: [
            '**Previous** goes to the carrier before this one in the list. The key is **[**.',
            '**Next** goes to the carrier after it. The key is **]**.',
          ] },
          { img: img('how-to-search-and-use-keyboard-shortcuts', '06-previous-next.jpg', 1280, 370, 'The top of a carrier page with the position in the list and the Previous and Next buttons marked') },
          { p: 'The counter next to the buttons shows where you are in the list. The keys do nothing while you type in a field or have a window open.' },
        ],
      },
      {
        title: 'Learn the other shortcuts',
        body: [
          { ul: [
            '**Alt+M** opens the market map from any page.',
            '**N** on the Follow-ups page starts a new follow-up, and **/** jumps to its search box.',
            'In the AI dispatcher, **Enter** sends your message and **Shift+Enter** starts a new line.',
            '**Esc** closes the open window or menu.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'Single-key shortcuts such as **/**, **C**, **S**, **N**, **[** and **]** work only when you are not typing in a field.',
      'On a Mac, use **⌘** where this guide says **Ctrl** for the jump menu.',
      'The top search box finds carriers only. Use the jump menu to find loads, brokers and pages.',
      'The jump menu shows the first few matches of each kind. Type more of the name to narrow it down, or use the search on the Carrier list, Loads or Brokers page for the full list.',
      'You only see the pages and records you are allowed to open, both in the search and in the jump menu.',
    ],
    related: ['getting-started', 'how-to-use-the-carrier-list', 'how-to-use-the-carrier-page', 'how-to-set-up-calling'],
  },
  {
    slug: 'how-to-install-dispatchdesk-on-your-phone',
    group: 'account',
    title: 'How to install DispatchDesk on your phone or computer',
    description: 'Install DispatchDesk as an app on your computer, Android phone, iPhone or iPad, so it opens from its own icon and can send you push alerts.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app',
    appLabel: 'Open DispatchDesk',
    intro: 'DispatchDesk runs in your browser, and you can also install it as an app. It then opens from its own icon in its own window, with the same account and the same data. There is nothing to download from an app store.',
    lead: LEAD,
    steps: [
      {
        title: 'Install on a computer or an Android phone',
        body: [
          { p: 'Use Chrome or Edge. When the browser is able to install DispatchDesk, the account menu gets one more item.' },
          { ol: [
            'Click your name at the top right. On a phone you see only your initials.',
            'Click **Install app**. Your browser asks you to confirm. Confirm it there.',
          ] },
          { img: img('how-to-install-dispatchdesk-on-your-phone', '01-install-app.jpg', 840, 818, 'The open account menu at the top right with the account button and the Install app item marked') },
          { p: 'DispatchDesk confirms with **DispatchDesk was added to this device**. From now on, open it from its icon like any other app.' },
          { note: '**Install app** shows only when your browser offers an install. If you do not see it, DispatchDesk may already be installed on this device, or your browser does not support installing.' },
        ],
      },
      {
        title: 'Add DispatchDesk to the Home Screen on an iPhone or iPad',
        body: [
          { p: 'On an iPhone or iPad, open DispatchDesk in Safari and sign in. The account menu shows a different item there.' },
          { ol: [
            'Tap your initials at the top right.',
            'Tap **Add to Home Screen**.',
          ] },
          { img: img('how-to-install-dispatchdesk-on-your-phone', '02-add-to-home-screen.jpg', 860, 818, 'The account menu on an iPhone with the account button and the Add to Home Screen item marked') },
          { p: 'DispatchDesk cannot add itself to the Home Screen on these devices, so it shows you the steps to do in Safari.' },
          { ol: [
            'Follow the three steps: in Safari, tap the Share button, choose **Add to Home Screen**, then tap Add. Then open DispatchDesk from your Home Screen.',
            'Push alerts on iPhone and iPad work only in the Home Screen app, and need iOS 16.4 or later.',
            'Tap **Done** to close the steps.',
          ] },
          { img: img('how-to-install-dispatchdesk-on-your-phone', '03-iphone-steps.jpg', 860, 624, 'The Add DispatchDesk to your Home Screen window with the three Safari steps, the note about push notifications and the Done button marked') },
        ],
      },
      {
        title: 'Turn on push alerts in the installed app',
        body: [
          { p: 'An installed app can alert you even when it is closed, for example when a follow-up is due or a driver checks in.' },
          { ol: [
            'Open DispatchDesk from its icon.',
            'Go to **Settings**, open the **Notifications** tab and click **Turn on for this device** in the **Push notifications** card.',
          ] },
          { p: '[How to set up notifications](/help/how-to-set-up-notifications) shows this card and how to choose which alerts you get.' },
        ],
      },
    ],
    goodToKnow: [
      'The installed app is the same DispatchDesk. You sign in with the same email and see the same data as in the browser.',
      'Neither menu item shows when you are already using the installed app.',
      'DispatchDesk needs an internet connection. Without one, the installed app shows **You’re offline** and a **Try again** link.',
      'Push alerts are turned on for each device separately. Installing the app does not turn them on by itself.',
      'To remove the app, uninstall it the way you remove any app on your device. Your account and data stay as they are.',
    ],
    related: ['how-to-set-up-notifications', 'getting-started', 'how-to-search-and-use-keyboard-shortcuts'],
  },
];
