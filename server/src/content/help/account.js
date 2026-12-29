/** Help Center articles (account). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });
const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

export const ARTICLES = [
  {
    slug: 'plans-and-billing',
    group: 'start',
    title: 'How to manage your plan and billing',
    description: 'See your plan, your usage against its limits, the plans you can choose, how to redeem a code and your payment history on the DispatchDesk Billing page.',
    published: '2026-12-23',
    updated: '2026-12-27',
    appPath: '/app/billing',
    appLabel: 'Open Billing',
    intro: 'The Billing page shows which plan you are on, how much of it you have used, the plans you can choose, and every payment you have made. This guide walks through each part of the page.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Billing',
        body: [
          { p: 'You can also open it from the menu under your name at the top right.' },
          { ol: [
            'In the left menu, click **Account** to open that group, then click **Billing**.',
            '**Current plan** shows the plan you are on now.',
            '**Usage** shows how much of that plan you have used.',
          ] },
          { img: img('plans-and-billing', '01-open-billing.jpg', 1280, 640, 'The Billing page with the Billing menu item, the Current plan card and the Usage card marked') },
        ],
      },
      {
        title: 'Read the Current plan card',
        body: [
          { p: 'What this card says depends on where your account stands. On a free trial it looks like this:' },
          { ol: [
            'The plan whose features you have right now.',
            'How many days of the free trial are left, and the date it ends.',
          ] },
          { img: img('plans-and-billing', '02-current-plan-trial.jpg', 762, 692, 'The Current plan card during a free trial with the plan name and the days left marked') },
          { p: 'With a plan you paid for, the card shows the plan, the **Active** badge and the end date:' },
          { ol: [
            '**Ends on** is the last day of the period you paid for.',
            'A plan that is paid manually does not renew by itself.',
            'Click **Pay for the next period** before the end date to keep working without a break. The new period is added to your current end date, so paying early costs you nothing.',
          ] },
          { img: img('plans-and-billing', '09-paid-plan.jpg', 762, 692, 'The Current plan card of a paid plan with the end date, the paid manually note and the Pay for the next period button marked') },
          { ul: [
            'If your trial has ended and you have no plan, the card is headed **Trial ended** with a **Read-only** badge and says when the trial ended. Your data is kept and you can still view it.',
            'If your team owner pays for a Teams plan, the card says **Provided by your team. The team owner manages this subscription.**',
            'A plan from a code or a gift says **Given to you by an administrator.** No payment is taken for it.',
          ] },
        ],
      },
      {
        title: 'Check your usage',
        body: [
          { p: 'Each line in **Usage** shows what you have used and your plan’s limit. The bar changes color as you get close to the limit, and turns red when you have almost reached it.' },
          { ol: [
            'Totals such as **Carrier records**, **Saved generators**, **Sequences** and **Automations** count everything you have right now.',
            'Lines that say “today” or “this month”, such as **Emails sent today**, **FMCSA leads saved today**, **AI messages this month** and **Generated leads this month**, start again from zero.',
            '**File storage** counts the files you have uploaded. On a team it reads **File storage (shared by your team)**.',
            'Daily and monthly limits reset at midnight in your own time zone. You set the time zone in **Settings**, on the **Profile** tab.',
          ] },
          { img: img('plans-and-billing', '03-usage.jpg', 1280, 593, 'The Usage card with a total, the daily counters, File storage and the reset note marked') },
          { note: 'AI calls made with your own AI key do not count toward **AI messages this month**.' },
        ],
      },
      {
        title: 'Compare the plans',
        body: [
          { p: 'Under **Plans** there is one card for each plan, with its name, a short description, its price and what it includes. For a side by side view, see [the pricing page](/pricing).' },
          { ol: [
            '**Pro** is the monthly plan for one person.',
            '**Annual** has the same features and is paid once a year.',
            '**Team seats** shows only if you own a team and have no plan yet. Leave it on **auto** to pay for the people on your team, or type a higher number. It can never go below the plan’s minimum or the number of people on your team.',
          ] },
          { img: img('plans-and-billing', '04-plans.jpg', 1280, 229, 'The Plans section with the Pro card, the Annual card and the Team seats field marked') },
          { p: 'The lower part of each card lists what the plan includes and has the button for that plan. The picture shows an account on the Pro plan:' },
          { ol: [
            'The list shows the plan’s limits and features.',
            '**Current plan** marks the plan you have now. During the free trial no card is marked, because the trial is not a paid plan yet.',
            '**Pay for Annual** starts a payment for that plan.',
          ] },
          { img: img('plans-and-billing', '05-plan-features-and-buttons.jpg', 1160, 1226, 'The feature lists of two plan cards with the Current plan button and the Pay for Annual button marked') },
          { p: 'The **Teams** plan is paid per team member:' },
          { ol: [
            'Teams adds sales and dispatcher roles, permissions per role and member, handing signed carriers to dispatch, and a manager overview.',
            'Only the team owner sees **Pay for Teams**. Everyone else sees **Create a team first**, which opens the Team page.',
            'The line under the cards lists the ways you can pay. Plans start when the payment is confirmed, and they do not renew by themselves.',
          ] },
          { img: img('plans-and-billing', '11-teams-plan.jpg', 1280, 743, 'The Teams plan card with the team features, the Pay for Teams button and the note about manual payment marked') },
          { note: 'You can pay for any plan while your free trial is still running, Pro included. The period you pay for is counted from the day your trial would have ended, so you lose no trial days.' },
        ],
      },
      {
        title: 'Redeem a code',
        body: [
          { p: 'If we gave you a code for free months, use it in the **Have a code?** card near the bottom of the page.' },
          { ol: [
            'Type the code under **Enter your code**.',
            'Click **Redeem**.',
          ] },
          { img: img('plans-and-billing', '06-have-a-code.jpg', 1280, 181, 'The Have a code card with a code typed in and the Redeem button marked') },
          { p: 'When the code is accepted, a welcome window opens:' },
          { ol: [
            'The plan you got and for how long.',
            '**Now unlocked** lists what the plan includes.',
            'Click **Start using Pro** to close the window.',
          ] },
          { img: img('plans-and-billing', '07-welcome.jpg', 896, 892, 'The Welcome to Pro window with the plan length, the Now unlocked list and the Start using Pro button marked') },
          { p: 'The **Current plan** card now shows the plan:' },
          { ol: [
            'The **Active** badge.',
            '**Ends on** is the day the free months run out.',
            'The note says the plan was given to you and that no payment is taken.',
          ] },
          { img: img('plans-and-billing', '08-plan-from-a-code.jpg', 662, 424, 'The Current plan card after a code with the Active badge, the end date and the given to you note marked') },
          { ul: [
            'Each code works once per account.',
            'A code never shortens what you already have. If your plan already lasts longer than the code gives, the code is not used up.',
            'The **Have a code?** card shows when you have no plan, or when your plan came from a code or a gift. It is hidden while you are on a plan you paid for or a plan from your team.',
            'If a code does not work, the page tells you why: it is not valid or can no longer be used, or you have already used it.',
          ] },
        ],
      },
      {
        title: 'See your payment history',
        body: [
          { p: '**Payment history** at the bottom of the page lists every confirmed payment with its **Date**, **Description**, **Period**, **Amount** and **Status**.' },
          { ol: [
            'The description names the plan, how you paid and your payment reference.',
            'The period is the time that payment covers.',
          ] },
          { img: img('plans-and-billing', '10-payment-history.jpg', 1280, 244, 'The Payment history table with the description and the period of a payment marked') },
          { p: 'Until your first payment is confirmed, this card says **No payments yet**.' },
        ],
      },
    ],
    goodToKnow: [
      'Payment is manual for now: you send the money yourself, then tell us you paid. The plan starts when we confirm the payment. The steps are in [How to pay for a plan](/help/how-to-pay-for-a-plan).',
      'A paid plan runs for the period you paid for and then stops. You get a notification three days before it ends.',
      'To move to another plan while yours is still running, pay for the other plan the same way. When that payment is confirmed, the new plan starts that day and replaces the current one.',
      'If we give you a plan as a gift, a welcome window shows it the next time you open the app.',
      'Partner accounts also see a **Partner program** card on this page, with the **Open partner page** button. See [How to use your partner link and track commission](/help/how-to-use-the-partner-program).',
      'When a trial or a plan ends, nothing is deleted. You can still view and export your data, and you can choose a plan at any time. See [How to use the free trial](/help/how-to-use-the-free-trial).',
    ],
    related: ['how-to-pay-for-a-plan', 'how-to-use-the-free-trial', 'how-to-use-the-partner-program', 'how-to-invite-your-team', 'how-to-use-teams'],
  },
  {
    slug: 'how-to-pay-for-a-plan',
    group: 'account',
    title: 'How to pay for a plan',
    description: 'Pay for a DispatchDesk plan step by step: choose the plan, send the payment with your reference, tell us you paid, and see when the plan becomes active.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/billing',
    appLabel: 'Open Billing',
    intro: 'Plans are paid manually for now. You choose a plan, send the money yourself with one of the payment methods shown, and then tell us you paid. Your plan starts when we confirm the payment.',
    lead: LEAD,
    steps: [
      {
        title: 'Choose a plan',
        body: [
          { p: 'Open **Billing** (in the **Account** group of the left menu) and scroll to **Plans**. Each plan card has its own button.' },
          { ol: [
            'Click **Pay for Pro** to pay for one month.',
            'Or click **Pay for Annual** to pay for a year. The team owner also has **Pay for Teams** on the Teams card.',
          ] },
          { img: img('how-to-pay-for-a-plan', '01-choose-a-plan.jpg', 1280, 617, 'Two plan cards on the Billing page with the Pay for Pro and Pay for Annual buttons marked') },
          { note: 'You do not have to wait for your free trial to end. If you pay during the trial, the period you pay for is counted from the day the trial would have ended, so you lose no trial days. The pay window says so.' },
        ],
      },
      {
        title: 'Note your reference',
        body: [
          { p: 'A window named after the plan opens, for example **Pay for Pro**. At the top it shows the **Amount** to pay, the plan and the period it covers, and your **Reference**.' },
          { p: 'The reference (marked) tells us which account a payment belongs to. Put it in the reference or message field of your payment. Click the copy icon next to it to copy it.' },
          { img: img('how-to-pay-for-a-plan', '02-reference.jpg', 600, 224, 'The Reference box in the payment window with the payment reference and its copy icon marked') },
        ],
      },
      {
        title: 'Send the payment',
        body: [
          { p: 'Under **1. Pay with one of these** you see the payment methods that are available right now. There can be up to three: **Bank wire (SWIFT)**, **USDT (crypto)** and **Taptap Send**.' },
          { ol: [
            'Click a method to see its details.',
            'These are the details to send the money to. The picture shows made-up demo details. Always use the ones on your own Billing page.',
            'Click **Copy details** to copy them.',
          ] },
          { img: img('how-to-pay-for-a-plan', '03-payment-methods.jpg', 1140, 526, 'The payment methods in the payment window with the method buttons, the details and the Copy details button marked') },
          { p: 'Now send the money from your own bank, wallet or Taptap Send app. Nothing is charged from inside DispatchDesk.' },
          { ul: [
            'For USDT, the window can also show **Copy address** and a code to scan with your wallet app.',
            'If the USDT method shows **Send exactly** with an amount, send that exact amount. It identifies your payment, so it can be confirmed by itself a few minutes after the transfer. If your wallet cannot send those decimals, send the normal amount and report the transaction ID in the next step. We then check it by hand.',
          ] },
        ],
      },
      {
        title: 'Tell us you paid',
        body: [
          { p: 'After you sent the money, fill in **2. Tell us you paid** in the same window.' },
          { ol: [
            'Under **Paid with**, choose the method you used.',
            'Under **Transaction ID**, type the bank reference, the USDT transaction hash or the Taptap Send transfer number.',
            '**Note (optional)** is for anything that helps us find the payment, such as the sender name and the date.',
            'Click **I’ve paid**. The button works once a method is chosen and a transaction ID is typed.',
            '**Later** closes the window and keeps the payment open, so you can pay first and come back.',
            '**Cancel this payment** drops it, for example if you picked the wrong plan.',
          ] },
          { img: img('how-to-pay-for-a-plan', '04-tell-us-you-paid.jpg', 1156, 860, 'The Tell us you paid form with Paid with, Transaction ID, the note, and the I’ve paid, Later and Cancel this payment buttons marked') },
        ],
      },
      {
        title: 'Come back to an open payment',
        body: [
          { p: 'If you clicked **Later**, the Billing page shows a yellow banner at once. It says it is waiting for your payment, and it stays there when you come back later.' },
          { ol: [
            'Your reference is shown again.',
            'Click **Pay or report payment** to open the window again and tell us you paid.',
          ] },
          { img: img('how-to-pay-for-a-plan', '05-waiting-for-payment.jpg', 1200, 120, 'The waiting for payment banner on the Billing page with the reference and the Pay or report payment button marked') },
          { p: 'After you click **I’ve paid**, the banner turns blue and starts with **Payment under review**.' },
          { ol: [
            'We usually confirm a payment within one business day.',
            'Click **View** to open the window again, for example to correct the transaction ID.',
          ] },
          { img: img('how-to-pay-for-a-plan', '06-under-review.jpg', 1080, 120, 'The payment under review banner on the Billing page with the one business day note and the View button marked') },
        ],
      },
      {
        title: 'See your plan start',
        body: [
          { p: 'When we confirm the payment, you get a **Payment confirmed** notification and the **Current plan** card changes.' },
          { ol: [
            'The plan shows the **Active** badge.',
            '**Ends on** is the last day of the period you paid for.',
            'The plan does not renew by itself. Click **Pay for the next period** before it ends, and follow the same steps.',
          ] },
          { img: img('how-to-pay-for-a-plan', '07-plan-active.jpg', 656, 692, 'The Current plan card after a confirmed payment with the Active badge, the end date and the Pay for the next period button marked') },
          { p: 'The payment also appears under **Payment history** at the bottom of the page.' },
        ],
      },
    ],
    goodToKnow: [
      'Payment is manual for now. There is no card payment and no automatic renewal.',
      'If we cannot confirm a payment, you get a **Payment not confirmed** notification, and a red banner on the Billing page gives the reason.',
      'If you start the same plan again within a week, you keep the same reference.',
      'Paying for the next period early is safe: the new period is added to your current end date.',
      'You can pay after your trial has ended. A read-only account can still use the Billing page.',
      'For a Teams plan, the amount covers every seat. Only the team owner can pay for it.',
      'If the page says **Payment details are not set up yet**, plans cannot be paid for at the moment. See also our [refund policy](/refunds).',
    ],
    related: ['plans-and-billing', 'how-to-invite-your-team'],
  },
  {
    slug: 'how-to-use-the-free-trial',
    group: 'account',
    title: 'How to use the free trial',
    description: 'See how many days of your DispatchDesk free trial are left, what happens when the trial ends, and how to choose a plan to keep working.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/billing',
    appLabel: 'Open Billing',
    intro: 'A new account starts with a free trial, normally 14 days from the day you sign up. You do not need to pay or enter any payment details to start it. This guide shows where to see the days left and what changes when the trial ends.',
    lead: LEAD,
    steps: [
      {
        title: 'See how many days are left',
        body: [
          { p: 'While the trial runs, every page of the app shows how long you have.' },
          { ol: [
            'The line at the top of the page shows the days left and the date the trial ends.',
            'Click **See plans** to open the Billing page.',
            'The box at the bottom of the left menu shows the days left too. Click it to open Billing.',
          ] },
          { img: img('how-to-use-the-free-trial', '01-trial-running.jpg', 1280, 694, 'The Dashboard during a free trial with the days left line, the See plans link and the trial box in the left menu marked') },
        ],
      },
      {
        title: 'Check what the trial includes',
        body: [
          { p: 'Open **Billing**. The **Current plan** card shows the plan your trial is based on.' },
          { ol: [
            'This is the plan whose features and limits you have during the trial.',
            'The text below repeats the days left and the end date.',
          ] },
          { img: img('how-to-use-the-free-trial', '02-trial-on-billing.jpg', 762, 692, 'The Current plan card on the Billing page during a free trial with the plan name and the days left text marked') },
          { p: 'The **Usage** card on the same page shows how much of each limit you have used. See [How to manage your plan and billing](/help/plans-and-billing).' },
        ],
      },
      {
        title: 'Know what happens when the trial ends',
        body: [
          { p: 'If you have no plan when the trial ends, your account becomes read-only. Nothing is deleted.' },
          { ol: [
            'The line at the top turns yellow and says the trial has ended.',
            'Click **Choose a plan** to open Billing.',
            'The box in the left menu now says **Trial ended**.',
          ] },
          { img: img('how-to-use-the-free-trial', '03-trial-ended.jpg', 1280, 694, 'The Carrier list after the trial ended with the yellow trial ended line, the Choose a plan link and the Trial ended box marked') },
          { p: 'You can still sign in, open every page, read your carriers, loads and notes, and export your data. You cannot add or change anything. When you try, the app shows a message like this (marked):' },
          { img: img('how-to-use-the-free-trial', '04-write-refused.jpg', 1280, 531, 'The Add carrier window after the trial ended showing the message that the trial has ended and to choose a plan') },
          { ul: [
            'Emails that were scheduled wait. They are not sent while the account is read-only.',
            'AI features and Find leads stop until you have a plan.',
            'You can still use the Billing page, and you can still accept an invitation to a team.',
          ] },
        ],
      },
      {
        title: 'Choose a plan to keep working',
        body: [
          { p: 'Open **Billing**. The **Current plan** card is headed **Trial ended**, with a **Read-only** badge, and shows the day your trial ended (marked).' },
          { img: img('how-to-use-the-free-trial', '05-ended-on-billing.jpg', 656, 692, 'The Current plan card on the Billing page after the trial ended with the text giving the end date marked') },
          { p: 'Scroll down to **Plans** and pick one.' },
          { ol: [
            'Click **Pay for Pro** to pay for a month.',
            'Or click **Pay for Annual** to pay for a year.',
          ] },
          { img: img('how-to-use-the-free-trial', '06-choose-a-plan.jpg', 1280, 617, 'Two plan cards on the Billing page after the trial ended with the Pay for Pro and Pay for Annual buttons marked') },
          { p: 'The next steps are in [How to pay for a plan](/help/how-to-pay-for-a-plan). Your account works fully again when your plan starts. If you have a code, the **Have a code?** card on the same page starts a plan too.' },
        ],
      },
    ],
    goodToKnow: [
      'The trial counts from the day you created your account, not from your first sign-in.',
      'If you signed up through a partner link, your trial can be longer. The days left on your screen are always the right number.',
      'You get a reminder in the app and by email 3 days before the trial ends, 1 day before, and once more when it has ended.',
      'You can pay for a plan before the trial ends: **Pay for Pro**, **Pay for Annual** and **Pay for Teams** work during the trial. The period you pay for is counted from the day the trial would have ended, so you lose no trial days.',
      'Your data stays in your account after the trial ends. You can download it from **Settings**, on the **Data & account** tab.',
      'If you join a team that has a plan, you work on the team plan and the trial no longer matters.',
    ],
    related: ['plans-and-billing', 'how-to-pay-for-a-plan', 'getting-started'],
  },
  {
    slug: 'how-to-use-the-partner-program',
    group: 'account',
    title: 'How to use your partner link and track commission',
    description: 'Find your DispatchDesk partner link, sign your partner agreement on the web, and follow the people you referred, your commission and your payouts.',
    published: '2026-12-23',
    updated: '2026-12-29',
    appPath: '/app/partner',
    appLabel: 'Open the Partner program page',
    intro: 'Partners earn a share of what the people they refer pay. If your account is a partner account, you sign in as usual and the Partner program page gives you your link, the people who signed up through it, your progress and what you have earned. The page is only useful for partner accounts.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the partner page',
        body: [
          { p: 'You sign in with your normal DispatchDesk account. There is no separate partner password. A partner account has three ways to the page:' },
          { ul: [
            'In the left menu, open **Account** and click **Partner**.',
            'Click your name at the top right and click **Partner program**.',
            'Open **Billing**, scroll to the **Partner program** card at the bottom and click **Open partner page** (marked).',
          ] },
          { img: img('how-to-use-the-partner-program', '01-open-partner-page.jpg', 1280, 185, 'The Partner program card at the bottom of the Billing page with the Open partner page button marked') },
          { p: 'The menu row and the card only show when your account is a partner account. If you open the page without one, it says **This account is not a partner account**.' },
          { p: 'New partner? If we added you with your email before you had an account, sign up with that same email and confirm it. The account then becomes your partner account on its own.' },
        ],
      },
      {
        title: 'Read and sign a document',
        body: [
          { p: 'We can send you a document to sign, for example your partner agreement. A **Documents** card then shows at the top of the Partner program page, and the document says **Waiting for your signature**. Click **Read and sign** on its row. The document opens.' },
          { ol: [
            'Read the text. Scroll inside the box to read all of it.',
            'Type your name under **Your full name**. Your typed name is your signature.',
            'Tick **I have read this document and I agree to it.**',
            'Click **Sign**.',
          ] },
          { img: img('how-to-use-the-partner-program', '08-sign-document.jpg', 1280, 1328, 'A partner agreement open on the Partner program page with the text, the Your full name box, the agree tick box and the Sign button marked') },
          { p: 'The row then shows **Signed**, with your name and the time. Click **View** to open the document again, and **Print or save as PDF** to keep a copy.' },
          { p: 'With your signature we keep your typed name, your account, the date and time, and the internet address and browser you signed from. You can sign even when your own free trial has ended.' },
        ],
      },
      {
        title: 'Copy and share your link',
        body: [
          { p: 'The **Your link** card holds the link that is yours alone.' },
          { ol: [
            'Next to **Send people to**, pick the page your link opens: **Home page**, **Pricing** or **Sign-up page**. Your code works on each of them.',
            'This is your link. It ends with your own partner code.',
            'Click **Copy link**, then paste it in an email, a post or a message.',
          ] },
          { img: img('how-to-use-the-partner-program', '02-your-link.jpg', 1280, 288, 'The Your link card on the Partner program page with the Send people to choices, the partner link and the Copy link button marked') },
          { p: 'The text under the link gives your terms: how long a click counts, whether people who sign up through you get a longer free trial, and what you earn. Anyone who opens your link and creates an account in the same browser within 90 days is credited to you.' },
        ],
      },
      {
        title: 'Read your numbers',
        body: [
          { p: 'Four boxes sum up everything since you became a partner. The numbers in the pictures are demo numbers.' },
          { ol: [
            '**Link clicks** counts how many times your link was opened.',
            '**Sign-ups** counts the accounts credited to you. The small line shows how many signed up in the last 30 days.',
            '**Commission earned** is your share so far. The small line shows the payments it was worked out on.',
            '**Waiting to be paid** is the commission we still owe you. The small line shows what was already paid out.',
          ] },
          { img: img('how-to-use-the-partner-program', '03-numbers.jpg', 1280, 189, 'The four number boxes on the Partner program page: Link clicks, Sign-ups, Commission earned and Waiting to be paid') },
        ],
      },
      {
        title: 'See your progress',
        body: [
          { p: 'The **Your progress** card shows the path from a click to a paying customer as three bars.' },
          { ol: [
            '**Opened your link** is the number of clicks.',
            '**Signed up** is the number of accounts created through your link, and its share of the people who opened it.',
            '**Paid** is the number of those accounts that paid at least once, and its share of the people who signed up.',
          ] },
          { img: img('how-to-use-the-partner-program', '06-progress.jpg', 1280, 552, 'The Your progress card with the Opened your link, Signed up and Paid bars marked') },
          { p: 'The line under the bars says how many people are on a free trial now, how many are paying now, and how many paid for the first time in the last 30 days. The **How you get paid** card beside it repeats your terms in three steps.' },
        ],
      },
      {
        title: 'See the people you referred',
        body: [
          { p: 'The **People you referred** card lists every account that signed up through your link, newest first.' },
          { ol: [
            'The tabs filter the list: **All**, **Paying**, **On trial**, **Trial ended**, **Stopped paying** and **Signed up**. A tab only shows when somebody has that status. The number beside each is how many people it holds.',
            '**Status** says where the person stands. **On trial** shows the day the trial ends. A person who paid shows the day of the first payment.',
            '**They paid** is what the person paid in the time your commission counts.',
            '**Your commission** is your share from that person. If your terms have a time limit, the small line shows the day it ends for that person.',
          ] },
          { img: img('how-to-use-the-partner-program', '07-people.jpg', 1280, 1035, 'The People you referred card with the status tabs and the Status, They paid and Your commission columns marked') },
          { p: 'Each person shows with a first name, the first letter of the last name, and an email with most of it hidden. That is enough to recognise your own students. Full contact details stay private to each account. When the list is longer than 8 people, a **Search** box shows at the top of the card.' },
          { p: 'What each status means:' },
          { ul: [
            '**Paying**: the person paid and has a live plan now.',
            '**On trial**: the person is in the free trial and has not paid yet.',
            '**Trial ended**: the free trial is over and the person has not paid.',
            '**Stopped paying**: the person paid before and has no live plan now.',
            '**Signed up**: the person has an account, with no trial running and no payment.',
          ] },
        ],
      },
      {
        title: 'Follow it month by month',
        body: [
          { p: 'The **By month** table lists the last 12 months that had any activity, newest first.' },
          { ol: [
            '**Sign-ups** is the number of new accounts from your link in that month.',
            '**Customers paid** is what your referred customers paid in that month.',
            '**Your commission** is your share of those payments.',
          ] },
          { img: img('how-to-use-the-partner-program', '04-by-month.jpg', 1280, 369, 'The By month table on the Partner program page with the Sign-ups, Customers paid and Your commission columns marked') },
        ],
      },
      {
        title: 'Check your payouts',
        body: [
          { p: 'When we pay you commission, we record it. The **Payouts** card then lists each payout with its date, a note and the amount (marked). Before your first payout the card says **No payouts yet**.' },
          { img: img('how-to-use-the-partner-program', '05-payouts.jpg', 1280, 190, 'The Payouts card on the Partner program page with one recorded payout, its date, note and amount marked') },
        ],
      },
    ],
    goodToKnow: [
      'You only see the people who signed up through your own link. Another partner never sees yours, and you never see theirs.',
      'The list shows a short name and a hidden email. It never shows a phone number, a full email or what the person keeps in the CRM.',
      'An account is credited to you once, when it is created. That does not change later.',
      'Commission counts on payments that were actually paid. A sign-up that never pays earns nothing.',
      'Your terms can limit commission to the first months of each customer. The text under your link says so if they do.',
      'If the text under your link says **The link is turned off right now**, new sign-ups are not credited until it is turned on again.',
      'Signing up through your own link does not credit your own account to you.',
      'A signed document cannot be changed. If the terms change, we send you a new document to sign.',
    ],
    related: ['plans-and-billing', 'how-to-use-the-free-trial'],
  },
  {
    slug: 'how-to-use-settings',
    group: 'account',
    title: 'How to set up your account in Settings',
    description: 'A tour of every Settings tab in DispatchDesk: profile, security, appearance, notifications, calendar, calling, email signature, AI key, and your data.',
    published: '2026-12-23',
    updated: '2026-12-27',
    appPath: '/app/settings',
    appLabel: 'Open Settings',
    intro: 'Settings is where you set up your own account: your name and company, how you get notified, how calls are placed, your email signature and more. This guide walks through each tab and links to the guides that go deeper.',
    lead: LEAD,
    steps: [
      {
        title: 'Open Settings',
        body: [
          { p: 'Settings has nine tabs. Each tab saves by itself, so finish one before you move to the next.' },
          { ol: [
            'In the left menu, click **Account** to open that group, then click **Settings**. You can also click your name at the top right and choose **Settings**.',
            'Click a tab to open that part of your settings.',
          ] },
          { img: img('how-to-use-settings', '01-open-settings.jpg', 1280, 694, 'The Settings page with the Settings link in the left menu and the row of nine tabs marked') },
        ],
      },
      {
        title: 'Fill in your profile',
        body: [
          { p: 'The **Profile** tab holds who you are. Carriers see some of it in your emails.' },
          { ol: [
            'Click **Upload** to add a photo. It can be a PNG, JPG, WebP or GIF file up to 3 MB. It shows on your community posts and to your team.',
            'Type your **Full name** and **Phone**. Your email address cannot be changed here.',
            '**Company name** fills the `{{my_company}}` merge field in your email and text templates. While you are on a team, templates use the team name.',
            'Choose your **Time zone**. Dashboards, reminders and scheduling use it.',
            '**Bio** shows on your community profile.',
            'Click **Save profile**.',
          ] },
          { img: img('how-to-use-settings', '02-profile.jpg', 1280, 678, 'The Profile tab with the photo upload, name and phone, company name, time zone, bio and the Save profile button marked') },
          { p: 'Below the profile, the **Invoice branding** card holds the logo printed on your dispatch fee invoices and weekly statements. Freight invoices are issued in the carrier’s name and print without it.' },
          { ol: [
            'Click **Upload logo** and choose a PNG or JPEG file. You can also drop the file on the box at the left.',
          ] },
          { img: img('how-to-use-settings', '03-invoice-branding.jpg', 1280, 367, 'The Invoice branding card on the Profile tab with the Upload logo button marked') },
          { p: 'The full steps are in [How to add your logo to invoices](/help/how-to-add-your-logo-to-invoices).' },
        ],
      },
      {
        title: 'Check your security',
        body: [
          { p: 'The **Security** tab is about signing in.' },
          { ol: [
            '**Change password** sets a new password.',
            '**Google sign-in** shows whether a Google account is linked to your account.',
            '**Active sessions** lists every browser and device where you are signed in.',
          ] },
          { img: img('how-to-use-settings', '04-security.jpg', 1280, 774, 'The Security tab with the Change password card, the Google sign-in card and the Active sessions list marked') },
          { p: 'See [How to change your password and manage sessions](/help/how-to-secure-your-account).' },
        ],
      },
      {
        title: 'Choose how the app looks',
        body: [
          { p: 'Open the **Appearance** tab. Every choice is saved the moment you click, and it follows your account to every device.' },
          { img: img('how-to-use-settings', '05-appearance.jpg', 1280, 1143, 'The Appearance tab with Theme, Accent color, Background, Text size, Motion and Reset to defaults marked 1 to 6') },
          { ul: [
            '**Theme** (1): click **Light**, **Dark** or **Match system**. **Match system** follows the light or dark setting of your computer or phone.',
            '**Accent color** (2): click **Teal**, **Blue**, **Violet**, **Pink**, **Orange** or **Green**. It is the color of buttons, links, selected items and the light behind the app.',
            '**Background** (3): **Glow** shows colored light behind glass cards. **Soft** shows a fainter light. **Plain** shows no light and solid cards.',
            '**Text size** (4): **Small**, **Default** or **Large** makes text, buttons and spacing in the app smaller or larger.',
            '**Motion** (5): turn on **Reduce motion** to turn off page and menu animations in the app.',
            '**Reset to defaults** (6) puts every choice back to how a new account starts.',
          ] },
          { p: 'The accent color, background, text size and motion apply inside the app after you sign in. The browser extension uses your theme and your accent color.' },
        ],
      },
      {
        title: 'Choose your notifications',
        body: [
          { p: 'The **Notifications** tab has a switch for each kind of message. A switch saves when you click it.' },
          { ol: [
            '**In-app notifications** covers community replies and follow-up reminders in the bell at the top of the app. With it off, follow-up reminders still come while push is on. All other notifications always show in the bell.',
            '**Email notifications** lets the daily digest come by email from DispatchDesk itself when you have no connected mailbox. It needs a verified email address.',
            '**Follow-up reminders** remind you when follow-ups are due.',
            '**Daily digest email** is one email at 7 AM your time with the follow-ups, sequence steps and loads that need attention. Nothing is sent on a day with nothing due.',
            '**Community replies** tell you when someone replies to your posts or comments.',
          ] },
          { img: img('how-to-use-settings', '06-notifications.jpg', 1280, 493, 'The Notification preferences card with its five switches marked one by one') },
          { p: 'The **Push notifications** card below sends alerts to your phone or computer, even when DispatchDesk is closed.' },
          { ol: [
            '**Send push notifications** turns push on or off for all your devices.',
            'Under **What to send**, turn single kinds of alerts on or off. An alert you turn off here still shows in the bell menu.',
          ] },
          { img: img('how-to-use-settings', '07-push.jpg', 1280, 734, 'The Push notifications card with the main Send push notifications switch and the What to send list marked') },
          { p: 'Each phone or computer must also be turned on once under **This device**. See [How to set up notifications](/help/how-to-set-up-notifications).' },
        ],
      },
      {
        title: 'Add your work to your calendar',
        body: [
          { p: 'The **Calendar** tab gives you a private link that shows pickups, deliveries, follow-ups, invoice due dates and document expirations in Google Calendar, Apple Calendar or Outlook.' },
          { p: 'Click **Create calendar link** (marked) to make the link. It is shown only once, so add it to your calendar right away.' },
          { img: img('how-to-use-settings', '08-calendar.jpg', 1280, 272, 'The Calendar feed card on the Calendar tab with the Create calendar link button marked') },
          { p: 'See [How to connect your calendar](/help/how-to-connect-your-calendar).' },
        ],
      },
      {
        title: 'Set how calls are placed',
        body: [
          { p: 'The **Calling** tab decides what happens when you click a call button in the app.' },
          { ol: [
            'Choose the phone app or service you call with.',
            'Follow the setup steps shown for your choice. Some choices ask for more details below the steps.',
          ] },
          { img: img('how-to-use-settings', '09-calling.jpg', 1280, 672, 'The How calls are placed card on the Calling tab with the list of calling choices and the setup steps marked') },
          { ol: [
            'Under **Automation around each call**, choose what the app does for you, such as opening the log-call form when a call starts, or warning you before a call outside business hours in the carrier’s time zone.',
            'Click **Save calling settings**.',
          ] },
          { img: img('how-to-use-settings', '10-calling-automation.jpg', 1280, 465, 'The Automation around each call card with its four switches and the Save calling settings button marked') },
          { p: 'A call only starts when you click. See [How to set up calling](/help/how-to-set-up-calling).' },
        ],
      },
      {
        title: 'Write your email signature',
        body: [
          { p: 'Open the **Email & integrations** tab.' },
          { ol: [
            'Type your **Signature**. It is added to the emails you send from the app.',
            'Type your **Mailing address**. It is printed small at the bottom of every email. Add it before you send sequence emails.',
            'Click **Save signature**.',
            '**Manage mailboxes** opens the page where you connect the mailbox your emails are sent from.',
          ] },
          { img: img('how-to-use-settings', '11-email-signature.jpg', 1132, 956, 'The Email signature card with the Signature box, the Mailing address box, the Save signature button and Manage mailboxes marked') },
          { p: 'The **Connected services** card next to it only shows whether the AI dispatcher and the carrier data sources are available. There is nothing to set there. To connect a mailbox, see [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
        ],
      },
      {
        title: 'Use your own AI key (optional)',
        body: [
          { p: 'The **AI** tab lets you use a key from your own AI provider for the AI dispatcher and AI emails. AI calls made with your own key are billed by your provider and do not count against your plan.' },
          { ol: [
            'Choose your **Provider**.',
            'Paste your **API key**.',
            'Click **Test** to try the key, then **Save**.',
          ] },
          { img: img('how-to-use-settings', '12-ai.jpg', 1280, 505, 'The AI tab with the Provider list, the API key box and the Save and Test buttons marked') },
          { p: 'You do not need a key to use AI on a plan that includes it. See [How to add your own AI key](/help/how-to-add-your-own-ai-key).' },
        ],
      },
      {
        title: 'Export your data or delete your account',
        body: [
          { p: 'The last tab is **Data & account**.' },
          { ol: [
            '**Export your data** downloads a file with your records.',
            '**Delete account** removes your account for good.',
          ] },
          { img: img('how-to-use-settings', '13-data-and-account.jpg', 1280, 272, 'The Data and account tab with the Export your data card and the Delete account card marked') },
          { p: 'Read [How to export your data or delete your account](/help/how-to-export-or-delete-your-account) before you use either.' },
        ],
      },
    ],
    goodToKnow: [
      'Settings are personal. On a team, each member has their own profile, notifications, calling setup and signature.',
      'The email address you sign in with is shown on the Profile tab, but it cannot be changed there.',
      'A logo for invoices must be a PNG or JPEG file. SVG files are not supported.',
      'The daily digest is only sent while **Follow-up reminders** are on.',
      'Your plan, usage and payments are not in Settings. They are on the [Billing](/help/plans-and-billing) page.',
      'The browser extension has its own page in the left menu. See [How to install and connect the browser extension](/help/how-to-install-the-browser-extension).',
    ],
    related: ['how-to-secure-your-account', 'how-to-set-up-calling', 'how-to-set-up-notifications', 'how-to-connect-your-calendar', 'how-to-add-your-own-ai-key', 'how-to-add-your-logo-to-invoices'],
  },
  {
    slug: 'how-to-secure-your-account',
    group: 'account',
    title: 'How to change your password and manage sessions',
    description: 'Change your DispatchDesk password, check Google sign-in, see every device where you are signed in, and sign out the ones you do not use.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/settings?tab=security',
    appLabel: 'Open Security settings',
    intro: 'The Security tab in Settings is where you change your password and see where your account is signed in. Check it when you get a new computer, lose a phone, or think someone else knows your password.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Security tab',
        body: [
          { ol: [
            'Click your name at the top right and choose **Settings**. You can also open the **Account** group in the left menu and click **Settings**.',
            'Click the **Security** tab.',
          ] },
          { img: img('how-to-secure-your-account', '01-open-security.jpg', 1280, 301, 'The top of the Settings page with the account menu at the top right and the Security tab marked') },
        ],
      },
      {
        title: 'Change your password',
        body: [
          { p: 'Use the **Change password** card. The boxes hide what you type. Click the eye icon in a box to see it.' },
          { ol: [
            'Type your **Current password**.',
            'Type your **New password**.',
            'The three rules under the box turn green as your new password meets them: **At least 8 characters**, **A letter** and **A number**.',
            'Type the new password again under **Confirm new password**.',
            'Click **Update password**.',
          ] },
          { img: img('how-to-secure-your-account', '02-change-password.jpg', 1132, 800, 'The Change password card with the three password boxes, the password rules and the Update password button marked') },
          { p: 'The app confirms with **Password changed. Other sessions were signed out.** You stay signed in on the device you are using. Every other device must sign in again with the new password.' },
          { p: 'If the current password is wrong, the app says so next to that box and nothing changes.' },
        ],
      },
      {
        title: 'Check Google sign-in',
        body: [
          { p: 'The **Google sign-in** card shows whether a Google account is linked to your account (marked). With a linked Google account you can log in with **Continue with Google** and skip the password.' },
          { img: img('how-to-secure-your-account', '03-google-sign-in.jpg', 1132, 800, 'The Google sign-in card on the Security tab showing that no Google account is linked') },
          { ul: [
            'To link one, log out and use **Continue with Google** on the login page with the same email address as your account.',
            'When a Google account is linked and you also have a password, the card has an **Unlink** button. After you unlink, you log in with your email and password only.',
            'If you signed up with Google and have no password yet, the card has a **Set a password** button. It emails you a link to set one. You need a password before you can unlink Google.',
          ] },
        ],
      },
      {
        title: 'Review where you are signed in',
        body: [
          { p: 'The **Active sessions** card lists every browser where your account is signed in right now. Each row shows the browser, the system, the IP address, when it signed in and when it was last active.' },
          { ol: [
            '**This device** marks the browser you are using now.',
            'Every other row is another browser or device.',
            'Click the X on a row to sign that one session out.',
            'Click **Sign out other sessions** to sign out everything except this device.',
          ] },
          { img: img('how-to-secure-your-account', '04-active-sessions.jpg', 1132, 618, 'The Active sessions card with the This device badge, another session, its sign out button and Sign out other sessions marked') },
          { p: 'If you see a session you do not know, sign it out and change your password right after.' },
        ],
      },
    ],
    goodToKnow: [
      'Changing your password signs out every other session by itself. You do not need to do both.',
      'If you forgot your password, log out and click **Forgot password?** on the login page. You get an email with a link to set a new one.',
      'An account created with Google has no password at first. The Security tab then shows a short note instead of the change form.',
      'Signing a session out does not delete anything. That device only has to log in again.',
      'Tokens for the browser extension are not listed here. You manage them on the **Browser extension** page. See [How to install and connect the browser extension](/help/how-to-install-the-browser-extension).',
    ],
    related: ['how-to-use-settings', 'how-to-export-or-delete-your-account', 'how-to-install-the-browser-extension'],
  },
  {
    slug: 'how-to-export-or-delete-your-account',
    group: 'account',
    title: 'How to export your data or delete your account',
    description: 'Download a copy of your DispatchDesk data as a file, and learn what deleting your account removes and what you must do before you delete it.',
    published: '2026-12-23',
    updated: '2026-12-23',
    appPath: '/app/settings?tab=data',
    appLabel: 'Open Data & account',
    intro: 'Your data is yours. You can download a copy at any time, and you can delete your account yourself. Deleting cannot be undone, so download a copy first.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the last Settings tab',
        body: [
          { p: 'Open **Settings** (in the **Account** group of the left menu) and click the **Data & account** tab (marked). It is the last tab in the row.' },
          { img: img('how-to-export-or-delete-your-account', '01-open-data-and-account.jpg', 1280, 301, 'The top of the Settings page with the Data and account tab marked at the end of the tab row') },
        ],
      },
      {
        title: 'Download a copy of your data',
        body: [
          { ol: [
            'The text on the **Export your data** card says what the file holds.',
            'Click **Download export**. Your browser saves one file named dispatchdesk-export with the date, ending in .json.',
          ] },
          { img: img('how-to-export-or-delete-your-account', '02-export.jpg', 1132, 476, 'The Export your data card with its description and the Download export button marked') },
          { p: 'The file holds your profile and the records you own: carriers with their contacts and notes, brokers, loads, invoices, templates, sequences, email history, calls, follow-ups, activity, tags, prospect lists, automations and more.' },
          { ul: [
            'It is a JSON file, a format made for programs. You can open it in a text editor, but it is not a spreadsheet.',
            'The files you uploaded are not inside it. The export lists each document by name. Download the documents themselves from the app.',
            'Passwords and mailbox credentials are never included.',
          ] },
        ],
      },
      {
        title: 'Know what deleting removes',
        body: [
          { ol: [
            'Read the text on the **Delete account** card. Deleting removes your account, your pipeline, your documents and your uploads for good.',
            '**Delete my account** opens a window that asks you to confirm. Nothing is deleted when you click it.',
          ] },
          { img: img('how-to-export-or-delete-your-account', '03-delete-account.jpg', 1132, 476, 'The Delete account card with its warning text and the red Delete my account button marked') },
          { p: 'Two things stop a deletion until you fix them:' },
          { ul: [
            'You own a team that has other members. Transfer ownership or remove the members first, on the **Team** page.',
            'You have a subscription that renews online. Cancel it in **Billing** first.',
          ] },
        ],
      },
      {
        title: 'Confirm the deletion',
        body: [
          { p: 'The window **Delete account permanently** asks for two things, so an account is never deleted by accident.' },
          { ol: [
            'Check the email address. It is the account that will be removed.',
            'Type your **Password**.',
            'Type DELETE in capital letters in the second box.',
            '**Delete account** works only when both boxes are filled. Click it to delete the account. You are signed out and go back to the home page.',
            'Click **Cancel** to close the window and keep your account.',
          ] },
          { img: img('how-to-export-or-delete-your-account', '04-confirm-delete.jpg', 968, 694, 'The Delete account permanently window with the email address, the Password box, the DELETE box and the two buttons marked') },
        ],
      },
    ],
    goodToKnow: [
      'Deleting cannot be undone. We cannot bring a deleted account back.',
      'You can still export after your free trial has ended. A read-only account keeps its data and its export.',
      'Only one export of an account runs at a time. If you click again while one is running, the app asks you to try again when it finishes.',
      'If you own a team and you are its only member, the team is deleted with your account.',
      'To get one list as a spreadsheet instead, use the CSV export on that page. See [How to export carriers to CSV](/help/how-to-export-carriers-to-csv).',
      'If you only want to stop paying, you do not need to delete anything. See [How to manage your plan and billing](/help/plans-and-billing).',
    ],
    related: ['how-to-use-settings', 'how-to-secure-your-account', 'plans-and-billing'],
  },
  {
    slug: 'how-to-install-the-browser-extension',
    group: 'account',
    feature: 'chrome-extension',
    title: 'How to install and connect the browser extension',
    description: 'Download the DispatchDesk browser extension and install it in Chrome or Edge. It connects to your account by itself, with no token to copy or paste.',
    published: '2026-12-23',
    updated: '2026-12-29',
    appPath: '/app/extension',
    appLabel: 'Open the Browser extension page',
    intro: 'The browser extension, called DispatchDesk Companion, lets you call carriers and add them to your carrier list from any website. You download it and install it in Chrome or Edge. Then it connects to your account by itself, because you are signed in to DispatchDesk in the same browser.',
    lead: LEAD,
    steps: [
      {
        title: 'Open the Browser extension page',
        body: [
          { ol: [
            'In the left menu, click **Account** to open that group, then click **Browser extension**.',
            'The card **Set up in three steps** walks you through the setup.',
          ] },
          { img: img('how-to-install-the-browser-extension', '01-open-the-page.jpg', 1280, 1053, 'The Browser extension page with its link in the left menu and the Set up in three steps card marked') },
        ],
      },
      {
        title: 'Download the extension',
        body: [
          { p: 'Under **Download the extension**, click the **Download** button (marked). The button also shows the version number. Your browser saves a zip file.' },
          { img: img('how-to-install-the-browser-extension', '02-download.jpg', 1226, 304, 'Step 1 on the Browser extension page with the green Download button marked') },
          { p: 'The file is already set up for your DispatchDesk address, so you do not have to type it later.' },
        ],
      },
      {
        title: 'Install it in Chrome or Edge',
        body: [
          { p: 'The extension is not in a browser store. You load it from the folder you downloaded. The page lists the steps (marked):' },
          { ol: [
            'Unzip the file you downloaded. Keep the folder in a place where it can stay, because the browser loads the extension from it.',
            'Open a new tab and go to chrome://extensions in Chrome, or edge://extensions in Edge.',
            'Turn on **Developer mode**, click **Load unpacked** and choose the unzipped folder.',
            'Pin **DispatchDesk Companion** to the toolbar, so its button is always in view.',
          ] },
          { img: img('how-to-install-the-browser-extension', '03-install.jpg', 1226, 352, 'Step 2 on the Browser extension page with the four install steps for Chrome or Edge marked') },
        ],
      },
      {
        title: 'It connects by itself',
        body: [
          { p: 'There is nothing to copy or paste. Right after the install, the extension asks DispatchDesk for its own access with the account you are signed in to in this browser.' },
          { ol: [
            'Click the **DispatchDesk Companion** button in the toolbar.',
            'Your name shows at the top of the small window. The extension is connected.',
          ] },
          { p: 'If you were signed out when you installed it, the extension opens the DispatchDesk sign-in page. Sign in, and it connects as soon as the app opens. If the small window says **Signed out**, click **Sign in to DispatchDesk**.' },
          { note: 'Each browser gets its own access. It lasts 90 days and the extension renews it by itself while you stay signed in to DispatchDesk in that browser.' },
        ],
      },
      {
        title: 'Connect with a token instead',
        body: [
          { p: 'You only need this for a browser where you do not sign in to DispatchDesk. A token is a long key that lets the extension work in your account without your password.' },
          { p: 'On the **Browser extension** page, under **It connects by itself**, click **Connect with a token instead**. Then:' },
          { ol: [
            'Give the token a name under **Token name**, for example the computer it is for.',
            'Under **Expires**, choose how long it works: 30 days, 90 days, 1 year, or never.',
            'Click **Create token**.',
          ] },
          { img: img('how-to-install-the-browser-extension', '04-create-token.jpg', 1226, 736, 'Step 3 on the Browser extension page with Connect with a token instead open and the Token name box, the Expires list and the Create token button marked') },
          { ol: [
            'The new token shows once. It starts with ddk_.',
            'Click **Copy** right away. When you leave the page, the token cannot be shown again.',
          ] },
          { img: img('how-to-install-the-browser-extension', '05-copy-token.jpg', 1226, 884, 'The new token shown once on the Browser extension page with the token box and the Copy button marked') },
          { p: 'Then open the settings page of the extension: click its toolbar button and choose **Settings**. Paste the token under **Personal access token (optional)** and click **Connect**. When it works, the page says **Connected as** with your name and email address. The same page has **Disconnect**, the **Workspace** split and the Google Voice account to use.' },
        ],
      },
      {
        title: 'Manage your tokens',
        body: [
          { p: 'The **Your tokens** table at the bottom of the page lists every token of your account. A browser that connected by itself shows as **Browser extension** with a short code. The table shows the name and the first characters of each token, never the whole token.' },
          { ol: [
            '**Status** is **Active**, **Expired** or **Revoked**.',
            '**Last used** shows when the extension last used the token, and **Expires** shows its last day.',
            'Click **Revoke** to turn a token off, for example when you stop using a computer.',
          ] },
          { img: img('how-to-install-the-browser-extension', '06-your-tokens.jpg', 1280, 311, 'The Your tokens table with the Status column, the Last used and Expires columns and a Revoke button marked') },
          { p: 'The app asks you to confirm. Click **Revoke** (marked). The token stops working at once, and any browser that uses it is disconnected.' },
          { img: img('how-to-install-the-browser-extension', '07-revoke.jpg', 968, 448, 'The Revoke token window that asks to confirm, with the red Revoke button marked') },
          { p: 'The token stays in the list with the status **Revoked** (marked).' },
          { img: img('how-to-install-the-browser-extension', '08-revoked.jpg', 1280, 311, 'The Your tokens table after revoking, with the Revoked status of the old token marked') },
        ],
      },
    ],
    goodToKnow: [
      'The extension needs Chrome or Edge, version 116 or newer.',
      'Each browser that connects gets its own token, so you can revoke one without touching the others.',
      'A token cannot change your password, your sessions, your settings, your team or your tokens, and it cannot start or cancel a plan.',
      'The token is stored only in the browser it connected. **Disconnect** on the settings page of the extension removes it from that browser. Revoke it in the app as well.',
      'To stop a browser from connecting again, revoke its token and sign out of DispatchDesk in that browser.',
      'A token you pasted by hand does not renew. When it expires, the extension connects by itself if you are signed in, or you paste a new one.',
      'The extension reads a web page only when you click its toolbar button, and it talks only to DispatchDesk.',
    ],
    related: ['how-to-call-from-any-website-with-the-extension', 'how-to-set-up-calling', 'how-to-secure-your-account'],
  },
  {
    slug: 'how-to-call-from-any-website-with-the-extension',
    group: 'account',
    feature: 'chrome-extension',
    title: 'How to call and add carriers from any website',
    description: 'Use the DispatchDesk browser extension to call a number, look up or add a carrier from any web page, and log each call in the call panel.',
    published: '2026-12-23',
    updated: '2026-12-27',
    appPath: '/app/extension',
    appLabel: 'Open the Browser extension page',
    intro: 'With the browser extension connected, you can work from FMCSA SAFER, a load board or any other website. The extension finds the phone, USDOT and MC numbers on the page, starts calls through your own calling setup, and logs them in your account.',
    lead: 'The extension runs in your own browser, so its windows are described in words here. The pictures show the DispatchDesk pages it works with. The orange numbers in each screenshot match the numbered steps above it.',
    steps: [
      {
        title: 'Before you start',
        body: [
          { p: 'Install and connect the extension first. See [How to install and connect the browser extension](/help/how-to-install-the-browser-extension).' },
          { p: 'Calls from the extension use the calling setup of your account. Check it in **Settings**, on the **Calling** tab.' },
          { ol: [
            'This is the phone app or service your calls go through.',
            'Finish the setup steps shown for it.',
          ] },
          { img: img('how-to-call-from-any-website-with-the-extension', '01-calling-provider.jpg', 1280, 672, 'The How calls are placed card in Settings with the chosen calling service and its setup steps marked') },
          { p: 'See [How to set up calling](/help/how-to-set-up-calling).' },
        ],
      },
      {
        title: 'List the numbers on a page',
        body: [
          { p: 'Open a web page that shows a carrier, then click the **DispatchDesk Companion** button in the browser toolbar. A small window opens. Its top line shows your name when the extension is connected.' },
          { ul: [
            'Under **On this page**, the extension lists every phone number, USDOT number and MC number it found, with a count of each.',
            'Click **Scan again** if the page changed after you opened the window.',
            'The page is read only when you click the toolbar button. Some pages, such as browser settings pages, cannot be read.',
            'If the number you need is not listed, type it in the box **Call a number or look up USDOT / MC** and click **Go**.',
          ] },
        ],
      },
      {
        title: 'Check the time zones',
        body: [
          { p: 'The same small window has a **Time zones** list. It shows the time now in six zones: Eastern, Central, Mountain, Pacific, Alaska and Hawaii.' },
          { ul: [
            'Click **Show map** to open a map of the states, colored by time zone. Click **Hide map** to close it. The window remembers your choice.',
            'A dim zone or state is outside calling hours. Calling hours are 8 AM to 7 PM in local time, Monday to Friday.',
            'Click a state to see its name, its zone, its local time and where it stands in the calling day.',
          ] },
        ],
      },
      {
        title: 'Call a number',
        body: [
          { p: 'Next to a phone number, click **Call**. The call starts through your calling setup, and the call panel opens at the side of the browser so you can log the result.' },
          { ul: [
            'Click **Find** instead to open the carrier with that phone number in DispatchDesk. If there is none, the window says so.',
            'A carrier marked do-not-call is never called. The extension shows a message instead.',
            'If you turned on the warning for calls outside business hours, a call outside those hours in the carrier’s local time does not start right away. The extension shows the warning with a **Call anyway** button, and the call starts only when you click it. After a right-click call, the carrier opens in the call panel: click **Call** there, then **Call anyway**.',
            'You can also select a phone number on any page, right-click it and choose the menu item that starts with **Call** and ends with **with DispatchDesk**.',
          ] },
          { note: 'A call never starts by itself. Every call starts from your click.' },
        ],
      },
      {
        title: 'Find or add a carrier',
        body: [
          { p: 'Next to a USDOT or MC number, the window has two buttons.' },
          { ul: [
            '**Find** opens the carrier in DispatchDesk if it is already in your carrier list.',
            '**Add to CRM** looks the carrier up in the FMCSA census and saves it to your carrier list. The button then says **Added**. If you already have the carrier, the window tells you.',
            'A carrier whose operating authority is not active, or cannot be checked, is not added from the extension. The window says the carrier was not added.',
            'On any page you can also select text such as USDOT 1234567 or MC-123456, right-click it and choose the menu item that starts with **Look up carrier**. It opens the carrier in DispatchDesk. If the carrier is not in your list yet, a browser notification tells you, and you can add it from the extension window.',
          ] },
          { p: 'A carrier you add shows in your **Carrier list** like any other carrier (marked).' },
          { img: img('how-to-call-from-any-website-with-the-extension', '04-carrier-list.jpg', 1280, 787, 'The Carrier list page in DispatchDesk with the first carrier row marked, where added carriers appear') },
        ],
      },
      {
        title: 'Work your call queue in the call panel',
        body: [
          { p: 'Click **Call panel** in the extension window to open the panel at the side of the browser. It stays open while you move between pages.' },
          { p: 'The panel works through the same list as **Today’s calls** on the **Prospecting** page, hot leads included. Carriers without a phone number and carriers marked do-not-call are left out.' },
          { ol: [
            '**Today’s calls** on the Prospecting page is the queue the panel reads.',
            'The panel shows one carrier at a time, starting at the top of this list.',
          ] },
          { img: img('how-to-call-from-any-website-with-the-extension', '02-call-queue.jpg', 1280, 944, 'The Prospecting page with the Today’s calls tab and the first carrier in the call queue marked') },
          { p: 'For each carrier the panel shows the name, MC and USDOT numbers, the place, the local time there, and why the carrier is in your queue. Then:' },
          { ul: [
            'Click **Call** (or press C) to start the call.',
            'Read your call script under **Script**. Click **Show all** to see all of it.',
            'Under **Outcome**, click what happened. There are ten outcomes, on the keys 1 to 9 and 0.',
            'Type what was said under **Notes**.',
            'Under **Follow-up**, choose **Automatic**, **Tomorrow 9 AM**, **Next week**, **Pick** for your own date and time, or **None**.',
            'Click **Save and next** (or press Ctrl and Enter) to log the call and move to the next carrier. **Skip** (or S) moves on without logging.',
            'Under **Send email**, choose one of your templates and click **Send** to email the carrier during the call.',
            '**Refresh queue** loads the list again.',
          ] },
          { p: 'When nothing is due, the panel says so and offers **Open power dialer**.' },
        ],
      },
      {
        title: 'Keep a script ready',
        body: [
          { p: 'The script in the call panel comes from your **Call scripts** page, with the carrier details filled in. If you have no scripts yet, the panel shows none.' },
          { ol: [
            'Click **Add starter scripts** to begin with ready-made scripts.',
            'Or click **New script** to write your own.',
          ] },
          { img: img('how-to-call-from-any-website-with-the-extension', '03-call-scripts.jpg', 1280, 519, 'The Call scripts page in DispatchDesk with the Add starter scripts and New script buttons marked') },
          { p: 'See [How to use call scripts](/help/how-to-use-call-scripts).' },
        ],
      },
      {
        title: 'Open the workspace',
        body: [
          { p: 'Click **Open workspace** in the extension window, or press Alt, Shift and D. The extension opens the power dialer in its own window.' },
          { ul: [
            'If you call with Google Voice or Microsoft Teams, it places that window next to the power dialer, so both fit on one screen.',
            'If you call with 8x8 Work, RingCentral, Dialpad or Zoom Phone and use its web app, open the web app in a browser tab first. The extension then moves that tab next to the power dialer. It does not open the web app for you.',
            'If you use the desktop app of one of those services, no second window opens, because the desktop app takes the call.',
            'Choose a half and half split or a wider DispatchDesk window on the settings page of the extension, under **Workspace**.',
            'For Google Voice, the same page lets you pick which of your signed-in Google accounts owns your Voice number.',
          ] },
        ],
      },
    ],
    goodToKnow: [
      'Calls you log in the call panel are saved on the carrier, the same way as calls you log in the app.',
      'The extension uses the theme and the accent color you chose in **Settings** on the **Appearance** tab. After you change them in the app, the call panel follows within about a minute.',
      'If you call a number that is not in your carrier list, the panel cannot log it. Add the carrier first, then log the call.',
      'The extension connects with the DispatchDesk account you are signed in to in the same browser. If it says **Signed out**, click **Sign in to DispatchDesk** and sign in. It connects again by itself.',
      'Adding a carrier from the extension counts toward your plan like saving a lead in the app.',
      'After your free trial ends without a plan, the extension can still look things up, but it cannot add carriers, start calls or log them.',
    ],
    related: ['how-to-install-the-browser-extension', 'how-to-set-up-calling', 'how-to-use-prospecting', 'how-to-use-the-power-dialer', 'how-to-log-call-outcomes', 'how-to-use-call-scripts'],
  },
];
