/** Help Center articles (salesB). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });

const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

const OPPORTUNITIES = {
  slug: 'how-to-use-opportunities',
  group: 'sales',
  title: 'How to use Opportunities',
  description: 'Track the carriers you are in talks with in DispatchDesk: value, stage, next follow-up, then send the agreement and convert them to customers.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-onboarding',
  appPath: '/app/opportunities',
  appLabel: 'Open Opportunities',
  intro: 'Opportunities is the list of carriers who said “maybe” or “yes, tell me more”. Each one has an estimated monthly value, a stage, a chance of closing and a next follow-up, so you always know who to call next and how much business is in play.',
  lead: LEAD,
  steps: [
    {
      title: 'Open Opportunities',
      body: [
        { p: 'In the left menu, click **Sales** to open that group, then click **Opportunities**.' },
        { ol: [
          '**New opportunity** adds a carrier by hand.',
          'The four cards add up your deals. **Active opportunities** counts the Open, Negotiating and Trial ones. **Pipeline value / mo** is their estimated monthly value added together. **Weighted value / mo** multiplies each value by its probability. **Win rate** is won deals out of won plus lost.',
          'The tabs filter by stage: **Active**, **Open**, **Negotiating**, **Trial**, **Won**, **Lost** and **All**.',
          'Search by carrier name, MC or DOT number (press Enter), and sort by **Recently updated**, **Highest value**, **Next follow-up**, **Highest probability** or **Newest**.',
          'Click a row to open that opportunity.',
        ] },
        { img: img('how-to-use-opportunities', '01-opportunities-page.jpg', 1280, 1192, 'The Opportunities page with the New opportunity button, the four summary cards, the stage tabs, the search and sort fields and one row marked') },
        { p: 'The **Next follow-up** column shows the earliest follow-up still waiting for that carrier. It turns red when it is overdue. The list shows 25 opportunities per page.' },
        { note: 'If you are on a team, a third box lets you switch between **Mine** and **Team**.' },
      ],
    },
    {
      title: 'Add an opportunity',
      body: [
        { p: 'Many opportunities create themselves. A carrier becomes an opportunity when you log a call as **Interested**, or when you move it to the Opportunities or Trial stage in the Pipeline. To add one by hand, click **New opportunity**.' },
        { ol: [
          'Search for the carrier by name, MC or DOT number and pick it. Saving moves the carrier to the Opportunities stage of your pipeline.',
          '**Estimated monthly value ($)** is the dispatch revenue you expect from this carrier each month. **Dispatch fee (%)** is the fee you are discussing.',
          '**Probability (%)** is your own guess of how likely the deal is. It starts at 25.',
          '**Next follow-up** adds a call follow-up with a reminder. It shows on the Follow-ups page and in your call queue.',
          'Add any **Notes**, then click **Create opportunity**.',
        ] },
        { img: img('how-to-use-opportunities', '02-new-opportunity.jpg', 1216, 1188, 'The New opportunity window with the carrier, value, fee, probability, next follow-up and the Create opportunity button marked') },
        { note: 'A carrier can have one opportunity. If it already has an open one, the app tells you so and nothing is added.' },
      ],
    },
    {
      title: 'Work an opportunity',
      body: [
        { p: 'Click a row to open it. Everything about the deal is in one window.' },
        { ol: [
          'The top line shows the stage, the MC and DOT numbers, the phone and the email. **Carrier profile** opens the carrier’s full page.',
          '**Send agreement to sign** makes a private link where the carrier signs your dispatch agreement and uploads documents. See [How to send a dispatch agreement to sign](/help/how-to-send-a-dispatch-agreement).',
          '**Request onboarding documents** opens an email that asks for the paperwork.',
          '**Stage**: Open, Negotiating, Trial, Won or Lost.',
          'Change the value, fee, probability, next follow-up and notes as the talks move on.',
          '**Contact history** lists the latest calls, emails and other activity with this carrier, newest first. Follow-ups that are still waiting are listed under it.',
        ] },
        { img: img('how-to-use-opportunities', '03-opportunity-detail.jpg', 1280, 2067, 'An opportunity window with the Carrier profile link, the Send agreement to sign and Request onboarding documents buttons, the Stage field, the value fields and the Contact history marked') },
        { p: 'When the carrier is in another time zone, the **Next follow-up** field shows two small buttons, **Carrier time** and **My time**. Use them to choose whose clock the time you type is in. Clearing the date cancels that follow-up.' },
        { p: 'The buttons at the bottom:' },
        { ol: [
          '**Remove** deletes the opportunity. A carrier in the Opportunities or Trial stage goes back to Prospecting. In any other stage it stays where it is. Call and email history is kept.',
          '**Mark lost** closes the deal with a reason.',
          '**Save** stores your changes, including a new stage.',
          '**Convert to customer** signs the carrier. See the last step.',
        ] },
        { img: img('how-to-use-opportunities', '04-opportunity-buttons.jpg', 1280, 171, 'The bottom of an opportunity window with the Remove, Mark lost, Save and Convert to customer buttons marked') },
        { p: 'What a new stage does when you click **Save**:' },
        { ul: [
          '**Open** or **Negotiating:** the carrier is in the Opportunities stage of your pipeline.',
          '**Trial:** the carrier moves to the Trial stage.',
          '**Won:** the carrier moves to Customers and its truck is added to the Fleet map. The follow-up from this opportunity is canceled.',
          '**Lost:** the deal is closed and its probability becomes 0. The follow-up from this opportunity is canceled.',
        ] },
      ],
    },
    {
      title: 'Ask for the paperwork by email',
      body: [
        { p: 'Click **Request onboarding documents** in the opportunity. An email opens, already written for this carrier.' },
        { ol: [
          'The message asks for the signed dispatch agreement, W-9, certificate of insurance, MC authority letter, and the factoring details if the carrier factors. If the opportunity has a dispatch fee, the message mentions it. Change the words as you like.',
          'Click **Send now** to send it from your own connected mailbox. You can also schedule it or save it as a draft.',
        ] },
        { img: img('how-to-use-opportunities', '06-request-documents.jpg', 1280, 1152, 'The Compose email window with the ready-made document request message and the Send now button marked') },
        { note: 'Nothing is sent until you click a send button. You need a connected mailbox to send. Without one you can still save the email as a draft.' },
      ],
    },
    {
      title: 'Mark a deal lost',
      body: [
        { p: 'Click **Mark lost** in the opportunity.' },
        { ol: [
          'Pick a **Reason** from the list, such as “Signed with another dispatcher”, “Rate or fee too high”, “Not ready for dispatch” or “Stopped responding”. You can also type your own.',
          'Tick **Also archive this carrier** to move the carrier to Archived at the same time. Leave it empty to keep the carrier where it is.',
          'Click **Mark lost**.',
        ] },
        { img: img('how-to-use-opportunities', '05-mark-lost.jpg', 1056, 646, 'The Mark opportunity lost window with the Reason field, the Also archive this carrier box and the Mark lost button marked') },
        { p: 'The reason is shown at the top of the opportunity, and the deal moves to the **Lost** tab. To reopen it later, open it, set **Stage** back to Open and click **Save**.' },
      ],
    },
    {
      title: 'Convert the carrier to a customer',
      body: [
        { p: 'When the carrier says yes, open the opportunity and click **Convert to customer**.' },
        { ul: [
          'The carrier moves to the Customers stage and the opportunity is marked Won.',
          'The **Dispatch fee (%)** in the opportunity becomes the customer’s dispatch fee.',
          'The carrier’s truck is added to the Fleet map.',
          'The customer’s page opens, so you can set rates, rules and paperwork. See [How to use Customers](/help/how-to-use-customers).',
        ] },
        { p: 'You do not have to click it yourself when you use an agreement link. When the carrier signs the agreement online, the same things happen on their own.' },
      ],
    },
  ],
  goodToKnow: [
    'Each carrier has one opportunity. Its history stays with the carrier after the deal is won or lost.',
    'The four cards always count all your opportunities, whatever tab or search you are using.',
    'The follow-up made by **Next follow-up** is a call follow-up named “Opportunity follow-up”. Moving the date moves that follow-up. Winning, losing or removing the deal cancels it.',
    'A deal that is Won can no longer be converted, and the two onboarding buttons are hidden once a deal is Won or Lost.',
    'Archiving a carrier stops any sequence it is still in.',
    'On a team, Opportunities is part of the **Leads & sales** tools. If you do not see it in the menu, ask your team manager to turn it on for you.',
  ],
  related: ['how-to-send-a-dispatch-agreement', 'how-to-use-customers', 'how-to-use-the-pipeline', 'how-to-use-follow-ups', 'how-to-log-call-outcomes'],
};

const AGREEMENT = {
  slug: 'how-to-send-a-dispatch-agreement',
  group: 'sales',
  title: 'How to send a dispatch agreement to sign',
  description: 'Send a carrier a private link to read and e-sign your dispatch agreement and upload their W-9, insurance and authority. See what the carrier sees.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-onboarding',
  appPath: '/app/opportunities',
  appLabel: 'Open Opportunities',
  intro: 'When a carrier is ready to sign, you do not need to email a PDF back and forth. DispatchDesk makes a private link. The carrier opens it on a phone, reads your agreement, signs it and uploads the documents you asked for. When they sign, the carrier becomes a customer on its own.',
  lead: LEAD,
  steps: [
    {
      title: 'Start from the carrier',
      body: [
        { p: 'You can send an agreement from three places. They all open the same window.' },
        { ul: [
          'An opportunity: open it and click **Send agreement to sign**.',
          'A customer’s page: open the **Documents** tab and click **Send agreement**.',
          'A carrier’s own page: the **Dispatch agreement** section has the same **Send agreement** button.',
        ] },
        { ol: ['In an opportunity, click **Send agreement to sign**.'] },
        { img: img('how-to-send-a-dispatch-agreement', '01-send-agreement-button.jpg', 1280, 252, 'An opportunity window with the Send agreement to sign button marked') },
      ],
    },
    {
      title: 'Check the agreement text',
      body: [
        { ol: [
          'The yellow line is a reminder: the built-in text is a template, not legal advice. Have your own agreement reviewed by an attorney.',
          '**Agreement title** is the heading the carrier sees.',
          '**Agreement** holds the full text. It starts with a built-in template. Change it to your own words. Your version is saved as your template for the next carrier.',
          'The **Insert** buttons add merge fields at the cursor. They are filled in for this carrier when you create the link: {{carrier_company}}, {{carrier_mc}}, {{carrier_dot}}, {{fee_percent}}, {{dispatcher_name}}, {{dispatcher_company}} and {{date}}.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '02-agreement-text.jpg', 1280, 948, 'The Send agreement window with the legal reminder, the Agreement title, the agreement text and the Insert merge field buttons marked') },
        { p: 'If you changed the text and want the original back, click **Use the built-in template**. That link shows only when your text is different from the built-in one.' },
      ],
    },
    {
      title: 'Choose the fee, the documents and how long the link works',
      body: [
        { p: 'Scroll down in the same window.' },
        { ol: [
          '**Dispatch fee (%)** is your fee, as a share of the gross line haul. It fills {{fee_percent}} in the text. It is already filled in when the opportunity or the customer has a fee.',
          '**Link works for**: 3, 7, 14 or 30 days. It starts at 14 days.',
          '**Documents to ask for**: W-9, Certificate of insurance and MC authority letter are ticked. You can also ask for a Voided check and a Notice of assignment (factoring).',
          '**Ask for permission to call and text** adds a separate, optional box under the signature where the carrier can agree to automated calls and texts. The carrier can sign without ticking it.',
          '**Email it from my mailbox** sends the link from your own connected mailbox to the address in **To**. Leave it off if you want to text or copy the link yourself.',
          'Click **Create link**.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '03-agreement-options.jpg', 1280, 894, 'The lower part of the Send agreement window with the Dispatch fee, Link works for, Documents to ask for, the call and text permission box, the Email it from my mailbox box and the Create link button marked') },
        { note: '**Email it from my mailbox** can be ticked only when a mailbox is connected under **Email**. Without one you can still copy or text the link.' },
      ],
    },
    {
      title: 'Send the link',
      body: [
        { p: 'The window changes to **Agreement link ready**. The link is shown only now. If it gets lost, make a new one.' },
        { ol: [
          '**Copy** copies the link.',
          '**Text message** opens your messaging app with a short message and the link already written. You send it yourself. DispatchDesk never sends texts.',
          '**Copy message** copies that same message, so you can paste it anywhere.',
          '**Open the page** shows you what the carrier will see.',
          'Click **Done** when you have sent it. **New link** starts again.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '04-link-ready.jpg', 1280, 592, 'The Agreement link ready window with the link and Copy button, the Text message, Copy message and Open the page buttons and the Done button marked') },
        { p: 'If you ticked **Email it from my mailbox**, a green line here confirms the email was sent or queued. If it could not be sent, an amber line says why, and you can still copy or text the link.' },
      ],
    },
    {
      title: 'What the carrier sees',
      body: [
        { p: 'The carrier needs no account. The link opens a page with your name and the agreement.' },
        { ol: [
          'The steps at the top: **Sign**, **Documents**, **Done**.',
          'The full agreement, with the fee shown as a badge.',
          'Before signing, the carrier ticks **I agree to use electronic records and signatures for this agreement.**',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '05-carrier-agreement.jpg', 1216, 2312, 'The carrier’s signing page with the Sign, Documents and Done steps, the agreement text and the Sign electronically box marked') },
        { p: 'Then the carrier fills in the signature part:' },
        { ol: [
          '**Full name**, **Title** and **Email**.',
          'The signature: **Type** the name, or **Draw** it with a finger, a pen or the mouse.',
          'The box that says they have read the agreement and agree to its terms.',
          '**Calls and texts** is optional. It shows only if you asked for it. The carrier enters a phone number and ticks the box to agree, or leaves it empty.',
          '**Sign agreement**.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '06-carrier-sign.jpg', 1152, 2024, 'The carrier’s signing page with the name, title and email fields, the Type and Draw signature choice, the agreement box, the optional Calls and texts box and the Sign agreement button marked') },
        { p: 'After signing, the carrier uploads the documents you asked for:' },
        { ol: [
          'A green line confirms the agreement is signed.',
          'One **Upload** button per document. Files can be PDF, JPG or PNG, up to 15 MB each. A clear phone photo is fine.',
          'The carrier can finish now and come back to the same link later for the rest.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '07-carrier-documents.jpg', 1216, 1428, 'The carrier’s document upload step with the signed confirmation, the Upload buttons for each document and the Finish button marked') },
        { note: 'The carrier can keep uploading on that link for 7 days after signing. One link takes up to 12 files.' },
      ],
    },
    {
      title: 'Follow the link and see the signed record',
      body: [
        { p: 'Open the opportunity again. An **Agreement links** list now shows every link you made for this carrier.' },
        { ol: [
          'Each link has a status: **Sent**, **Opened**, **Signed**, **Turned off** or **Expired**. The line under it shows when it was opened, until when it works, the fee and how many documents are in.',
          '**Turn off** stops a link that is not signed yet. The carrier can no longer open or sign it.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '08-link-status.jpg', 1280, 553, 'The Agreement links list in an opportunity with an Opened link and its Turn off button marked') },
        { p: 'When the carrier signs, you get a notification, and this happens on its own:' },
        { ul: [
          'The carrier moves to the Customers stage with the fee from the agreement. Its opportunity is marked Won.',
          'The carrier’s truck is added to the Fleet map.',
          'Each uploaded document is filed under the carrier’s documents with a **From carrier** badge. You get a notification for each one.',
          'If the carrier agreed to calls and texts, that consent is saved on the carrier.',
        ] },
        { p: 'The signed agreement is on the customer’s **Documents** tab:' },
        { ol: [
          'The link shows **Signed**, with who signed and when.',
          '**View record** opens a printable record in a new tab: the agreement text, the signature, the signer’s details and a list of everything that happened on the link. Print it or save it as a PDF.',
          '**Send agreement** makes a new link, for example when your terms change.',
        ] },
        { img: img('how-to-send-a-dispatch-agreement', '09-signed-record.jpg', 1280, 259, 'The Dispatch agreement section of a customer’s Documents tab with the Signed status, the View record button and the Send agreement button marked') },
      ],
    },
  ],
  goodToKnow: [
    'The link is shown once, right after you create it. DispatchDesk does not keep a copy you can look up later. If it is lost, turn the old link off and create a new one.',
    'A carrier can have up to 5 open links at a time. Turn one off to make room.',
    'A signed link cannot be turned off.',
    'An agreement signed online counts as the dispatch agreement in the customer’s **Paperwork checklist**. It shows there as **Signed online**.',
    'If your text uses {{fee_percent}}, you must enter a dispatch fee, unless the opportunity or customer already has one.',
    'The agreement email counts toward your plan’s daily email limit, like any other email you send. See **Billing** in the app.',
    'The built-in agreement is a starting point only. It is not legal advice.',
  ],
  related: ['how-to-use-opportunities', 'how-to-use-customers', 'how-to-manage-carrier-documents', 'how-to-record-call-and-text-consent', 'how-to-connect-your-mailbox'],
};

const RULES = {
  slug: 'how-to-set-carrier-rates-and-rules',
  group: 'sales',
  title: 'How to set a carrier’s rates, terms and rules',
  description: 'Save each customer’s dispatch fee, minimum rate per mile, deadhead, weight, home time and states to avoid, so every load is checked against them.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-onboarding',
  appPath: '/app/customers',
  appLabel: 'Open Customers',
  intro: 'Every carrier has its own limits: the lowest rate it will take, how far it will drive empty, which states it avoids, which days it wants to be home. Save them once on the customer’s page. DispatchDesk then checks every load you build for that carrier and warns you when one does not fit.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the customer and set the terms',
      body: [
        { p: 'Click **Customers** in the left menu, then click the carrier. The **Rates, terms and rules** card is the first one on the **Overview** tab.' },
        { ol: [
          'Stay on the **Overview** tab.',
          'Find the **Rates, terms and rules** card.',
          '**Status**: Active, Paused or Churned.',
          '**Dispatch fee (%)** is your fee for this carrier. It is used for the weekly statements and for **Dispatch fees earned**, and it is filled into new loads for this carrier.',
          '**Home base** is where the truck lives, for example “Dallas, TX”.',
        ] },
        { img: img('how-to-set-carrier-rates-and-rules', '01-open-customer.jpg', 1280, 821, 'A customer’s Overview tab with the Rates, terms and rules card and its Status, Dispatch fee and Home base fields marked') },
        { note: 'A load can have its own fee. When a load has a dispatch fee of its own, that fee is used for the load instead of the customer’s.' },
      ],
    },
    {
      title: 'Fill in the carrier rules',
      body: [
        { p: 'The box named **Carrier rules (checked on every load, never blocking)** holds the limits. Fill in the ones this carrier cares about and leave the rest empty. An empty rule is not checked.' },
        { ol: [
          '**Minimum rate per loaded mile ($)** is the carrier’s floor. **Cost per mile ($)** is what the truck costs to run, all in. Together they give the walk-away rate for a load.',
          '**Max deadhead (miles)**: the most empty miles to a pickup.',
          '**Max weight (lbs)**: the heaviest load the carrier takes.',
          '**Trailer length (ft)**: pick 53, 48, 45, 40 or 28, or type a number.',
          '**Avoid states**: two-letter codes with commas between them, for example NY, NJ.',
          '**Home time days**: the days the truck is home, for example Sat, Sun. You can pick a ready-made choice or type your own.',
          '**Min haul (mi)** and **Max haul (mi)**: the shortest and longest loaded trip.',
          'Tick **Hazmat**, **TWIC card** or **Team drivers** if the carrier can take those loads.',
        ] },
        { img: img('how-to-set-carrier-rates-and-rules', '02-carrier-rules.jpg', 1004, 926, 'The Carrier rules box with the minimum rate and cost per mile, max deadhead, max weight, trailer length, avoid states, home time days, haul length and the Hazmat, TWIC card and Team drivers boxes marked') },
        { p: 'What each rule warns about when you build a load:' },
        { ul: [
          '**Minimum rate:** the load pays less per loaded mile than the floor.',
          '**Cost per mile:** the rate is below the truck’s cost for the loaded miles plus the deadhead.',
          '**Max deadhead, max weight, haul length:** the load is over, or under, the number you set.',
          '**Trailer length:** the load’s commodity or notes ask for a longer trailer, for example “53 ft”.',
          '**Avoid states:** the pickup or the delivery is in one of those states.',
          '**Home time days:** the pickup or the delivery falls on one of those days.',
          '**Hazmat, TWIC card, Team drivers:** the load’s commodity or notes mention hazmat, TWIC or team drivers, and the box is not ticked.',
        ] },
        { note: 'The check also compares the load’s equipment with the carrier’s equipment. That comes from the carrier’s profile, not from this card.' },
      ],
    },
    {
      title: 'Add notes and save',
      body: [
        { ol: [
          '**Notes** is for anything else you agreed with the carrier.',
          'Click **Save terms and rules**. Nothing is saved until you click it.',
        ] },
        { img: img('how-to-set-carrier-rates-and-rules', '03-save.jpg', 1072, 430, 'The Notes field and the Save terms and rules button marked') },
        { p: 'After saving, the rules show as small grey labels at the top of the card (1). The same labels show in the **Load check** box when you build a load for this carrier.' },
        { img: img('how-to-set-carrier-rates-and-rules', '04-rule-chips.jpg', 1072, 312, 'The top of the Rates, terms and rules card with the saved rules shown as labels') },
      ],
    },
    {
      title: 'Add the lanes the carrier likes',
      body: [
        { p: 'Lower on the **Overview** tab is the **Preferred lanes** card.' },
        { ol: [
          'Click **Add lane**.',
          'Each lane shows its origin, destination and note.',
          'Use the pencil to edit a lane and the trash can to remove it.',
        ] },
        { img: img('how-to-set-carrier-rates-and-rules', '05-preferred-lanes.jpg', 1072, 562, 'The Preferred lanes card with the Add lane button, one lane and its edit and remove buttons marked') },
        { p: 'In the **Add lane** window:' },
        { ol: [
          'Type the **Origin** and the **Destination**. A city and state, or a region like “Southeast”, both work.',
          'Add a short note if you like.',
          'Click **Save**.',
        ] },
        { img: img('how-to-set-carrier-rates-and-rules', '06-add-lane.jpg', 1016, 820, 'The Add lane window with the Origin and Destination fields, the Notes field and the Save button marked') },
        { note: 'Preferred lanes are a reminder for you and your team. The load check does not use them.' },
      ],
    },
  ],
  goodToKnow: [
    'Rules never stop you from saving or booking a load. They only warn. See [How to check a load against a carrier’s rules](/help/how-to-check-a-load-against-carrier-rules).',
    'Rules exist only for customers. A carrier that is not a customer yet has no saved rules, so its loads are not checked.',
    'If **Avoid states** has something that is not a two-letter state code, or **Home time days** has something that is not a day name, the app tells you and does not save.',
    'The minimum haul cannot be more than the maximum haul.',
    'Setting **Status** to Churned turns off the carrier’s portal link to its statements.',
    'Changing a rule does not change the warnings already saved on older loads. They are checked again the next time you save that load.',
  ],
  related: ['how-to-check-a-load-against-carrier-rules', 'how-to-use-customers', 'how-to-send-weekly-statements', 'how-to-use-loads'],
};

const FACTORING = {
  slug: 'how-to-set-up-factoring-for-a-carrier',
  group: 'sales',
  title: 'How to set up factoring for a carrier',
  description: 'Tell DispatchDesk which factoring company buys a carrier’s invoices, with its submission email, remit-to address, advance and fee. With screenshots.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/customers',
  appLabel: 'Open Customers',
  intro: 'Many carriers sell their invoices to a factoring company to get paid fast. Save that company on the customer’s page once. DispatchDesk then puts the right remit-to address on the carrier’s freight invoices and knows where to email the invoice packet.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Factoring card',
      body: [
        { p: 'Click **Customers** in the left menu and open the carrier. On the **Overview** tab, find the **Factoring** card. It is right under **Rates, terms and rules**.' },
        { ol: [
          'A new customer shows **Does not factor**. That means the broker pays the carrier directly.',
          '**Factoring company** lists the companies you have already saved. Pick one if it is there.',
          'If the company is not in the list yet, click **Add factoring company**.',
        ] },
        { img: img('how-to-set-up-factoring-for-a-carrier', '01-factoring-card.jpg', 912, 578, 'The Factoring card of a customer with the Does not factor label, the Factoring company field and the Add factoring company button marked') },
      ],
    },
    {
      title: 'Add the factoring company',
      body: [
        { ol: [
          '**Name** of the factoring company.',
          '**Submission email** is where invoice packets are emailed.',
          '**Remit-to address** is where brokers must send payment. It is printed on this carrier’s freight invoices, under the company name. Type only the address here.',
          '**Phone** and **Website** are optional. A website must be a full address that starts with https:// or http://.',
          'Click **Save**.',
        ] },
        { img: img('how-to-set-up-factoring-for-a-carrier', '02-add-company.jpg', 1216, 1282, 'The Add factoring company window with the Name, Submission email, Remit-to address, Phone and Website fields and the Save button marked') },
        { p: 'The new company is picked for this carrier right away. It also stays in your list, so you can pick it for your other carriers without typing it again.' },
      ],
    },
    {
      title: 'Enter the carrier’s terms and save',
      body: [
        { ol: [
          'The box shows the company’s submission email, remit-to address and phone, so you can check them.',
          '**Client number** is the carrier’s account number at the factoring company. **Recourse** can be Recourse, Non-recourse or Not recorded.',
          '**Advance (%)** and **Factoring fee (%)** are the carrier’s terms. When both are filled in, a line under them works out an example on a $2,000 invoice: the advance, the fee and the reserve that is released later.',
          '**Notice of assignment** shows whether the carrier’s NOA is on file. **Open Documents** takes you to the **Documents** tab to upload it.',
          'Click **Save factoring**. Until you do, the card says **Unsaved changes**.',
        ] },
        { img: img('how-to-set-up-factoring-for-a-carrier', '03-terms.jpg', 1004, 1454, 'The Factoring card with the company details, the Client number and Recourse fields, the Advance and Factoring fee fields with the example line, the Notice of assignment line and the Save factoring button marked') },
        { note: 'The advance plus the fee cannot be more than 100%. The app shows a message and the save button stays off until you fix it.' },
      ],
    },
    {
      title: 'Check the result',
      body: [
        { ol: [
          'After saving, the card shows the company’s name at the top instead of **Does not factor**.',
          '**Edit company** changes the company’s details, for example a new submission email.',
        ] },
        { img: img('how-to-set-up-factoring-for-a-carrier', '04-saved.jpg', 1004, 746, 'The saved Factoring card with the factoring company name at the top and the Edit company button marked') },
        { p: 'From now on:' },
        { ul: [
          'A new freight invoice for this carrier gets the factoring company’s name and remit-to address filled in.',
          'You can email the invoice packet to the company’s submission email from the Invoices page. See [How to send an invoice to factoring](/help/how-to-send-an-invoice-to-factoring).',
          'When you record a factoring payment on an invoice, the suggested advance, fee and reserve amounts come from the percentages you saved here.',
        ] },
        { p: 'To upload the notice of assignment, see [How to manage carrier documents](/help/how-to-manage-carrier-documents). Once a file of the type **Notice of assignment** is uploaded, this card shows **NOA on file** with the date.' },
      ],
    },
  ],
  goodToKnow: [
    'A factoring company belongs to your list, not to one carrier. Editing it changes it for every carrier that uses it.',
    'To delete a company, click **Edit company**, then **Delete**. Carriers that used it show as **Does not factor** again. Their invoices are kept.',
    'To stop factoring for one carrier, set **Factoring company** to **Does not factor** and click **Save factoring**.',
    'Without a **Submission email**, the card shows **Not set** and invoice packets cannot be sent to the company from DispatchDesk.',
    'Invoices that already exist keep the remit-to they were made with.',
    'Factoring is set per customer. A carrier must be a customer before it has a Factoring card.',
  ],
  related: ['how-to-send-an-invoice-to-factoring', 'how-to-manage-carrier-documents', 'how-to-use-customers', 'how-to-use-invoices'],
};

const DOCUMENTS = {
  slug: 'how-to-manage-carrier-documents',
  group: 'sales',
  title: 'How to manage carrier documents',
  description: 'Upload a carrier’s MC authority, W-9, insurance certificate and other files, set expiry dates, ask for missing papers and read the paperwork checklist.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-onboarding',
  appPath: '/app/customers',
  appLabel: 'Open Customers',
  intro: 'Every customer has a **Documents** tab. Keep the carrier’s paperwork there: the dispatch agreement, MC authority, W-9, certificate of insurance and anything else. DispatchDesk shows what is missing and reminds you before a document expires.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Documents tab',
      body: [
        { p: 'Click **Customers** in the left menu and open the carrier.' },
        { ol: [
          'Click the **Documents** tab. The number next to it is how many files are saved for this carrier.',
          'The **Dispatch agreement** card shows agreements you sent for signing. **View record** opens the signed record. **Send agreement** makes a new signing link. See [How to send a dispatch agreement](/help/how-to-send-a-dispatch-agreement).',
          '**Choose files** picks files from your computer. You can also drop files on this box.',
          '**Request documents** opens an email to the carrier that asks for the missing papers.',
          'Files that are already saved are listed below.',
        ] },
        { img: img('how-to-manage-carrier-documents', '01-documents-tab.jpg', 1280, 722, 'The Documents tab of a customer with the tab, the Dispatch agreement card, the Choose files button, the Request documents button and the list of saved files marked') },
        { p: 'You can upload PDF files, images (PNG, JPG, WEBP), Word and Excel files, and TXT and CSV files. Each file can be up to 15 MB. You can add up to 10 files at a time.' },
      ],
    },
    {
      title: 'Choose files and confirm each type',
      body: [
        { p: 'Nothing uploads right away. First, each file you chose gets its own row so you can check it.' },
        { ol: [
          'Each row shows the file name and size.',
          '**Type** is guessed from the file name. Check it and change it if it is wrong. When the name gives no hint, the type is **Other**.',
          '**Expires** is the date the document stops being valid. Fill it in for insurance certificates, MC authority, permits and W-9 forms. For other types the field says **Expires (optional)**.',
          'The X removes one file from the batch.',
          'Click **Upload** to save all the files in the batch.',
          '**Clear** empties the batch without uploading.',
        ] },
        { img: img('how-to-manage-carrier-documents', '02-confirm-files.jpg', 1280, 843, 'Three chosen files waiting for upload, with the file name, the Type field, the Expires date, the remove button, the Upload 3 files button and the Clear button marked') },
        { p: 'The types you can pick are: Dispatch agreement, MC authority, W-9, Certificate of insurance, Permit, Rate confirmation, BOL, POD, Lumper receipt, Scale ticket, Fuel receipt, Voided check, Notice of assignment, Invoice and Other.' },
        { note: 'Pick the right type. The paperwork checklist and the Factoring card look at the type, not at the file name.' },
      ],
    },
    {
      title: 'Read the document list',
      body: [
        { ol: [
          'Click a file name to download the file.',
          'Under the name you see the type, the expiry date if there is one, the file size, the upload date and who uploaded it. The expiry label is amber when the date is within 30 days and red with **Expired** when the date has passed.',
          '**Download** saves the file to your computer.',
          '**Edit type or expiry** changes the type or the date without uploading again.',
          '**Replace file** swaps in a new file. The type and the expiry date stay the same.',
          '**Delete** removes the file for good, after you confirm.',
        ] },
        { img: img('how-to-manage-carrier-documents', '03-document-list.jpg', 1280, 681, 'The list of saved carrier documents with the file name, the type and expiry labels, and the Download, Edit, Replace file and Delete buttons marked on one row') },
        { p: 'Some files also carry a label that says where they came from: **From carrier** for files the carrier uploaded on the signing page, **From driver**, or **Made in DispatchDesk**.' },
      ],
    },
    {
      title: 'Change a type or an expiry date',
      body: [
        { p: 'Click **Edit type or expiry** (the pencil) on a file. Use this when the carrier renews a certificate and you only need a new date, or when a file was saved under the wrong type.' },
        { ol: [
          'Pick the right **Type**.',
          'Set **Expires**. Leave it blank if the document does not expire.',
          'Click **Save**.',
        ] },
        { img: img('how-to-manage-carrier-documents', '04-edit-document.jpg', 1016, 718, 'The Edit document window with the Type field, the Expires date field and the Save button marked') },
      ],
    },
    {
      title: 'Ask the carrier for missing documents',
      body: [
        { p: 'Click **Request documents**. An email to the carrier opens, already written.' },
        { ol: [
          'The email goes from your own connected mailbox to the carrier’s email address.',
          'The message lists the documents that are still missing from the checklist. Edit the text if you want.',
          'Click **Send now**. Nothing is sent until you click it.',
        ] },
        { img: img('how-to-manage-carrier-documents', '05-request-documents.jpg', 1280, 1152, 'The Compose email window opened by Request documents, with the From and To fields, the message that lists the missing documents and the Send now button marked') },
        { p: 'The subject is "Documents we need for your file". When the carrier replies with the files, save them to your computer and upload them here. You need a connected mailbox to send. See [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
      ],
    },
    {
      title: 'Check the paperwork checklist',
      body: [
        { p: 'Go back to the **Overview** tab. The **Paperwork checklist** card sums up the four documents every carrier file needs.' },
        { ol: [
          'Each line is **On file**, **Expiring soon** (within 30 days, with the date), **Expired** or **Missing**. The four documents are Dispatch agreement, MC authority, W-9 and Certificate of insurance.',
          '**Manage** jumps to the **Documents** tab.',
        ] },
        { img: img('how-to-manage-carrier-documents', '06-paperwork-checklist.jpg', 750, 580, 'The Paperwork checklist card with the four required documents and their status, and the Manage link marked') },
        { p: 'When something is missing, **Request missing documents** under the list opens the same email as in the step above. The **Paperwork** column on the Customers list shows the same result for every carrier: **Complete**, or how many documents are missing or expiring.' },
      ],
    },
  ],
  goodToKnow: [
    'The checklist looks at the newest file of each type. Upload the renewed certificate as **Certificate of insurance** and the line turns back to **On file**.',
    'DispatchDesk sends you a notification in the app 30 days, 7 days and 1 day before a document expires, and again when it has expired.',
    'An agreement the carrier signed online counts as the dispatch agreement. You do not have to upload it again.',
    'A file with the type **Notice of assignment** makes the Factoring card show **NOA on file**.',
    'Uploaded files count toward the storage that comes with your plan. See **Billing** for your plan.',
    'Deleting a file cannot be undone. Replacing a file also removes the old file.',
  ],
  related: ['how-to-use-customers', 'how-to-send-a-dispatch-agreement', 'how-to-set-up-factoring-for-a-carrier', 'how-to-connect-your-mailbox'],
};

const STATEMENTS = {
  slug: 'how-to-send-weekly-statements',
  group: 'sales',
  title: 'How to send weekly statements and record fee payments',
  description: 'See what each carrier grossed and owes you per week, email or print the statement, record the fee payments you receive and share a carrier portal link.',
  published: '2026-12-23',
  updated: '2026-12-23',
  appPath: '/app/customers',
  appLabel: 'Open Customers',
  intro: 'DispatchDesk builds a statement for every customer, every week. It lists the loads the carrier delivered, the gross pay, your dispatch fee and what is left for the carrier. You can email it, print it, and record what the carrier paid you. You do not create statements by hand. They come from the loads you record.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Statements tab',
      body: [
        { p: 'Click **Customers** in the left menu and open the carrier.' },
        { ol: [
          'Click the **Statements** tab. The **Weekly statements** card shows the last 12 weeks, newest first.',
          'The label at the top right shows the total the carrier still owes you, for example **Owes you $421.20**. It says **Fees paid** when nothing is open.',
          'The line under the title explains the rules: a week runs Monday to Sunday in your account time zone, and the fee uses the fee % of the load, or the fee % of the customer when the load has none.',
          'Each row is one week, with the number of **Loads**, the **Gross**, your **Fee** and the **Net** for the carrier. The current week has a **This week** label.',
          '**Fee paid** shows **Paid**, **Unpaid**, or **Owes** with the open amount when the week is partly paid.',
          'Each week with loads has four buttons: **Payment**, **View**, **Print** and **Email**. A week without loads says **No loads**.',
        ] },
        { img: img('how-to-send-weekly-statements', '01-statements-tab.jpg', 1280, 966, 'The Statements tab of a customer with the tab, the Owes you label, the rules line, one week row, its Fee paid label and the Payment, View, Print and Email buttons marked') },
        { p: 'A statement counts loads with the status Delivered, Invoiced or Paid. A load falls in the week of its delivery date. If a load has no delivery date, its pickup date is used. Gross is the load rate plus detention pay. A canceled load counts only when it has a TONU amount, and then only that amount counts. Booked loads are not on a statement yet.' },
      ],
    },
    {
      title: 'View one week',
      body: [
        { p: 'Click **View** on a week.' },
        { ol: [
          'Every delivered load is listed with its date, lane, reference, broker, **Gross**, **RPM** (rate per mile), **Fee** with the fee % and **Net**.',
          'The totals show the number of loads and loaded miles, **Gross**, **Dispatch fee** and **Net to carrier**.',
          '**Print** opens a printable copy.',
          '**Email** opens the email window for this week.',
        ] },
        { img: img('how-to-send-weekly-statements', '02-statement-view.jpg', 1280, 748, 'The statement of one week with the list of loads, the totals with Net to carrier, and the Print and Email buttons marked') },
        { note: 'If a load shows **No fee %**, no fee is counted for it. An amber line under the totals tells you how many loads have no fee %. Set the fee on the customer or on the load.' },
      ],
    },
    {
      title: 'Print the statement or save it as a PDF',
      body: [
        { p: 'Click **Print** on a week. A clean copy of the statement opens in a new browser tab. Use the Print command of your browser (Ctrl+P, or Cmd+P on a Mac) to print it or to save it as a PDF.' },
        { img: img('how-to-send-weekly-statements', '03-printable.jpg', 1100, 1344, 'The printable dispatch statement for one week with the carrier name, each load, and the totals down to Net to carrier') },
        { p: 'The page shows your team name, or your own name when you have no team. If nothing opens, your browser blocked the new tab. Allow pop-ups for DispatchDesk and click **Print** again.' },
      ],
    },
    {
      title: 'Email the statement to the carrier',
      body: [
        { p: 'Click **Email** on a week. The **Email the statement** window opens.' },
        { ol: [
          '**To** is filled in with the carrier’s email address. You can change it.',
          'Leave **Subject** and **Message** blank to send the standard email. The subject is then "Dispatch statement" with the week, and the message is the statement itself: each load with gross, fee and net. Type your own text if you want something different.',
          'Tick **Include a portal link to statements and load documents** to add a private link for the carrier. The portal is explained in the last step.',
          'Click **Send**.',
        ] },
        { img: img('how-to-send-weekly-statements', '04-email-statement.jpg', 1272, 1202, 'The Email the statement window with the To field, the Subject and Message fields, the portal link checkbox and the Send button marked') },
        { p: 'The email goes out from your own connected mailbox, so the carrier sees your address and can reply to you. You need a connected mailbox first. See [How to connect your mailbox](/help/how-to-connect-your-mailbox).' },
        { note: 'If the carrier already has an active portal link, the checkbox says **Include a new portal link (the current link stops working)** and is not ticked. Tick it only if you want to replace the old link.' },
      ],
    },
    {
      title: 'Record a fee payment',
      body: [
        { p: 'When the carrier pays your dispatch fee, click **Payment** on that week.' },
        { ol: [
          'The top shows the **Dispatch fee** of the week, what you **Collected** and what is **Still owed**.',
          'Payments already recorded for this week are listed. The trash icon removes one, after you confirm.',
          '**Amount received ($)** is filled in with what is still owed. Change it if the carrier paid a different amount. **Date received** is today. Change it if the money came earlier.',
          '**Method** (Zelle, ACH, Check, Cash, Card or Other), **Reference** (for example a Zelle confirmation or a check number) and **Note** are optional.',
          'Click **Record payment**. Click **Close** when you are done.',
        ] },
        { img: img('how-to-send-weekly-statements', '05-fee-payments.jpg', 1272, 1156, 'The Fee payments window with the fee, collected and still owed amounts, one recorded payment, the amount and date fields, the method and reference fields and the Record payment button marked') },
        { p: 'Back in the list, the week changes right away.' },
        { ol: [
          'A week that is paid in full shows **Paid**.',
          'A week with no payment shows **Unpaid**.',
          'The total at the top right goes down by what you recorded.',
        ] },
        { img: img('how-to-send-weekly-statements', '06-paid.jpg', 1280, 386, 'The Weekly statements list after a payment, with one week marked Paid, the current week marked Unpaid and the lower Owes you total marked') },
        { p: 'DispatchDesk does not move money. It only keeps a record of what you received. If you also send dispatch fee invoices for single loads, payments recorded on those invoices count toward the week of the load too.' },
      ],
    },
    {
      title: 'Give the carrier a portal link',
      body: [
        { p: 'The **Carrier portal link** card sits under the weekly list, or next to it on a wide screen. The portal is a private, read-only page for the carrier. Click **Create link**.' },
        { ol: [
          'The link appears. It is shown only once, so copy it now.',
          '**Copy** puts the link on your clipboard. Send it to the carrier in an email or a message.',
          '**Create a new link** makes a fresh link. The old one stops working.',
          '**Turn off** closes the portal for this carrier.',
        ] },
        { img: img('how-to-send-weekly-statements', '07-portal-link.jpg', 720, 718, 'The Carrier portal link card with the new link, the Copy button, the Create a new link button and the Turn off button marked') },
        { p: 'A link works for 90 days. The card shows **Active** with the end date, or **Off**. This is what the carrier sees when the link is opened:' },
        { ol: [
          'Your name and buttons to reach you.',
          'Totals for the last 12 weeks: net, gross, rate per mile and dispatch fee.',
          '**Weekly statements**. The carrier clicks a week to see its loads, to print the statement, and to download the rate con, BOL and POD of each load.',
        ] },
        { img: img('how-to-send-weekly-statements', '08-carrier-portal.jpg', 1280, 1792, 'The carrier portal page as the carrier sees it, with the dispatcher card, the totals for the last 12 weeks and the Weekly statements list marked') },
        { p: 'The carrier does not need an account or a password. Nothing else in your workspace is visible through the link. The portal does not show which fees are paid or open.' },
      ],
    },
  ],
  goodToKnow: [
    'Statements are always up to date. Change a load and the statement of its week changes with it.',
    'The fee on a load wins over the fee on the customer. Set the customer’s fee in **Rates, terms and rules**. See [How to set carrier rates and rules](/help/how-to-set-carrier-rates-and-rules).',
    'A payment counts only for its own week. Record each week separately.',
    'The date of a payment cannot be in the future.',
    'The portal link stops working when you turn it off, when you create a new one, when it expires, or when the customer’s status is Churned.',
    'Anyone who has the portal link can open it. Send it only to the carrier.',
  ],
  related: ['how-to-use-customers', 'how-to-set-carrier-rates-and-rules', 'how-to-connect-your-mailbox', 'how-to-use-loads', 'how-to-use-invoices'],
};

const CUSTOMERS = {
  slug: 'how-to-use-customers',
  group: 'sales',
  title: 'How to use Customers',
  description: 'A tour of the Customers page: the list of signed carriers, and every tab of a customer, from rules and paperwork to statements, loads and activity.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-onboarding',
  appPath: '/app/customers',
  appLabel: 'Open Customers',
  intro: 'A customer is a carrier that signed with you. The **Customers** page keeps everything about that carrier in one place: its fee and rules, its paperwork, its FMCSA status, its weekly statements, its loads and its history. This guide walks through the list and every tab.',
  lead: LEAD,
  steps: [
    {
      title: 'Know how a carrier becomes a customer',
      body: [
        { p: 'You do not add customers by hand on this page. A carrier becomes a customer when one of these things happens:' },
        { ul: [
          'You convert an opportunity. See [How to use Opportunities](/help/how-to-use-opportunities).',
          'The carrier signs your dispatch agreement online. See [How to send a dispatch agreement](/help/how-to-send-a-dispatch-agreement).',
          'You move the carrier to the **Customers** stage in the Pipeline.',
          'You log a call with the outcome **Converted**.',
        ] },
        { p: 'Until then the list is empty and says **No customers yet**.' },
      ],
    },
    {
      title: 'Read the Customers list',
      body: [
        { p: 'Click **Customers** in the left menu.' },
        { ol: [
          'The tabs filter by status: **All**, **Active**, **Paused** and **Churned**. Each tab shows a count.',
          'Search by company name, MC number, DOT number or phone. Press Enter to search.',
          'Sort by **Recently signed**, by name, or by **Recently updated**.',
          '**Status**, **FMCSA** and **Paperwork** show at a glance if something needs your attention.',
          '**Fee** is your dispatch fee %. **Hauled** is the number of delivered loads, with booked loads shown next to it. **Gross**, **Fees earned** and **Avg RPM** come from the delivered loads.',
          'Click a row to open the customer. Click the phone number to call from your device.',
          '**View opportunities** takes you to the Opportunities page.',
        ] },
        { img: img('how-to-use-customers', '01-customers-list.jpg', 1280, 536, 'The Customers list with the status tabs, the search box, the sort menu, the Status, FMCSA and Paperwork columns, the money columns, one carrier row and the View opportunities button marked') },
        { p: 'What the labels mean:' },
        { ul: [
          '**FMCSA** can be **Authority active** or **USDOT active** (green), **Changed** with a date when the FMCSA record changed in the last 14 days (amber), **Inactive** or **No insurance on file** (red), **Not in census** when FMCSA has no record for the number, or **Not checked** when no check has run yet.',
          '**Paperwork** is **Complete**, or it tells you how many required documents are missing or expiring.',
          'Fees earned count only loads with the status Delivered, Invoiced or Paid. Booked loads and saved quotes are not included.',
        ] },
        { p: 'The list shows 25 customers per page. If you are in a team, one more menu lets you switch between **Mine** and **Team**.' },
      ],
    },
    {
      title: 'Open a customer',
      body: [
        { ol: [
          'Under the company name you see the status, the MC and DOT numbers and the date the carrier signed.',
          '**Call** starts a call on your device. **Email** opens a new email to the carrier. Each button shows only when the carrier has a phone number or an email address.',
          '**Carrier profile** opens the full carrier record, with contacts, calls and notes.',
          '**Add load** opens the new load form with this carrier and its dispatch fee already filled in.',
          'Four numbers sum up the account: **Loads hauled**, **Gross revenue**, **Dispatch fees earned** and **Average RPM**. They count delivered, invoiced and paid loads. Fees on booked loads are shown in small print under the fee total.',
          'Five tabs hold the rest: **Overview**, **Statements**, **Documents**, **Loads** and **Activity**.',
        ] },
        { img: img('how-to-use-customers', '02-customer-header.jpg', 1280, 432, 'The top of a customer page with the status line, the Call and Email buttons, the Carrier profile button, the Add load button, the four number cards and the five tabs marked') },
      ],
    },
    {
      title: 'Use the Overview tab',
      body: [
        { p: 'The **Overview** tab has the settings on the left and the facts on the right.' },
        { ol: [
          '**Rates, terms and rules** holds the status, your dispatch fee and the carrier’s rules. See [How to set carrier rates and rules](/help/how-to-set-carrier-rates-and-rules).',
          '**Factoring** holds the factoring company that buys the carrier’s invoices. See [How to set up factoring for a carrier](/help/how-to-set-up-factoring-for-a-carrier).',
          '**Preferred lanes** lists the lanes the carrier likes to run. **Add lane** adds one. The pencil edits a lane and the trash icon removes it.',
          'The right column has five cards. They are explained in the next step.',
        ] },
        { img: img('how-to-use-customers', '03-overview.jpg', 1100, 2055, 'The Overview tab of a customer with the Rates, terms and rules card, the Factoring card, the Preferred lanes card and the right column marked') },
      ],
    },
    {
      title: 'Read the cards on the right',
      body: [
        { ol: [
          '**Paperwork checklist** shows the four required documents: Dispatch agreement, MC authority, W-9 and Certificate of insurance. Each is **On file**, **Expiring soon**, **Expired** or **Missing**. **Manage** opens the **Documents** tab. **Request missing documents** opens an email to the carrier that lists what you still need.',
          '**FMCSA watch** shows the carrier’s status from FMCSA public data, whether liability insurance is on file and the date of the last check. When the record changed, a box shows what changed and when.',
          '**Company** shows the phone, email, address, equipment, fleet size, primary contact and the dispatcher the carrier is assigned to. Edit these on the carrier profile.',
          '**Brokers worked with** lists the brokers on this carrier’s loads, with the number of loads. Click a broker to open it.',
          '**Danger zone** holds **Remove customer**. See the last step.',
        ] },
        { img: img('how-to-use-customers', '04-overview-right.jpg', 800, 2360, 'The right column of the Overview tab with the Paperwork checklist, FMCSA watch, Company, Brokers worked with and Danger zone cards marked') },
        { note: 'The FMCSA check runs on its own, about once a day, overnight. It starts once the carrier has a USDOT or MC number. Until the first check, the card says that no check has run yet.' },
      ],
    },
    {
      title: 'Pause a customer or mark it churned',
      body: [
        { p: 'A carrier that stops running with you for a while does not have to be removed. Change its status instead.' },
        { ol: [
          'In **Rates, terms and rules**, set **Status** to **Active**, **Paused** or **Churned**.',
          '**Dispatch fee (%)** is the fee used for this carrier’s loads and statements.',
        ] },
        { img: img('how-to-use-customers', '05-status.jpg', 1232, 606, 'The top of the Rates, terms and rules card with the Status field and the Dispatch fee field marked') },
        { p: 'Click **Save terms and rules** at the bottom of the card. The customer then moves to the matching tab on the Customers list. A carrier portal link stops working when the status is **Churned**.' },
      ],
    },
    {
      title: 'Use the Statements tab',
      body: [
        { ol: [
          'Click **Statements**.',
          'Each row is one week: loads, gross, your fee, the net for the carrier and whether the fee is paid. The buttons record a payment, show the statement, print it or email it.',
          '**Carrier portal link** makes a private page where the carrier can see its own statements and load documents.',
        ] },
        { img: img('how-to-use-customers', '06-statements-tab.jpg', 1280, 397, 'The Statements tab of a customer with the tab, one week of the Weekly statements list and the Carrier portal link card marked') },
        { p: 'The full guide is [How to send weekly statements and record fee payments](/help/how-to-send-weekly-statements).' },
      ],
    },
    {
      title: 'Use the Documents tab',
      body: [
        { ol: [
          'Click **Documents**. The number is how many files are saved.',
          '**Dispatch agreement** shows agreements sent for online signing. **Send agreement** makes a new signing link and **View record** opens a signed one.',
          '**Documents** is where you upload, download, replace and delete the carrier’s files, and ask the carrier for missing ones.',
        ] },
        { img: img('how-to-use-customers', '07-documents-tab.jpg', 1280, 834, 'The Documents tab of a customer with the tab, the Dispatch agreement card and the Documents card with four saved files marked') },
        { p: 'The full guide is [How to manage carrier documents](/help/how-to-manage-carrier-documents).' },
      ],
    },
    {
      title: 'Use the Loads tab',
      body: [
        { ol: [
          'Click **Loads**. The number is how many loads are listed.',
          '**Load history** lists this carrier’s loads, newest first, with lane, pickup date, broker, rate, miles, RPM, paperwork and status. Click a row to open the load on the Loads page. You can change the status in the row, and the pencil opens the load for editing.',
          '**Add load** records a new load for this carrier.',
        ] },
        { img: img('how-to-use-customers', '08-loads-tab.jpg', 1280, 886, 'The Loads tab of a customer with the tab, the first row of the Load history list and the Add load button marked') },
        { p: 'The tab shows the latest 100 loads. When you add a load here, the form checks it against the carrier’s rules. See [How to check a load against carrier rules](/help/how-to-check-a-load-against-carrier-rules).' },
      ],
    },
    {
      title: 'Use the Activity tab',
      body: [
        { ol: [
          'Click **Activity**.',
          '**Recent activity** lists the latest 20 things that happened on this carrier, with the time and the person: stage changes, documents, payments, portal links and more.',
        ] },
        { img: img('how-to-use-customers', '09-activity-tab.jpg', 1280, 515, 'The Activity tab of a customer with the tab and the newest line of the Recent activity list marked') },
      ],
    },
    {
      title: 'Remove a customer',
      body: [
        { p: 'On the **Overview** tab, scroll to **Danger zone** and click **Remove customer**.' },
        { ol: [
          'The window tells you the carrier will be moved to Archived.',
          'Click **Remove** to confirm, or **Cancel** to keep the customer.',
        ] },
        { img: img('how-to-use-customers', '10-remove-customer.jpg', 1056, 496, 'The Remove customer window with the message that the carrier will be moved to Archived and the Remove button marked') },
        { p: 'Removing deletes the customer record and archives the carrier. Documents, loads and history are kept. If the carrier only takes a break, set the status to **Paused** instead.' },
      ],
    },
  ],
  goodToKnow: [
    'Rules, factoring, statements and the paperwork checklist exist only for customers. A carrier that is still an opportunity does not have them yet.',
    'The numbers at the top count delivered, invoiced and paid loads. A booked load counts after it is delivered.',
    'The FMCSA watch uses FMCSA public data. Use it as a warning to look closer. It does not replace your own check before you book.',
    'In a team, the Customers page is open to every member. It is not tied to one work area.',
    'DispatchDesk never calls a carrier by itself. **Call** only hands the number to the phone app on your device.',
  ],
  related: ['how-to-use-opportunities', 'how-to-send-a-dispatch-agreement', 'how-to-set-carrier-rates-and-rules', 'how-to-send-weekly-statements', 'how-to-manage-carrier-documents', 'how-to-use-loads'],
};

const LOADCHECK = {
  slug: 'how-to-check-a-load-against-carrier-rules',
  group: 'sales',
  title: 'How to check a load against carrier rules',
  description: 'See how the Load check compares a load with a carrier’s saved rules while you build it, what each warning means and how to acknowledge saved warnings.',
  published: '2026-12-23',
  updated: '2026-12-27',
  appPath: '/app/loads',
  appLabel: 'Open Loads',
  intro: 'Every carrier has limits: a minimum rate, states it will not go to, days it wants to be home. Once you save those rules on the customer, DispatchDesk checks every load for that carrier against them. The check runs while you type, inside the load form. It warns you. It never stops you from booking.',
  lead: LEAD,
  steps: [
    {
      title: 'Save the carrier’s rules first',
      body: [
        { p: 'The check compares a load with the rules saved on the customer page, in **Rates, terms and rules**. If you have not filled them in yet, do that first. See [How to set carrier rates and rules](/help/how-to-set-carrier-rates-and-rules).' },
        { p: 'Rules exist only for customers. For a carrier that is not a customer yet, the check says it has no saved rules.' },
      ],
    },
    {
      title: 'Start a load and pick the carrier',
      body: [
        { p: 'In the left menu, click **Dispatch** to open that group, then click **Loads** and start a new load. Or click **Add load** on a customer page. The **New load** form opens.' },
        { ol: [
          'Pick the carrier in **Assigned carrier**. When you start from a customer page, the carrier is already filled in.',
          'The **Load check** panel on the right shows the carrier’s rules as grey labels. With nothing to warn about, it says **Fits the carrier’s rules** in green.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '01-new-load.jpg', 1280, 403, 'The top of the New load form with the Assigned carrier field and the Load check panel with the carrier rules marked') },
        { p: 'Before you pick a carrier, the panel says **Pick the carrier to check this load against its rules.** Picking a customer also fills in **Dispatch fee (%)** with that customer’s fee when the field is empty.' },
      ],
    },
    {
      title: 'Fill in the load',
      body: [
        { p: 'The check updates as you type. These fields feed it:' },
        { ol: [
          'The origin and destination states are compared with the states the carrier avoids.',
          '**Pickup date** and **Delivery date** are compared with the carrier’s home time days.',
          '**Total rate ($)** and **Loaded miles** give the rate per mile, which is compared with the carrier’s minimum. The miles are also compared with the shortest and longest haul the carrier takes.',
          '**Deadhead miles** are compared with the carrier’s maximum deadhead.',
          '**Equipment** and **Weight (lbs)** are compared with what the carrier runs and its maximum weight.',
          'The warnings show up in the **Load check** panel right away.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '02-load-fields.jpg', 1280, 1711, 'The New load form filled in, with the state fields, the date fields, the rate and miles fields, the deadhead field, the equipment and weight fields and the Load check panel marked') },
      ],
    },
    {
      title: 'Read the Load check',
      body: [
        { ol: [
          'The grey labels are the carrier’s saved rules, so you can see them without leaving the form.',
          'Each amber line is one rule this load breaks. In the example the rate per mile is under the carrier’s floor, the deadhead and the weight are over the maximum, New Jersey is on the avoid list, the delivery falls on a home day, the rate does not cover the carrier’s cost, and the haul is too long.',
          '**Warnings never block booking.** You decide.',
          '**Walk-away rate** is the lowest total rate that still works for this carrier, with the rate per mile next to it. **Based on** tells you where it comes from: the carrier’s minimum rate per loaded mile, or its cost per mile including deadhead. The higher of the two is used. **This rate** shows how far the load’s rate is below or above it.',
          '**Your lane history (90 days)** shows the average, lowest and highest rate per mile of your own loads between the same two states, and how many loads that is.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '03-load-check.jpg', 688, 1594, 'The Load check panel with the rule labels, seven amber warnings, the line that warnings never block booking, the Walk-away rate box and the lane history box marked') },
        { p: 'Use the walk-away rate when you negotiate with the broker: below that number the load does not fit this carrier. Other warnings you may see are a trailer length that does not match, a hazmat load for a carrier that is not set up for hazmat, a load that needs a TWIC card or team drivers the carrier does not have, a pickup on a home day, and a haul that is shorter than the carrier’s minimum.' },
        { note: 'The lane history comes from your own loads only. It is not a market rate. If a rate is far above the highest rate you have seen on that lane, the panel adds a note to verify the broker before you dispatch.' },
      ],
    },
    {
      title: 'Save the load',
      body: [
        { p: 'Fix what you can, for example by asking the broker for a better rate. Then click **Save load** at the bottom of the form. You can save with warnings.' },
        { ol: [
          'A message tells you how many warnings were saved with the load.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '04-saved-toast.jpg', 904, 456, 'The messages after saving: Load saved, and 7 carrier-rules warnings saved with the load, they never block booking') },
      ],
    },
    {
      title: 'Find loads with warnings on the Loads page',
      body: [
        { ol: [
          'A small amber triangle with a number sits next to the lane of a load that has warnings nobody has acknowledged yet. Hold the mouse over it to read the warnings.',
          'Click the row to open the load.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '05-loads-list.jpg', 1280, 256, 'The Loads list with the amber warning triangle and its count marked next to the lane of a booked load') },
      ],
    },
    {
      title: 'Acknowledge the warnings',
      body: [
        { p: 'Acknowledging means: I saw the warnings and the carrier is fine with this load.' },
        { ol: [
          'The open load shows a label with the number of rule warnings.',
          'The **Load check** on the **Overview** tab lists them again.',
          'Click **Acknowledge saved warnings** under the check. The button shows the number of warnings.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '06-saved-load.jpg', 1280, 1230, 'A saved load with the rule warnings label, the list of warnings in the Load check and the Acknowledge 7 saved warnings button marked') },
        { p: 'After that:' },
        { ol: [
          'The label turns grey and says **acknowledged**.',
          'A line under the check shows who acknowledged the warnings and when.',
        ] },
        { img: img('how-to-check-a-load-against-carrier-rules', '07-acknowledged.jpg', 1280, 1230, 'The same load after acknowledging, with the grey acknowledged label and the line that shows who acknowledged the warnings and when marked') },
        { p: 'The amber triangle also disappears from the Loads list.' },
      ],
    },
  ],
  goodToKnow: [
    'A warning never blocks saving or booking a load.',
    'The check also runs in **Edit load**. If you change a load and the set of warnings changes, the acknowledgement is cleared and the triangle comes back.',
    'A rule you left blank on the customer is not checked.',
    'If the carrier has no rules saved at all, the panel says so and points you to the customer page.',
    'The walk-away rate needs the carrier’s **Minimum rate per loaded mile** or **Cost per mile**, and the miles of the load.',
  ],
  related: ['how-to-set-carrier-rates-and-rules', 'how-to-use-customers', 'how-to-use-loads', 'how-to-use-the-rate-calculator'],
};

export const ARTICLES = [OPPORTUNITIES, AGREEMENT, RULES, FACTORING, DOCUMENTS, STATEMENTS, CUSTOMERS, LOADCHECK];
