# Help Center plan

Status: step 1 (inventory). Nothing is built yet. Review this before any article is written.

Branch: `help-center`. Inventory taken from the code at commit 98e003d.

How to read this file:

- Each sidebar item has an **Options** list (what a customer can use on that page) and a **Planned articles** list.
- UI labels are quoted as the app shows them.
- **Gating** says what depends on a plan, role, work area or feature flag.
- **Live data** says what differs between the local demo and production, and so needs a fixture for screenshots.
- **To check** lists what the inventory could not confirm. Each is checked against the code again when its article is written, or left out and reported.

<!-- SECTIONS BELOW ARE ADDED GROUP BY GROUP -->

## Dashboard

Route `/app`. Files: `client/src/pages/dashboard/Dashboard.jsx`, `client/src/components/tour/GettingStarted.jsx`, `server/src/routes/dashboard.js`.

### Options

- **Masthead:** date, greeting, "{Your|Team} numbers for the last {range} days".
  - **Scope** select: "Just me" / "Team". Only for people who may see team data.
  - **Date range** select: "Last 7 days" / "Last 30 days" (default) / "Last 90 days".
- **Welcome block** (only when the account has no carriers): "Your desk is set up. Start with the first carrier".
  - Links: "Import a CSV", "search for a carrier".
  - Three stops: "Open lead generator", "See the dialer", "Set up a sequence".
- **Getting started** card: "{done} of 7 done", **Take the tour**, **Hide**.
  - Steps: "Choose how you call", "Connect your mailbox", "Create a sequence", "Generate your first leads", "Start the power dialer", "Install the Chrome extension", "Add a truck to the fleet map".
  - Each step ticks itself from real data. The card goes away when all are done.
- **Stat cards** (each opens its page): "Calls made", "New leads", "Active opportunities", "Signed customers".
- **Second strip:** "Due in sequence today", "Pending follow-ups" (overdue count in red), "Emails sent", "Lead to customer".
- **Cards:** "Calls and new leads" chart, "Pipeline" ("Open board"), "Today's sequence" ("Call queue"), "Upcoming follow-ups" ("All"), "Call outcomes", "Recent activity", "Recent customers" ("All").
- **Empty states:** "Nothing due today", "No follow-ups scheduled", "No calls logged yet", "No activity yet", "No customers yet".
- **Automatic:** numbers refresh at most every 30 seconds. Days follow the user's time zone (default America/Chicago). "Emails sent" counts only mail the provider accepted.

### Gating

- **Scope** shows only for a team owner or manager, or a member allowed to see team data.
- No plan gate.

### Live data

None. The demo copy needs calls, emails, follow-ups, enrollments and customers inside the date range.

### Planned articles

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-the-dashboard` | How to use the Dashboard | about 8 |

### To check

- What **Take the tour** shows (the `welcome` tour).
- Chart hover behaviour (`ActivityChart.jsx`).

## Leads

### Lead generator

Route `/app/lead-generator` (Sales work area). Files: `client/src/pages/carriers/LeadGenerator.jsx`, `client/src/components/carriers/LeadFilters.jsx`, `LeadScore.jsx`, `EnrollModal.jsx`, `FmcsaProfile.jsx`; `server/src/routes/leadGenerators.js`, `server/src/services/leadgen.js`, `server/src/services/carriers/leadFilters.js`.

#### Options

- **New generator** button. Disabled at the plan's generator limit.
- **Usage card:** "Leads generated this month", "Generator profiles", plan line, **Upgrade**.
- **Generator card:**
  - Edit and Delete icons. Delete keeps the leads already created.
  - Summary rows: "Playbook", "Fleet", "Authority", "Cargo", "Requires", "Each run", "List", "Sequence".
  - Last run badge: "Completed" / "Plan limit" / "All matches checked" / "Failed", or "Not run yet".
  - Schedule switch ("Runs daily|weekly" or "Manual") and **Run now**.
- **New lead generator** modal:
  - **Start from a playbook:** nine playbooks ("New MC launch", "Broker-ready 90–180 days", "Owner-operators by equipment", "Underused trucks", "Growing small fleets", "Reefer specialists", "Flatbed specialists", "Hotshot / box truck", "All active small carriers").
  - **Name**, **States** (up to 15), **Cargo hauled** (up to 12).
  - **Fleet from** / **Fleet up to**, **Authority older than** / **Authority newer than**.
  - Checkboxes: "Has a phone number", "Has an email", "Has MC authority", "Active authority only (FMCSA licensing)".
  - **More filters**, seven groups: "Location", "Operation", "Size and equipment", "Authority and safety", "Contact quality", "Authenticity", "Insurer".
  - Delivery: **Leads per run** (10 to 200), **Minimum lead score**, **Pipeline stage** (Lead / Prospecting), **Add to prospect list**, **Enroll in sequence**.
  - **Run on a schedule:** "Daily" / "Weekly".
  - Footer: **Preview matches**, **Cancel**, **Create generator** / **Save**.
- **Preview panel:** table of new matches with a **Check** button per row. A preview saves nothing.
- **Run result** modal "{n} new leads": counts, table, **Enroll these {n} leads**, **Open call queue**, **Done**.
- **Run history** card: last 50 runs.
- **Empty state:** "No generators yet", **Create your first generator**.
- **Automatic on each run:**
  - Reads the public FMCSA Census. Skips carriers already in the CRM, with a teammate, on do-not-contact lists, without active authority, or below the minimum score.
  - Creates each lead with a score, a tier (A, B or C) and a priority.
  - Adds the leads to the chosen list and sequence, and runs "carrier created" automations.
  - A scheduled run sends an in-app notification. It never places calls.
  - The next run continues where the last one stopped. Changing the filters starts again from the top.

#### Gating

- Sales work area.
- Plan limits: number of generators, generated leads per month, total carriers.
- **Run on a schedule** needs a paid plan.
- Only active sequences can be chosen.

#### Live data

FMCSA Census, FMCSA licensing and (when an admin has set the key) FMCSA QCMobile. Fixtures needed for preview and run.

### Find carriers

Route `/app/discover` (Sales work area). Files: `client/src/pages/carriers/Discover.jsx`, `client/src/components/carriers/SaveAndCall.jsx`, `saveLeads.js`; `server/src/routes/discovery.js`, `server/src/services/carriers/saveCensus.js`.

#### Options

- **Search the census** card: "State", "City", "Company name contains", "USDOT", "MC", "Trucks min", "Trucks max", "Registered ≥ months ago", "Registered ≤ months ago".
  - **Order:** "Newest registrations first" / "Best leads first (each page)" / "USDOT number".
  - Checkboxes: "Active authority only", "Has MC number (for-hire)", "Has email on file".
  - **Lead filters** (the same seven groups as the Lead generator).
  - **Find leads** button. A search needs at least a state, city, name, USDOT or MC.
- **Quick lookup** card: "USDOT or MC-123456", **Look up**, then **Save to my list** or **Open in CRM**.
- **Results** table: tier, carrier, phone, email, location, trucks, equipment, authority, registered, **Check**.
  - Clicking a phone number saves the carrier first, then calls with the user's calling app.
  - 50 per page, **Previous** / **Next**.
- **Bulk actions:** tick rows, choose **Add to sequence**, then **Save {n} to my list** or **Save {n} and add to sequence**. A banner offers **Start** (opens the dialer).
- **Confirm dialogs:** "Teammates already have some of these", "Authority is not active", "Operating authority not verified" (**Save anyway**).
- **Empty states:** "Search live FMCSA data", "No carriers match".
- **Automatic on save:** the server reads the record from FMCSA again, removes duplicates by USDOT and MC, checks authority again, scores the lead, runs "carrier created" automations and enrolls in the chosen sequence.

#### Gating

- Sales work area.
- Plan limits: leads saved per day, total carriers.

#### Live data

FMCSA Census and licensing on every search, lookup and save. Fixtures needed.

### Carrier check

Route `/app/carrier-check`. Files: `client/src/pages/carriers/CarrierCheck.jsx`, `client/src/components/carriers/FmcsaProfile.jsx`, `FmcsaInspections.jsx`, `vetting.js`; `server/src/routes/carrierProfile.js`.

#### Options

- Tabs: **Search** / **Bulk check**.
- **Search:** "USDOT, MC number, company name, phone or email", **Check carrier**. One exact match opens the profile. Otherwise a list of up to 25 results.
- **Profile:**
  - Jump links: "Summary", "Authority", "Insurance", "Safety", "Inspections", "Company", "Fleet", "Related", "Sources".
  - Header badges (authority, allowed to operate, safety rating), **Save as lead** / **Open in my list**, **Refresh**.
  - Verdict: "Do not book" / "Review before booking" / "Checking" / "No red flags".
  - Checklist: "Operating authority", "Insurance", "Safety rating", "Inspections and crashes", "Identity and contact".
  - Sections: Authority, Insurance, Safety rating, Inspections and crashes, Company and contact, Operation and cargo, Fleet and equipment, Drivers and mileage, Compliance, Related carriers, Sources (**SAFER snapshot**).
- **Bulk check:** paste up to 25 USDOT or MC numbers, **Check {n} carriers**, results table with **Check** per row.
- **Empty states:** "Check a carrier", "No carrier found".
- **Automatic:** 30 new profile lookups per user per minute. Search results are kept for 10 minutes.

#### Gating

- No work area or plan gate for searching. **Save as lead** counts against the plan's daily and total limits.
- BASIC percentiles and the live "Allowed to operate" line need the FMCSA key set by an admin.

#### Live data

Up to 15 FMCSA sources per profile, plus NHTSA VIN decoding. Fixtures needed.

### Planned articles (Leads, part 1)

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-the-lead-generator` | How to use the Lead generator | about 10 |
| `how-to-choose-lead-filters` | How to choose lead filters and playbooks | about 6 |
| `how-to-read-the-lead-score` | How to read the lead score and tiers | about 3 |
| `how-to-find-carriers` | How to use Find carriers | about 9 |
| `how-to-use-carrier-check` | How to use Carrier check | about 9 |
| `how-to-bulk-check-carriers` | How to check many carriers at once | about 3 |

### To check (Leads, part 1)

- When scheduled runs happen (the scheduler interval and time of day).
- The signal chip labels (`leadSignals.js`).
- The reasons behind each checklist verdict in Carrier check (server profile services).
- How Carrier check tells a phone from a name or a number (`carrierCheck.js`).
- Plan limits are stored in the database and an admin can change them. Articles will say "your plan's limit" and point to **Billing**, not print numbers, unless you confirm the production numbers.

## Outreach

### Email

Route `/app/email` (`?tab=`). Files: `client/src/pages/email/EmailCenter.jsx`, `client/src/components/email/ComposeModal.jsx`, `ConnectMailbox.jsx`, `ImapSettings.jsx`, `ReviewQueue.jsx`, `MailingAddressField.jsx`, `client/src/components/templates/TemplatePicker.jsx`; `server/src/routes/email.js`, `server/src/services/email/*`, `server/src/jobs/scheduler.js`, `server/src/jobs/extra/imap.js`.

#### Options

- **Stat cards:** "Mailboxes connected", "Sent today", "Scheduled", "Daily limit".
- **Tabs:** "Compose", "Needs approval", "Sent", "Replies", "Scheduled", "Drafts", "Failed", "Templates", "Mailboxes", "Suppression", "Signature".
- **Compose:**
  - "From", "To", **Insert template** (picker with search, categories and arrow-key selection), "Write" / "Preview", "Subject", "Message".
  - Buttons: **Send now**, **Schedule…** ("Send at (your local time)"), **Save draft**, **Preview**, **AI draft** (Purpose, Tone, Notes for the AI, **Generate draft**).
  - Warnings for merge fields that are misspelled or have no value. Confirm "Some merge fields are not filled".
- **Needs approval:** tick rows, **Approve selected (n)**. **Review** opens "Review email" with **Reject** and **Approve & send**. Status badges: "Sequence ended", "Needs writing", "Check figures", "Ready".
- **Sent / Replies / Scheduled / Drafts / Failed:** search "Search subject or recipient". Row actions **Edit**, **Cancel**, **Retry**, delete. The message view has **Mark replied**.
- **Templates tab:** **Template library**, **New template**.
- **Mailboxes:**
  - **Connect mailbox**: "Continue with Google", "Continue with Microsoft", "Other provider".
  - App password or SMTP presets: Gmail, Outlook / Microsoft 365, Yahoo Mail, AOL Mail, Zoho Mail, iCloud Mail, Hostinger email, GoDaddy Workspace email, Fastmail, Other SMTP server.
  - SMTP form: "Email address", app password, "Sender name", "Label", "Server and sending settings", **Detect replies and bounces**, **Test connection**, **Connect mailbox**.
  - Mailbox card: status, "Sent today", "Between sends", "Last send", reply detection row (**Settings** / **Set up** / **Why**), **Default sender**, **Send test**, **Limits** ("Sending limits": "Daily limit", "Cooldown between sends (seconds)"), **Disconnect** / **Remove**, **Reconnect**.
- **Suppression:** "Do-not-email list": add an address, search, remove. Reasons: Manual / Unsubscribed / Bounced.
- **Signature:** "Email signature", "Mailing address".
- **Automatic:**
  - Every email gets the mailing address, an unsubscribe link and one-click unsubscribe headers.
  - Scheduled mail goes out from a background loop, inside the mailbox's daily limit and cooldown and the plan's daily limit. Up to 3 attempts, then "Failed".
  - An unsubscribe click adds the address to the list, cancels scheduled mail to it and stops its sequences.
  - A detected reply marks the email replied, stops that carrier's sequences, creates a follow-up and notifies the user. A bounce adds the address to the do-not-email list.

#### Gating

- Plan: daily email limit.
- Google sign-in mailboxes send one-to-one email only. Sequences, bulk email and truck posts need an SMTP or Outlook mailbox (shown in the app at `EmailCenter.jsx:343`).

#### Live data

- Google and Microsoft sign-in need admin-set OAuth keys. Fixture `/api/email/connect-options` for screenshots.
- SMTP test and send, reply detection and **AI draft** need real services. Seed rows for "Replies", "Needs approval" and the badges.

### Templates

Route `/app/templates` (`?tab=email|sms`). Files: `client/src/pages/templates/Templates.jsx`, `TemplateEditor.jsx`; `server/src/routes/templates.js`, `server/src/services/email/render.js`.

#### Options

- Tabs: **Email**, **Text messages**.
- Buttons: **Add starter templates** (21 email, 15 text), **New email template** / **New text template**.
- Filters: search, category (Carrier, Broker, Driver, Follow-up, Other), sort ("Most used", "Recently used", "Name").
- Card icons: Edit, Duplicate, Delete (warns when sequence steps use the template).
- Editor: "Edit" / "Preview", "Name", "Category", "Subject", "Message", merge field chips in four groups ("Carrier or broker", "You", "Load", "Invoice"), preview with "Sample data" or "A carrier".
- Text templates: limit 1000 characters. The app never sends texts. It copies the text and opens Google Voice or the messaging app.

#### Gating

500 templates per user per channel. No plan limit.

### Automations

Route `/app/automations` (Sales work area). Files: `client/src/pages/email/Automations.jsx`; `server/src/routes/automations.js`, `server/src/services/automation.js`.

#### Options

- **New automation** modal:
  - **When:** "A carrier is added", "A carrier moves to stage", "A call is logged with outcome".
  - **Then:** "Create a follow-up", "Enroll in sequence", "Move to stage", "Add tag", "Notify me".
  - **Active** switch and a plain-sentence preview of the rule.
- List: on/off switch, "Name", "Rule", "Runs", "Last run", edit, delete.
- Empty state: "No automations yet".
- **Automatic:** a rule runs at the moment of the event. Each run adds a line to the carrier's activity.

#### Gating

- Permission `automation.use`. The "Standard User" role does not have it.
- Sales work area.
- Plan: number of automations.

### AI dispatcher

Routes `/app/ai` and `/app/ai/knowledge`. Files: `client/src/pages/ai/AiDispatcher.jsx`, `KnowledgeBase.jsx`, `aiErrors.js`, `client/src/pages/account/Settings.jsx` (AI tab); `server/src/routes/ai.js`, `aiSettings.js`, `server/src/services/ai/*`.

#### Options

- Header badge: "Using your own key" or "Using DispatchDesk AI · n of m this month". Button **Knowledge base (n)**.
- Tabs: "Chat", "Email drafts", "Call scripts", "Objections", "Load analysis".
- **Chat:** "Conversations" list with **New**, suggested questions, switches "Knowledge base" and "Web research", **Send** (Enter sends, Shift+Enter adds a line), source chips, **Copy**.
- **Email drafts:** "Purpose", "Tone", "Details", **Draft email**, **Open composer**.
- **Call scripts:** "Scenario", "Notes", **Generate script**.
- **Objections:** "What did the carrier say?", **Get responses**.
- **Load analysis:** origin, destination, equipment, rate, miles, deadhead, MPG, diesel, fee, **Analyze load**. The numbers are calculated exactly. The commentary is written by AI.
- **Knowledge base:** "Add a document" (PDF, TXT, Markdown or CSV, up to 20 MB), **Upload & index**, reprocess, delete.
- **Settings → AI:** "Provider", "Model", "Base URL", "API key", **Save**, **Test**, **Remove**.
- "AI is off" state when no provider is connected.

#### Gating

- With the user's own key, AI calls do not count against the plan. Otherwise the plan's monthly AI limit applies.
- Sharing a knowledge document with everyone is admin only.

#### Live data

All AI answers need a provider. Fixtures needed for `/api/ai/status` and each tool.

### Planned articles (Outreach)

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-email` | How to use Email | about 10 |
| `how-to-connect-your-mailbox` | How to connect your mailbox (cross-cutting) | about 7 |
| `how-to-detect-replies-and-bounces` | How to detect replies and bounces | about 4 |
| `how-to-approve-ai-written-emails` | How to approve AI-written emails | about 4 |
| `how-to-manage-your-do-not-email-list` | How to manage unsubscribes and your do-not-email list | about 4 |
| `how-to-use-templates` | How to use Templates | about 8 |
| `how-to-use-merge-fields` | How to use merge fields | about 3 |
| `how-to-use-automations` | How to use Automations | about 7 |
| `how-to-use-the-ai-dispatcher` | How to use the AI dispatcher | about 10 |
| `how-to-use-the-knowledge-base` | How to use the knowledge base | about 4 |
| `how-to-add-your-own-ai-key` | How to add your own AI key | about 4 |

### To check (Outreach)

- **Reply detection on Microsoft sign-in mailboxes.** The brief says replies and bounces are detected only for app-password mailboxes. The code also has a "Turn on with Microsoft" path (`ImapSettings.jsx:63-76`, Microsoft Graph `Mail.Read`), while the connect dialog still says sign-in connections can only send (`ConnectMailbox.jsx:65`). Needs your decision. See "Decisions".
- Where a customer starts a bulk email (the server route exists; the screen is likely the Carrier list).
- Whether a CSV import triggers "A carrier is added" automations.

## Build notes

How the help pages will be built, following what the site already does.

### Content

- One plain data file, `server/src/content/helpArticles.js`, with no imports. The server reads it for SEO and the sitemap, and the client bundles it for rendering. This is how the feature and solution pages work.
- The file must also be named in `Dockerfile:15` and `client/vite.config.js:16`. Without the Dockerfile line the production build fails.
- Article shape: slug, group, title, description, updated date, intro, steps (heading, text, image with src, alt, width and height), good to know, related slugs, matching feature page, app path.

### Routes and pages

- `/help` and `/help/:slug` inside `PublicLayout`. An unknown slug shows the normal not-found page and gets a 404 with noindex from the server.
- Reuse: `Breadcrumbs.jsx`, the numbered-step and card styles from `FeaturePage.jsx` and `SolutionPage.jsx`, `.blog-body` for images, and `CtaBand`. No previous/next component exists yet, so one is built from the card styles.
- Crawler HTML in `server/src/content/helpHtml.js`, like `featureHtml.js`.

### SEO

- New entries in `PAGES` in `server/src/lib/seo.js`: the hub and one per article, each with title, description, first screenshot as `og:image` (JPEG), sitemap row, and JSON-LD (BreadcrumbList and TechArticle). The canonical is added automatically.
- Small change to `seo.js:121-122` so `og:image:width` and `og:image:height` can be set per page. Today they are fixed at 1200×630.
- Meta tags only show on a built client served by Express. The Vite dev server shows the static head. The local review URL will be the Express one.

### Images

- `client/public/img/help/<slug>/NN-name.jpg`. Vite copies `client/public` unchanged, Express serves it with a one-hour cache, and the Dockerfile already copies the folder.
- Every image tag gets its real width and height.

### Links

- Footer "Learn" group: "Help center". Header: see "Decisions".
- App user menu: "Help" after "Take the tour". `PageHeader` gets an optional `help` prop that shows a "?" link.

### Tests

- New `server/tests/help.test.js`, modelled on `solutions.test.js`: status, title, canonical, og:image, JSON-LD types, sitemap, one `<h1>`, every image file exists, related slugs exist, unknown slug is 404.
- New `client/src/pages/public/HelpArticle.test.jsx`.
- Add `help` to the reserved top-level names in `solutions.test.js:35`.

### Screenshots

- Tools from the Sequences guide are reused, split into a shared library plus one shot file per article. Ports and login move to environment variables. `annotate.py` becomes data-driven and writes to `client/public/img/help/<slug>/`.
- Demo copy: `tutorial-demo.db` with its `-wal` and `-shm` files, copied to a temp folder with nothing running on the original, then `npx prisma migrate deploy` on the copy.
- The tutorial seed scripts (`demo/db.mjs`, `seed-plan.mjs`, `story.mjs`) point at the original database. They are not run as they are. Their logic is copied with the database path as an argument.
- API on port 3199 and Vite on 5199. Port 5173 is in use by another process and is left alone.
- Playwright 1.65 (from `e2e/`) and Pillow are installed.
- Map screens (Fleet map, Market) need map tiles. See "Decisions".

## Sales

Shared by these pages: Prospecting, Power dialer, Call scripts, Sequences and Opportunities are in the Sales work area. Pipeline, Follow-ups and Customers are open to every member. None has a plan gate except the number of sequences and the daily email limit.

### Pipeline

Route `/app/pipeline`. Files: `client/src/pages/carriers/Pipeline.jsx`, `client/src/components/carriers/shared.jsx`; `server/src/routes/pipeline.js`, `server/src/services/pipeline.js`.

- Views: **Board** / **Table** (remembered).
- Filters: search "Filter by name, MC, DOT…" (applies on Enter), scope "My pipeline" / "Team", checkbox "Show archived".
- Board columns: "All Leads", "Prospecting", "Sequence", "Opportunities", "Trials", "Customers", and "Archived" when shown.
- Card: name, MC, state, trucks, click-to-call phone, estimated value, tags, "Hot" / "High priority". Drag to move, or use the "⋯" menu ("Move to").
- "View all {n}" when a column has more than 40 cards.
- Table view: inline **Stage** select per row.
- **Automatic on a move:** Opportunities or Trials creates an opportunity. Customers creates the customer record and puts the carrier on the fleet map. Archived stops its sequences. "Stage changed" automations run.

### Prospecting

Route `/app/prospecting`. Files: `client/src/pages/prospecting/Prospecting.jsx`, `client/src/components/carriers/LogCallModal.jsx`, `TextLogModal.jsx`; `server/src/routes/prospecting.js`, `server/src/services/calls.js`.

- **Start dialer** button.
- Tabs: **Today's calls** / **Prospect lists**.
- **Today's calls:**
  - Stat cards: "Due today", "Overdue", "Callable right now", "Calls logged today".
  - Filters: prospect list select, "Include hot leads".
  - Row: carrier, badges, reason (sequence step, follow-up or hot lead), local time, advice for the time window, phone.
  - Row actions: **Log call**, **Text**, **Email**, **Mark task done** / **Mark done**.
  - Empty state: "Your call list is clear".
- **Log call** modal: ten outcomes, "Notes", "Duration (minutes)", "Follow up at", "Schedule an automatic follow-up", "Also move the carrier to Archived", **Save call**.
- **Text** modal: templates, message, **Copy**, **Open messaging app** / **Open Google Voice**, **Log only**. Nothing is sent from DispatchDesk.
- **Prospect lists:** **New list**, rename, delete, **Add from carrier list**, per-row **Log call** and remove. Lists belong to one user.
- **Automatic:** the list holds call, text and task steps due today, pending follow-ups due today, and up to 25 hot leads. It refreshes every two minutes.

### Power dialer

Route `/app/dialer` (`?sequenceId=`, `?listId=`). Files: `client/src/pages/calling/PowerDialer.jsx`, `client/src/components/calling/*`; `server/src/routes/telephony.js`, `server/src/services/telephony/providers.js`, `server/src/services/calls.js`, `server/src/services/sequenceEngine.js`.

- Header buttons: **Chrome extension**, **Calling setup**.
- **Who to work:** "Today's call queue", "Sequence: {name}", "List: {name}". For a sequence: "Include later steps".
- **Session** card: counts, **Dial with** chips ("Google Voice", "8x8 Work", "RingCentral app", "Dialpad app", "Phone app", "More…"), **Start**.
- **Session screen:**
  - Progress and **End session**.
  - Carrier card with local time and sequence step. **Mark replied**.
  - **Call {phone}**. **Hang up** for Twilio calls.
  - **Outcome** card: ten outcomes, "Notes", **Next follow-up** chips ("Automatic", "Next business day 9 AM", "In 2 business days", "Next Monday 9 AM", "Pick a time", "None"), **Skip**, **Save and next**.
  - Step cards for sequence work: **Send email**, **Text message**, **Task**, each with "Leave on schedule" and a skip.
  - **Script** and **History** cards.
- **Session finished** summary: **New session**, **Review follow-ups**.
- A session resumes in the same browser tab for up to 12 hours.
- **Shortcuts:** C call, S skip, Ctrl+Enter save, 1 No answer, 2 Busy, 3 Voicemail, 4 Interested, 5 Not interested, 6 Call back, 7 Follow up, 8 Converted, 9 Wrong number, 0 Do not call.
- **What each outcome does** (from `calls.js` and `sequenceEngine.js`):
  - No answer, Busy, Voicemail, Call back, Follow up: a call follow-up is set, and the sequence moves to its next step.
  - Interested: the carrier moves to Opportunities (from All Leads, Prospecting or Sequence) and its sequences end.
  - Not interested: sequences stop and the tag "Not interested" is added.
  - Converted: the carrier becomes a customer.
  - Wrong number: sequences with calls or texts left stop.
  - Do not call: do-not-call is turned on, sequences stop and pending call and text follow-ups are canceled.
- **Calls start only from the user:** the **Call** button or the C key. Nothing dials on its own. Do-not-call carriers are blocked on the server. A confirm shows outside 8 AM to 7 PM on weekdays in the carrier's time.

Live data: the Twilio bridge, live call status and **Hang up** need real Twilio credentials. Window texts depend on the clock. Fixtures needed.

### Call scripts

Route `/app/call-scripts`. Files: `client/src/pages/calling/CallScripts.jsx`; `server/src/routes/callScripts.js`.

- Buttons: **Add starter scripts** (seven scripts), **New script**.
- List grouped by category: Cold Call, Follow Up, Voicemail, Objection, Onboarding, Broker.
- Editor: "Edit" / "Preview", "Name", "Category", **Insert field** chips, script text (Markdown), **Duplicate**, **Delete**, **Save script**.
- Scripts show in the Power dialer's **Script** card, filled in from the carrier on screen. Scripts belong to one user.

### Sequences

Routes `/app/sequences`, `/app/sequences/:id`. Files: `client/src/pages/prospecting/Sequences.jsx`, `SequenceEditor.jsx`; `server/src/routes/sequences.js`, `server/src/services/sequenceEngine.js`, `server/src/jobs/scheduler.js`, `server/src/jobs/extra/ai-sequence-email.js`.

- List: **New sequence**, cards with step chips, counts and **Start**. Empty state "No sequences yet".
- Editor tabs: **Steps & settings** / **Enrollments**.
- **Settings:** "Name", "Max emails per day", "Description", "Active (new enrollments allowed, steps run)", "Respect business hours in the carrier's time zone", "Skip weekends", "Window start (local hour)", "Window end (local hour)".
- **Steps:** **Add step**, "Day", "Type" (Call / Email / Text / Task), move up, move down, remove. 1 to 30 steps.
  - Email step: **Written by** "Template" / "AI writes and sends" / "AI writes, I approve", "What should this email say", **Preview for a carrier**, "Template" or "Fallback template", "Subject", "Body".
  - Text step: "Text message". Call step: "Call notes / script reminder". Task step: "Task instructions".
- **Create sequence** / **Save changes**. Saving a running sequence asks first.
- **Enrollments:** email counts, **Enroll carriers** (up to 50 at a time), status filter (Active / Paused / Completed / Stopped), row buttons **Step done**, **Pause**, **Resume**, **Stop**.
- **Delete** and **Start** in the header.
- **Automatic:**
  - Enrolling moves a carrier in All Leads or Prospecting to the Sequence stage.
  - A step is due on its day, inside the window, in the carrier's time zone.
  - Email steps send on their own when a mailbox is connected, the carrier has an email and is not on the do-not-email list. Without a mailbox the step waits and the user is notified.
  - A sequence stops on: reply, bounce, unsubscribe, archive, inactive FMCSA authority, a rejected AI email, do-not-call, not interested, or **Stop**.

Gating: creating and editing needs the `automation.use` permission (every normal signup has it). Plan: number of sequences, daily emails, monthly AI messages (unless the user's own AI key is used).

### Follow-ups

Route `/app/follow-ups` (`?view=`). Files: `client/src/pages/prospecting/FollowUps.jsx`, `client/src/components/followups/*`; `server/src/routes/followups.js`.

- **New follow-up** (shortcut N): "Carrier", "Type" (Call / Email / Text / Task / Meeting), "When" presets and date-time with "Carrier time" / "My time", "Repeat", "Remind me", "Priority", "Title", "Note", **Schedule follow-up**.
- Tabs: "Overdue", "Today", "Upcoming", "Done". Layout **List** / **Week**.
- Filters: search (shortcut /), "Type", "Priority", "Scope" ("Mine" / "Team"), **Clear**.
- Row actions: **Call**, email, text, **Done** (outcome chips and note), snooze menu, **Edit**, **Reschedule**, **Delete**.
- **Bulk actions:** "Mark done", "Snooze", "Reschedule", "Priority", "Delete".
- **Automatic:** logging a call completes that carrier's due call follow-ups. A no-answer call schedules a call-back. A repeating follow-up schedules the next one when marked done. Reminders arrive as in-app notifications.

### Opportunities

Route `/app/opportunities`. Files: `client/src/pages/deals/Opportunities.jsx`, `client/src/components/deals/OpportunityModal.jsx`, `client/src/components/onboarding/OnboardingLinkModal.jsx`; `server/src/routes/opportunities.js`.

- **New opportunity:** "Carrier", "Estimated monthly value ($)", "Dispatch fee (%)", "Probability (%)", "Next follow-up", "Notes".
- Stat cards: "Active opportunities", "Pipeline value / mo", "Weighted value / mo", "Win rate".
- Tabs: "Active", "Open", "Negotiating", "Trial", "Won", "Lost", "All". Search, sort (five options), scope.
- Detail modal: **Send agreement to sign**, **Request onboarding documents**, "Agreement links", "Stage", value fields, "Contact history", **Remove**, **Mark lost** (reason presets, "Also archive this carrier"), **Save**, **Convert to customer**.
- **Send agreement** modal: "Agreement title", "Agreement", "Dispatch fee (%)", "Link works for", "Documents to ask for", "Ask for permission to call and text", "Email it from my mailbox", **Create link**. The link is shown once.

### Customers

Routes `/app/customers`, `/app/customers/:id`. Files: `client/src/pages/deals/Customers.jsx`, `CustomerDetail.jsx`, `client/src/components/deals/StatementsPanel.jsx`, `FeePayments.jsx`, `FactoringCard.jsx`, `client/src/components/documents/DocumentsPanel.jsx`; `server/src/routes/customers.js`.

- List: tabs "All", "Active", "Paused", "Churned". Search, sort, scope. Columns include "FMCSA", "Paperwork", "Fee", "Hauled", "Gross", "Fees earned", "Avg RPM". A customer appears when a carrier reaches the Customers stage.
- Detail header: **Call**, **Email**, **Carrier profile**, **Add load**. Stat cards.
- Tabs: "Overview", "Statements", "Documents", "Loads", "Activity".
- **Overview:** "Rates, terms and rules" (status, fee, home base, carrier rules), "Factoring", "Preferred lanes", "Paperwork checklist" (**Request missing documents**), "FMCSA watch", "Company", "Brokers worked with", "Danger zone" (**Remove customer**).
- **Statements:** "Weekly statements" (**Payment**, **View**, **Print**, **Email**), "Fee payments", "Carrier portal link" (**Create link**, **Turn off**, **Copy**).
- **Documents:** "Dispatch agreement" (**Send agreement**), upload with type and expiry, **Request documents**.

### Planned articles (Sales)

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-the-pipeline` | How to use the Pipeline | about 7 |
| `how-to-use-prospecting` | How to use Prospecting | about 9 |
| `how-to-build-prospect-lists` | How to build and call a prospect list | about 5 |
| `how-to-use-the-power-dialer` | How to use the Power dialer | about 11 |
| `how-to-log-call-outcomes` | How to log call outcomes and what each one does | about 4 |
| `how-to-use-call-scripts` | How to use Call scripts | about 7 |
| `how-to-use-sequences` | How to use Sequences (the sample article) | 10, from the reference guide |
| `how-to-write-sequence-emails-with-ai` | How to write sequence emails with AI | about 5 |
| `how-to-enroll-carriers-in-a-sequence` | How to enroll carriers in a sequence | about 5 |
| `how-to-use-follow-ups` | How to use Follow-ups | about 10 |
| `how-to-use-opportunities` | How to use Opportunities | about 8 |
| `how-to-send-a-dispatch-agreement` | How to send a dispatch agreement to sign | about 5 |
| `how-to-use-customers` | How to use Customers | about 10 |
| `how-to-set-carrier-rates-and-rules` | How to set a carrier's rates, terms and rules | about 4 |
| `how-to-send-weekly-statements` | How to send weekly statements and record fee payments | about 6 |
| `how-to-manage-carrier-documents` | How to manage carrier documents | about 5 |
| `how-to-set-up-factoring-for-a-carrier` | How to set up factoring for a carrier | about 4 |

### To check (Sales)

- In the dialer, a text or email follow-up from "Today's call queue" is shown as a call. Saving the call may leave that follow-up pending. Test on the demo before writing it.
- The app's hint for Call back and Follow up says "default: tomorrow". The server sets about 24 hours later, moved into 9 AM to 5 PM on a weekday. The article uses the server behaviour.
- The dialer shows the first script in category order. No screen sets a default script.
- Drag and drop on a phone or tablet (Pipeline).
- Changing script with unsaved changes drops them without a warning. The article will tell the reader to save first.

## Dispatch (part 2: Invoices to Dispatch tools)

All five pages are in the Dispatch work area. None has a plan gate. Email sends count against the plan's daily email limit.

### Invoices

Route `/app/invoices`. Files: `client/src/pages/invoices/Invoices.jsx`, `client/src/components/invoices/InvoiceEditor.jsx`, `InvoiceModals.jsx`; `server/src/routes/invoices.js`, `server/src/services/invoices/*`.

- Header: **Export CSV for QuickBooks**, **New invoice**.
- Stat cards: "Open receivables", "Past due", "Collected, last 30 days", "Drafts". "Aging (days since issued)" card.
- Tabs: "All", "Open", "Past due", "Drafts", "Paid", "Void". Search, kind ("Freight and fees", "Freight (to brokers)", "Dispatch fees (to carriers)"), scope.
- **New invoice** modal: "Find a delivered load", "Invoice" ("Freight, to the broker" / "Dispatch fee, to the carrier"), **Create draft**.
- Editor: line items (types Line haul, Detention, Lumper reimbursement, Layover, TONU, Dispatch fee, Other), "Bill to", "Bill-to email", "Due date", "Terms", "Remit to", "Notes on the invoice", reminder switch, payments list.
- Editor buttons: **Delete draft**, **Void**, **Print**, **Download PDF**, **Save**, **Mark sent**, **Record payment**, **Send to factoring**, **Email invoice** / **Email again**.
- **Email invoice** modal: "To", template, "Subject", "Message", "Attach from the load".
- **Record payment** modal: amount, date, "Method", "Reference". Factored invoices add "Type" (Payment, Advance from factoring, Reserve release, Factoring fee).
- **Send to factoring** modal: attachments (invoice PDF, rate con, BOL, POD), **Send packet**.
- **Invoice branding** is in Settings → Profile: logo upload (PNG or JPEG, up to 500 KB).
- **Automatic:** sending a freight invoice moves its load to invoiced. Full payment moves it to paid. Past-due invoices get in-app reminders at 0, 7, 15 and 30 days, and emails to the bill-to address when the switch is on.

### Reports

Route `/app/reports`. Files: `client/src/pages/reports/Reports.jsx`; `server/src/routes/reports.js`, `server/src/services/reports/*`.

- Header: scope ("Just me" / "Team"), date range ("This month", "Last month", "Last 90 days", "This year", "Custom range"). Checkbox "Include loads in transit".
- Tiles: "Gross", "Dispatch fees", "Loads delivered", "Average RPM" (always this month, compared with last month).
- Chart "Gross and profit by month" with totals.
- Tabs: "By carrier", "By broker", "By lane", "Broker payments". Sortable columns, **Export CSV**, **Past-due invoices**.
- Empty states: "No delivered loads in this range", "No invoices to brokers yet".

### Post trucks

Route `/app/truck-posts`. Files: `client/src/pages/leads/TruckPosts.jsx`, `client/src/components/carriers/ReloadIdeas.jsx`; `server/src/routes/truckPosts.js`.

- "Trucks" card: pick a truck (status badges).
- "What the email says about {truck}": "Empty in", "Available", "Equipment", "Target rate", "Preferred lanes", "Trailer and endorsements".
- "Message": **Default**, **Templates**, "Subject", "Message", insert-field chips.
- "Brokers": search, state, lane, last load. Tick up to 30 brokers. **Preview**.
- Preview modal: one email per broker, capacity line, "Also send to brokers that got this truck in the last 12 hours", **Queue emails**.
- "Reload ideas out of {City, ST}" and "Recent posts" cards.
- **Automatic:** emails are queued and go out in the background inside the mailbox's cooldown and daily limit.
- **Needs an SMTP or Outlook mailbox.** A Google sign-in mailbox cannot post trucks.

### Rate calculator

Route `/app/loads/calculator`. Files: `client/src/pages/dispatch/RateCalculator.jsx`, `client/src/components/dispatch/LoadForm.jsx`, `RateConImport.jsx`, `FitCard.jsx`, `BrokerVetting.jsx`.

- Header: **Reset**, **Save as load**.
- "Rate con or load details": **Choose file** (PDF, photo or text, read on the device), **Paste text**, **Fill in from text**. "Recognized" badges and a broker check.
- "Load details": lane, dates, "Total rate ($)", "Loaded miles", "Deadhead miles", equipment, weight, detention, "Fuel price ($/gal)", "Truck MPG", "Other costs ($)", "Dispatch fee (%)".
- Results: "Rate per mile", "Check against a carrier" (rules, walk-away rate, lane history), "Breakdown".
- Auto-fill into empty fields only: road miles, deadhead from the truck's last position, diesel price by region.

Live data: diesel price (EIA key), road miles and geocoding (outside services), broker check (FMCSA), scan reading. Fixtures needed.

### Dispatch tools

Route `/app/tools` (`?tool=`). File: `client/src/pages/tools/ToolsHub.jsx`.

Eleven tools, each showing its formula: "Rate per mile", "Compare loads", "Break-even rate", "Deadhead cost", "Trip fuel cost", "Detention", "Factoring cost", "Dispatcher earnings", "Time zone board", "Unit converter", "FMCSA lookup" (**Look up**, **Add to CRM**, **SAFER snapshot**). Button **Full rate calculator**.

### Planned articles (Dispatch, part 2)

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-invoices` | How to use Invoices | about 11 |
| `how-to-send-an-invoice-to-factoring` | How to send an invoice to a factoring company | about 4 |
| `how-to-add-your-logo-to-invoices` | How to add your logo to invoices | about 2 |
| `how-to-use-reports` | How to use Reports | about 9 |
| `how-to-post-trucks` | How to post trucks to brokers | about 9 |
| `how-to-use-the-rate-calculator` | How to use the Rate calculator | about 8 |
| `how-to-import-a-rate-confirmation` | How to import a rate confirmation | about 4 |
| `how-to-use-dispatch-tools` | How to use Dispatch tools | about 11 |

### To check (Dispatch, part 2)

- **Logo on invoices.** The editor tooltip says the logo prints on the invoice. The server prints it only on dispatch-fee invoices, because freight invoices go out in the carrier's name. The article will say exactly that.
- The CSV columns of the report export, and what "Last 90 days" includes.
- Whether the scan reader's files are bundled or downloaded.
- Which plan limits apply to **Add to CRM** in the FMCSA lookup.

## Cross-cutting facts

### Getting started

- Sign-up page "Create your account": "Full name", "Email", "Phone" (optional), "Password", terms checkbox, **Create account**. **Continue with Google** shows when an admin has set it up.
- The account is signed in straight away. A verification email is sent, and by default verifying is optional.
- The trial length and trial plan are settings (code defaults: 14 days, Pro). A partner link can give a longer trial.
- First run: the Welcome block and the "Getting started" checklist on the Dashboard, plus a guided tour on desktop.
- Shortest path to first carriers: **Find carriers**, search, **Save to my list**. Other paths: Lead generator, Import CSV, or "Add manually" from the Carrier list.

### Plans and billing

- Plans are rows in the database that an admin can edit. The code holds starting values only. Articles will not print prices or limits unless you confirm them. See "Decisions".
- When a trial ends with no plan, the account is read-only: viewing and exporting still work, and adding, calling and sending are blocked until a plan is chosen.
- Manual payment flow on the Billing page: **Pay for {Plan}**, a modal with the amount and a reference, the payment methods the admin has filled in ("Bank wire (SWIFT)", "USDT (crypto)", "Taptap Send"), then "Tell us you paid" (**I've paid**). The plan starts when the payment is confirmed and does not renew by itself.
- "Have a code?" with **Redeem**.

### Roles and work areas

- Team roles: Owner, Manager, Sales, Dispatcher.
- Two work areas: "Leads & sales" and "Dispatch". A manager turns them on per member on the Team page.
- Without Leads & sales, these are hidden: Lead generator, Find carriers, New authority, Import CSV, Prospecting, Power dialer, Call scripts, Sequences, Opportunities, Automations.
- Without Dispatch, these are hidden: Today, Brokers, Fleet map, Loads, Invoices, Reports, Post trucks, Rate calculator, Dispatch tools.
- Solo users, owners and managers see everything.

### Calling setup

- Providers: "Default phone app", "Google Voice", "8x8 Work", "RingCentral app", "Dialpad app", "Zoom Phone", "Microsoft Teams", "callto: link", "SIP softphone", "Custom link", "Twilio bridge (automatic logging)".
- Chosen in Settings → Calling, or in the Power dialer (**Dial with** chips and **Calling setup**).
- Four switches under "Automation around each call".
- A call starts only from the user's click on a call button, or the C key in the Power dialer. Texts are never sent by the app.
- The browser extension is installed unpacked from a zip downloaded on the **Browser extension** page, then connected with a token.

### Pages the dispatcher sends to others

- `/track/:token`: driver live-location link, made on the Fleet map. PIN on by default, locked to the first phone, and nothing is shared until the driver taps "Start sharing my location".
- `/t/:token`: read-only load tracking page for a broker, made on the Fleet map or Today. City-level position unless exact GPS is turned on.
- `/portal/:token`: a carrier's statements and load documents, made on the customer's Statements tab.
- `/onboard/:token`: agreement signing and document upload, made from the carrier page, an opportunity or the customer's Documents tab.
- `/carrier`: the carrier's own profile. The carrier signs in with a USDOT or MC number and an emailed code.

### Feature pages to link from

`lead-generator`, `carrier-check`, `power-dialer`, `sequences`, `follow-ups`, `email`, `pipeline`, `carrier-onboarding`, `loads-and-brokers`, `invoices`, `fleet-map`, `market-map`, `chrome-extension`, `ai-dispatcher`, `teams`, `dispatch-tools`. Each links to its main help article.

### Planned cross-cutting articles

| Slug | Title | Shots |
|---|---|---|
| `getting-started` | How to get started with DispatchDesk | about 8 |
| `how-to-connect-your-mailbox` | How to connect your mailbox | listed under Outreach |
| `how-to-set-up-calling` | How to set up calling | about 6 |
| `how-to-invite-your-team` | How to invite your team | listed under Grow |
| `plans-and-billing` | How plans and billing work | about 6 |

### To check (cross-cutting)

- The app's own copy disagrees in places. Articles follow the code, not the copy:
  - The extension page and the tour say outcome keys 1 to 8. The dialer has ten: 1 to 9 and 0.
  - The extension page says the provider is set "in Power dialer settings". It is set in Settings → Calling and in the dialer's **Calling setup**.
  - The verify-email page says "Resend verification email". The button is "Resend link".
- These are small app copy bugs. They are listed for you. They are not fixed in this work unless you ask.

## Leads (part 2: Carrier list to Import CSV)

### Carrier list

Route `/app/carriers`. Files: `client/src/pages/carriers/CarrierList.jsx`, `client/src/components/carriers/CarrierForm.jsx`, `EnrollModal.jsx`, `BulkEmailModal.jsx`; `server/src/routes/carriers.js`, `server/src/services/carriers/query.js`, `bulk.js`.

- Header: **Export CSV** (current filters and sort), **Import**, **Add carrier**.
- **Add carrier** modal: "Company name", "DBA name", "Phone", "USDOT number", "MC number", "Email", address fields, "Fleet size (power units)", "Drivers", "Authority status", "Authority date", "Priority", "Pipeline stage", "Equipment", "Contact name", "First note". Duplicate warning; "Add anyway (same phone only)".
- Filter bar: search "Search name, MC, DOT or phone" (applies on Enter), stage, activity ("No call", "No email", "No call, email or text" with a "Days" box), authority, lead tier, **Filters**, scope ("My carriers" / "Team"), **Clear**.
- Extra filters: "State", "Equipment", "Tag", "Trucks min", "Trucks max", "Authority age ≥ (mo)", "Authority age ≤ (mo)", "Assigned to", "Source".
- No saved views. Filters live in the page address, so a bookmark works as a view.
- Table: sortable "Carrier", "Lead score", "Location", "Trucks", "Last activity". "Resources" links (SAFER, SMS, Licensing, Google, Map). 25 rows per page.
- Selection: row checkboxes, "Select all", "Select all N matching carriers" (up to 5,000).
- **Bulk actions** ("Choose action…"): "Email with a template", "Call in the power dialer", "Move to stage", "Add tag", "Remove tag", "Add to prospect list", "Enroll in sequence", "Assign to", "Set do-not-call", "Set do-not-email", "Delete".
  - "Call in the power dialer" makes a call list of up to 200 carriers with a phone number.
  - "Email with a template": write, **Preview** (who receives it, who is skipped and why, three samples), **Queue N emails**. At most 200 carriers per send. Needs an SMTP or Outlook mailbox, not a Google sign-in mailbox.
- Empty states: "No carriers yet" (**Find carriers**, **Import CSV**, **Add manually**), "No carriers match these filters".
- Gating: the plan's carrier limit on add, the daily email limit on bulk email. Read-only carriers are skipped in bulk actions.

### Carrier page

Route `/app/carriers/:id` (`?tab=`). Files: `client/src/pages/carriers/CarrierDetail.jsx`, `client/src/components/carriers/*` (NextStep, CopyField, ActivityRail, EnrichModal, LogCallModal, TextLogModal, TeamHandoff), `client/src/components/consent/ContactConsentCard.jsx`, `client/src/components/onboarding/*`.

- Header: back to "Carrier list", **Previous** / **Next** (keys `[` and `]`), copy badges for MC and USDOT, local time chip, FMCSA verdict chip, status badges, lead score line.
- Buttons: **Call**, **Email**, **Log call**, **More** ("Log a text", "Schedule follow-up", "Enroll in sequence", "Send agreement link", "Carrier check", "Update from FMCSA", "Edit details", "Archive" / "Move back to leads", "Delete carrier").
- **Stage bar:** Lead, Prospecting, Sequence, Opportunity, Trial, Customer. One click moves the stage.
- **Next step** bar: one suggested action, for example "Make the first call", "Send the dispatch agreement", "Agreement signed: make them a customer", "Set the next follow-up".
- Tabs: "Overview", "FMCSA profile", "Contacts", "Notes", "Calls", "Emails", "Follow-ups", "Documents", "Sequences", "Activity".
- **Overview:** "Contact" card (click to copy, pencil to edit in place, "Add second phone"), "Company" (**Enrich from FMCSA**), "Tags", diesel card, "Activity history" (filter chips and a log menu), "Resources", "Call window", "Pipeline" (assigned dispatcher, priority, "Do not call", "Do not email"), team handoff, "Dispatch agreement", "Calls and texts consent" (**Record consent**, "View proof", "Revoke").
- **Contacts:** **Add contact**. **Notes:** add, pin, delete. **Calls:** **Log call**. **Emails:** **Compose**, **Mark replied**. **Follow-ups:** **Schedule**. **Documents:** upload, **Request documents**. **Sequences:** **Enroll**, "Mark step done", "Skip step", "Pause", "Resume", "Stop".
- **Enrich from FMCSA** modal: compare each field with FMCSA, tick the ones to take, **Apply N changes**.
- A teammate's carrier is read-only unless it is assigned to you or you lead the team.

### Market

Route `/app/market`. Files: `client/src/pages/market/Market.jsx`, `client/src/components/market/*`; `server/src/routes/market.js`, `server/src/services/market/*`.

- Fuel cards: "Diesel, U.S. average", "Regular gasoline, U.S. average", "By region".
- Map toggle: "Time zones" / "Carriers" / "Your carriers". Click a state for its panel: "Active carriers", "In your CRM", diesel, **Find carriers here**, **Open my carriers**.
- "Best states to hunt carriers" and "Your coverage".
- "Spot rates": "Van $/mi", "Reefer $/mi", "Flatbed $/mi", **Save rates**. The user types these in. Nothing is fetched from DAT.
- "Trip fuel planner": origin, destination, **Add stop** (up to 8), **Reverse**, equipment, "Miles per gallon", "Tank (gal)", "Miles", "Rate $/mile", **Plan trip**.
- "Weather alerts" (state chips, **Add state**, severity), "Weather at a stop", "Upcoming holidays", "Truck tonnage", "Produce truck rates", "Data sources".

Live data: everything on this page comes from outside sources (EIA, FMCSA, weather services, holidays, FRED, USDA). Fixtures needed for every card.

### New authority

Route `/app/new-authority` (Sales work area). Files: `client/src/pages/leads/NewAuthority.jsx`, `newAuthority.js`, `client/src/components/carriers/ReadinessReport.jsx`, `SaveAndCall.jsx`; `server/src/routes/authorityKit.js`.

- Window chips: "Last 7 days", "Last 30 days", "Last 90 days", "Last 180 days", "Reaching 90 days", "Reaching 180 days".
- Filters: "State" (required), "Equipment or cargo", "Has an email on file".
- Table: carrier, registered date, phone (click saves the carrier, then calls), authority, location, trucks, status ("New", "In your list", or a teammate's name).
- Row actions: **Check**, readiness report, add to my list.
- Bulk: tick rows, "Add to sequence", **Add N to my list** (up to 50 at a time).
- Readiness report modal: registered date, 90-day and 180-day marks, checklist, **Copy summary**, **Email summary**.
- Empty states: "Pick a state", "No carriers in this window".

Gating: Sales work area. Plan: leads saved per day and total carriers.
Live data: FMCSA Census and licensing. Fixtures needed.

### Import CSV

Route `/app/import` (Sales work area). Files: `client/src/pages/carriers/ImportCsv.jsx`; `server/src/services/carriers/importer.js`, `csv.js`.

- **Download template**.
- "Upload" card: drop zone ("Up to 5,000 rows, 10 MB"), column preview, "When a carrier already exists" ("Skip it" / "Update empty/changed fields"), "Put new carriers in" (stage), **Import**.
- "Recognised columns" card.
- "Import results": "Created", "Updated", "Skipped (duplicates)", "Errors", the mapped and ignored columns, an errors table, **View carrier list**, **Start prospecting**.
- **Automatic:** duplicates are matched on USDOT, MC or phone. Imported carriers get the source "CSV import". They are not checked against FMCSA and get no lead score.

Live data: none.

### Planned articles (Leads, part 2)

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-the-carrier-list` | How to use the Carrier list | about 9 |
| `how-to-add-a-carrier` | How to add a carrier by hand | about 3 |
| `how-to-bulk-update-carriers` | How to update many carriers at once | about 5 |
| `how-to-bulk-email-carriers` | How to email many carriers with a template | about 5 |
| `how-to-bulk-enroll-carriers` | How to bulk-enroll carriers in a sequence | about 4 |
| `how-to-export-carriers-to-csv` | How to export your carriers to CSV | about 2 |
| `how-to-use-the-carrier-page` | How to use a carrier's page | about 11 |
| `how-to-update-a-carrier-from-fmcsa` | How to update a carrier's details from FMCSA | about 3 |
| `how-to-record-call-and-text-consent` | How to record consent to calls and texts | about 4 |
| `how-to-use-the-market-page` | How to use the Market page | about 9 |
| `how-to-plan-trip-fuel-cost` | How to estimate fuel cost and revenue for a trip | about 4 |
| `how-to-use-new-authority` | How to use New authority | about 8 |
| `how-to-read-a-readiness-report` | How to read a carrier readiness report | about 3 |
| `how-to-import-carriers-from-csv` | How to import carriers from CSV | about 8 |

"How to build a call list" is covered by `how-to-build-prospect-lists` (Sales). "How to log a call" is covered by `how-to-log-call-outcomes` (Sales).

### To check (Leads, part 2)

- New authority leaves out carriers with no phone or no MC, and the page does not say so. The article will say it. Confirm it is intended.
- The Market footer credits "Routes by OSRM", but the trip planner uses straight-line estimates. The article will say "estimate".
- The Import page says "run Enrich on them" with a link to the Carrier list, but Enrich exists only on a single carrier's page. The article will send the reader there.
- "Update empty/changed fields" overwrites any field where the file has a value, except the company name.
- A CSV import does not run "carrier added" automations.
- The carrier page's stage bar says "Lead" and "Opportunity", while the rest of the app says "All Leads" and "Opportunities". Articles use the label shown on the screen in question.
- Bulk email takes 200 carriers, but "select all" takes 5,000. The limit only shows after **Preview**.

## Dispatch (part 1: Today to Loads)

Shared by these pages: Today, Brokers, Fleet map and Loads are in the Dispatch work area. A team member without that area loses the menu items and sees a notice. Every API here needs the `crm.use` permission. None of the four pages has a plan gate. After the trial ends with no plan, the pages are view-only. Document uploads count against the plan's storage limit. Ctrl/Cmd+K or / opens the command palette, which searches loads and brokers and has the action "Log a load". Esc closes modals. The Today menu item has a badge with the count of urgent items.

### Today

Route `/app/today`. Files: `client/src/pages/today/Today.jsx`, `client/src/components/today/TodayItem.jsx`, `client/src/components/fleet/CheckCallModal.jsx`, `TrackingLinkModal.jsx`, `PlaceSearch.jsx`; `server/src/routes/today.js`, `server/src/services/fleet/today.js`, `server/src/routes/fleet.js`.

- Header: "Today", "What needs you now, across every load and truck". Scope select "My work" / "Whole team" (only with team-view rights). **Refresh**. The page also reloads every 60 seconds.
- Setting card: switch "Check-call reminders" and select "every … h" (1, 2, 3, 4, 6, 8 or 12 hours). Saves at once with the toast "Reminder setting saved". The setting is per dispatcher.
- Tabs (only when the board has items; a tab shows only when its count is above 0): "Everything", "Appointments", "Check calls", "At the dock", "Empty trucks", "Missing POD", "Overdue invoices", "Follow-ups", "Paperwork".
- Priority groups: "Needs action now" (red), "Today", "Coming up and paperwork".
- Row badges: "On time" / "At risk" / "Late" / "No truck", "Detention", "Overdue".
- Row buttons:
  - **Call** (rows with a phone).
  - **Log check call** (check calls; appointments on in-transit loads).
  - **Tracking link** (appointments, check calls and detention on planned, booked or in-transit loads).
  - **Post truck** (empty trucks; opens Truck posts).
  - **Stop times** (detention; opens the load's stops tab).
  - **Add POD** (missing POD; opens the load's documents tab).
  - **Open invoice** (overdue invoices).
  - **Open** (follow-ups; paperwork opens the carrier's document).
  - **Map** / **Load** (first five sections; opens the Fleet map, or Loads when there is no carrier).
- Modal "Check call · {carrier}": "What the driver said", "Where the truck is" (hint "Optional. Moves the truck on the map."), "Hours left (optional, for the legal ETA)" with "Drive (11 h)", "Shift (14 h)", "Cycle (70 h)". Errors "Write hours as 6:30 or 6.5" and "Hours left cannot be more than 11, 14 and 70". **Cancel**, **Log check call**. Toast "Check call logged".
- Modal "Tracking link for the broker":
  - "Who it is for"; "Link works for" ("24 hours after delivery", "1 day", "3 days", "7 days", "14 days"); switch "Show the exact GPS position" with the help text "Off: the broker sees only the city the truck is near. Turn on only if the carrier and the driver agree."
  - **Create link**, then **Copy**, **Email from my mailbox**, **Text message**, **Open the page**, **Copy message**; footer **New link**, **Done**.
  - List "Links for this load": badges "Active" / "Expired" / "Turned off" / "Exact GPS", "Opened N times, last …" or "Not opened yet", **Turn off** (confirm "Turn off this tracking link?").
  - At most 10 active links per load. Canceled loads are refused. The link is shown only once. Nothing is sent automatically.
- Empty states: "Nothing needs you right now" ("Appointments, check calls, trucks at a dock, missing PODs, overdue invoices and follow-ups show up here as they come due.") and "Nothing in this list".
- Footer note: "ETAs and on-time risk are planning estimates from the road route, recent driving speed and hours-of-service rules. Updated {time}."
- **Automatic (what the board holds):**
  - Appointments today and tomorrow, plus missed ones up to 3 days old.
  - Check calls due on in-transit loads, per the reminder setting.
  - Trucks at a dock: detention running, or free time counting down.
  - Fleet trucks free today with no active load.
  - Loads delivered in the last 14 days with no POD.
  - Invoices sent or partly paid and past due.
  - Follow-ups due today or overdue.
  - Documents expiring within 7 days or expired in the last 30 days, and active customers with no signed agreement (up to 15).
  - The board is cached for 30 seconds per user. The same board feeds the morning digest email.
- **Automatic on a check call:** the load's last check call is set, the truck can be moved on the map, a timeline event with hours left is added, an activity is logged and the board refreshes. The trip must still be active.

Gating: "Whole team" needs team-view rights.

Live data: ETA and risk badges need road routes (OSRM public demo server) and truck positions; without them they fall back to straight-line estimates or stay blank. Place search uses the Photon geocoder with a built-in city table as fallback. **Email from my mailbox** needs a connected mailbox. Tracking links are built from the app URL, so a local demo gives localhost links. Fixtures needed.

### Brokers

Routes `/app/brokers`, `/app/brokers/:id`. Files: `client/src/pages/dispatch/Brokers.jsx`, `BrokerDetail.jsx`, `client/src/components/dispatch/BrokerForm.jsx`, `BrokerVetting.jsx`, `LoadForm.jsx`, `client/src/components/negotiation/NegotiationList.jsx`, `client/src/components/email/ComposeModal.jsx`, `client/src/pages/reports/PaysIn.jsx`; `server/src/routes/brokers.js`, `server/src/services/brokers/*`.

- List header: "Brokers", "Brokers you book freight with, their payment terms and history." Buttons **Post a truck to brokers** (opens Truck posts) and **Add broker**.
- Filters (kept in the URL): search "Search name, contact, MC, email" (applies on Enter or blur), "All states" plus US states, sort "Name A–Z" / "Recently added" / "Recently updated", scope "My brokers" / "Team" (team members only).
- Columns: "Broker", "FMCSA check", "Contact", "Terms", "Pays in", "Loads", "Revenue", "Avg RPM", "Last load". A row click opens the detail page. 25 rows per page.
- Badges: "Do not use"; "Not checked"; "Needs attention" / "Review before booking" / "Notes only" / "No flags found". The "Pays in" badge is green up to 30 days, amber from 31 to 45, red above 45 or with anything past due.
- Empty state: "No brokers yet", "Keep broker contacts, MC numbers and payment terms in one place.", button **Add broker**.
- No bulk actions. No page shortcuts.
- Modal "Add broker" / "Edit broker": "Company name" (required), "Contact person", "Email", "Phone", "MC number", "USDOT number", "Address", "City", "State", "ZIP", "Payment terms", "Days to pay", "Credit rating", "Credit limit ($)", "Notes". **Cancel**, **Add broker** / **Save changes**. Toasts "Broker added" / "Broker updated". After an add, the new broker's page opens.
- A duplicate MC or USDOT in the workspace or team shows the toast "{name} already has this MC or USDOT number." with **Open it**. Saving is never blocked.
- Detail header: breadcrumb "Brokers", vetting badge, MC, DOT, city. **Call** (needs a phone), **Email** (needs an email), **Edit**, **Delete** (confirm "Delete broker?"; its loads are kept without a broker; toast "Broker deleted").
- Stat cards: "Loads", "Revenue", "Average RPM", "Open invoices" (links to Invoices).
- Card "FMCSA check":
  - **Check again** (toast "FMCSA check updated"; limited to 30 checks a minute per user).
  - Without a number: "Add the broker's MC or USDOT number (Edit) to check its FMCSA registration."
  - Facts with source and date: "Legal name", "USDOT / MC", "USDOT status", "Registered as a broker", "Broker authority", "Bond (BMC-84/85) on file", "Allowed to operate", "Out-of-service order", "Registered since", "FMCSA phone", "FMCSA email", "FMCSA address".
  - **Call back on {FMCSA phone}**. Note "Checked {date}. Flags come only from public FMCSA data and the contacts you saved."
  - Switch "Watch for FMCSA changes (checked about daily)". Toasts "Watching this broker for FMCSA changes" / "Stopped watching".
  - "Private team flag" field with **Mark do not use**; then the banner "Your team marked this broker do not use" with **Remove flag**. Both go to the audit log.
- Card "Contact & terms": "Contact", "Phone", "Email", "Address", "Payment terms", "Days to pay (typed)", "Days to pay (measured)", "Credit rating", "Credit limit".
- Card "Notes" (Markdown). Empty: "No notes. Use Edit to add payment history or contact preferences."
- Card "Emails": last 20 with a status badge. Empty: "No emails with this broker yet."
- Card "Payment history" ("From your own invoices to this broker, not industry data"): "Average days to pay", "Paid late", "Open balance", "Past due"; invoice lines with badges "Late" and "Past due". Empty: "No invoices sent to this broker yet. Payment speed shows here once you invoice loads and record payments."
- Card "Rate negotiations": **Negotiate with AI** (disabled without a broker email; tooltip "Add the broker's email first"). Empty: "No negotiations with this broker yet. The AI emails {name} for a better rate inside your limits and never accepts or books on its own."
- Card "Load history": **Invoices**, **Add load** (broker pre-filled), the 100 most recent loads with a status select and edit icon. Empty: "No loads with this broker", "Loads you book with {name} show here with their rate per mile."
- **Automatic:** the FMCSA check runs once when a broker with a number that was never checked is opened. The nightly watchlist re-checks watched brokers and sends the in-app notification "FMCSA change for broker {name}". The rate-con import on Loads matches the broker by MC and compares the rate con's phone and email with FMCSA and the saved contacts.

Gating: the team scope needs team membership. Negotiation needs `crm.use` and `email.use`.

Live data: the FMCSA check calls data.transportation.gov. "Allowed to operate" and "Out-of-service order" show only when an admin saved the QCMobile key. Fictional brokers come back "not found" unless fixtures are added. AI negotiation needs an AI provider and a connected mailbox. **Email** needs a mailbox. "Pays in" needs paid invoices in the demo data.

### Fleet map

Routes `/app/fleet`, public `/track/:token` (driver) and `/t/:token` (broker). Files: `client/src/pages/fleet/Fleet.jsx`, `client/src/components/fleet/*`, `client/src/components/dispatch/FitCard.jsx`, `LegalEtaCard.jsx`, `client/src/pages/track/DriverTrack.jsx`, `LoadTrack.jsx`; `server/src/routes/fleet.js`, `track.js`, `loadTrack.js`, `consolidations.js`, `planEta.js`, `market.js`, `server/src/services/fleet/*`.

- Header: "Fleet map", "Where every truck is, the road it will take, and when it gets there". Buttons **Find trucks near** and **Plan a trip** (disabled with no trucks).
- Status chips (filters with counts): "Available", "Loaded", "Off duty", "Maintenance", "No status".
- Truck list: search "Search trucks"; selects "Equipment", "State", availability "Any time" / "Ready now" / "By today" / "By tomorrow"; counter "{n} of {m} trucks · {k} without location"; switch "All carriers". Rows show place or "No location", lane, next stop with a risk badge, "Off the planned route", "Live · 3 min ago · 62 mph" or "Last seen …", "Ready". Empty: "No trucks match these filters." or "No trucks yet. Customers appear here automatically. Turn on All carriers to place any carrier on the map."
- Map toolbar: "Trucks {n}", **Fit all**, **Full screen** / **Exit**, "{n} live". Layer toggles "Trucks", "Routes", "Open loads", "Weather", "Parking" (the first three are on by default). Notices "Click the map to place the truck" and "Weather service not connected". Zoom buttons, scale bar, clusters. Legend: status colours, "Open load", "Live GPS", "Road ahead", "Driven", "Empty miles", "Estimate", "Consolidated trip stop", parking.
- Empty map: "Add a truck location" with **Set location for {name}** or **Show all carriers**, and **Carrier list**.
- Truck panel: status chip, "Customer" badge, "Location", "Available", "Local time". Live states "Live GPS", "Link sent, not opened", "Driver paused sharing", "Link expired", "GPS not updating", "Link locked after 5 wrong PINs. Create a new link or reset the device."; trust labels "High confidence" / "Check position" / "Low confidence". Buttons **Call**, **Text**, **Share live location** / **Live link**. Tabs "Trip", "Updates", "More".
  - **Trip:** **Mark booked** / **Mark in transit** / **Mark delivered**; consolidated card with **Mark stop N picked up** / **Mark stop N delivered**, **Mark all booked**, **Edit stops**; trip plan with miles driven and to go, "Drive ETA", "Legal ETA", "Check call due" / "Last contact" with **Log check call**, stops with risk badges and the detention timer, "Hours left" (**Enter** / **Update**, "Drive", "Shift", "Cycle", **Save**); buttons **Plan trip**, **Consolidate**, **Show route**, **Send trip to driver**, **Tracking link**, **Post truck**; "Paperwork" list with a "From driver" badge; "Loads out of {place}" for an empty truck. Empty: "No trip planned for this truck."
  - **Updates:** trip timeline or check-ins. Empty: "No updates on this trip yet. Drivers check in from their link at pickup and delivery." / "No check-ins yet. …"
  - **More:** **Update status or location**, **Show last 24 h trail** / **Hide last 24 h trail**, **Notes**, **Documents**, **Carrier profile**.
- Drawer "Update truck": "Status" chips, "Location" (search, "Pick on the map", draggable pin), "Available from" with "Now", "+4 h", "Tomorrow 8 AM", "+2 days", "Clear". **Cancel**, **Save truck**. Toast "Truck updated".
- Drawer "Plan next trip": "Carrier", "Pickup", "Delivery" (swap button), "Pickup time", "Delivery time", "Rate ($)" (required), "Equipment", "MPG", "Diesel ($/gal)", "Broker", "Reference #". "Trip numbers" block ("Loaded mi", "Deadhead mi", "Total mi", "RPM loaded", "RPM all-in", "ETA", fuel, "After fuel") with the source "Road route · …" or "Straight-line estimate × 1.18", and weather lines. Warning "Delivery is earlier than the estimated arrival (…)". "Legal ETA" and "Load check" cards (neither blocks saving). **Cancel**, **Save planned trip**. Toast "Trip planned". Saving creates a planned load and draws the route.
- Drawer "Find trucks near": "Pickup", "Equipment", "Within" 100 / 250 / 500 / 1000 / 3000 miles. Ranked list with "Fits the rules" or "N rule warnings", **Check** (only from an open load), **Plan**. Empty: "No trucks with a location inside {r} miles."
- Open-load drawer (from a map dot): "Open load", "This load has no carrier yet. …", **Find trucks near**, **Open load**.
- Modal "Live location · {carrier}": "Driver name", "Driver phone", "Link lasts" (8 hours / 24 hours / 3 days / 7 days), "Must be opened within" (30 minutes / 2 hours / 6 hours), "Show the driver this trip", switch "Require a PIN" (on by default). Note "Creating a new link stops the current one." **Create link**, then "PIN for {driver}" with **Copy**, the link with **Copy**, **Send with Google Voice**, **Text message**, **Email**, **Copy message**, **Write it from a driver template**; footer **New link**, **Done**. "Links for this truck": badges "Not opened yet" / "Sharing" / "Paused by driver" / "Stopped" / "Expired" / "Locked: wrong PIN", **Reset device** (confirm "Reset the phone for this link?"), **Stop** (toast "Location link stopped"). One live link per carrier. The link and PIN are shown once.
- Modals "Tracking link for the broker" and "Check call": same as on Today.
- Modal "Consolidate loads on {truck}" / "Consolidated trip · {truck}": "Trip name", "Loads" (pick 2 to 6; "On another consolidated trip" marks a taken load), "Stop order" (drag or arrow buttons, **Time order** reset, rule "Every load is picked up before it is delivered."), mileage total. Footer **Ungroup**, **Cancel**, **Create trip** / **Save**. Edit mode: **Take off** per load and "Add a load to this trip". Taking off the second-last load ends the trip.
- Card "Week board": **Hide** / **Show**, previous week, **This week**, next week. One row per carrier, one bar per trip with a next-status button ("Booked", "In transit", "Delivered"). Legend "Planned", "Booked", "In transit", "Delivered". Empty: "No trips this week. Plan one from a truck on the map."
- Footer link **All loads**. Deep link `/app/fleet?truck=<carrierId>&trip=<loadId>`.
- Status changes: moving back, reopening or canceling a delivered trip asks "Change trip status?". Toasts "Trip is now {status}", or "… No POD on file yet." (**Upload POD**), or "… No rate con on file yet." (**Upload rate con**).
- **Shortcuts:** place search ↑ / ↓ / Enter / Esc; map pins Enter / Space; stop order has arrow buttons as the keyboard way to reorder.
- **Driver page `/track/:token`:**
  - PIN screen "Enter the PIN your dispatcher gave you." with **Continue**. Five wrong PINs lock the link and notify the dispatcher.
  - **Start sharing my location** / **Start sharing again**, **Stop sharing**. Desktop warning with the checkbox "I am in the truck with this device".
  - "Your trip" with Google and Apple navigation links; "{n} of {m} stops done" and "Check in at this stop" on consolidated trips.
  - Check-in buttons **Arrived at pickup**, **Loaded**, **Arrived at delivery**, **Delivered**. After delivery **Get signature** or **POD photo**.
  - Paperwork photos and hours left. **Report an issue**, "What happened?", **Send to dispatch**.
  - Errors "Already active on another phone", "This link is no longer active", "Location permission is blocked. …". Footer "Location history is deleted after 30 days."
- **Broker page `/t/:token`:** no login. "Shipment status", "Load {ref}" with a status pill, truck city, "From the driver's phone" or "Updated by dispatch", "Open in Google Maps" (exact-GPS links only), "{pct}% of the way", "Estimated delivery …", "Pickup" and "Delivery" cards, POD strip ("POD received …" / "Delivered. POD not received yet." / "POD after delivery"), "Updates" timeline, "Refreshes every minute. This link works until …". Gone link: "This tracking link is not active". It never shows the driver's name, phone, rates or CRM data.
- **Automatic:** driver check-ins, issues, stop-sharing and documents notify the dispatcher in the app. Check-ins move the load status and feed the detention clock. Creating a driver link makes the carrier a fleet truck.

Gating: driver links and tracking links cannot be created with an API token. The timeline of a load owned by someone else shows "Updates on this trip are visible to the load owner only."

Live data: map tiles (openfreemap), routes and miles (OSRM), place search (Photon), weather (Open-Meteo and NWS), diesel price (EIA), the parking file and live GPS from the driver's phone. Without them the map is blank, routes show as a dashed "Estimate" line, and weather shows "Weather service not connected". Live states need seeded pings and shares; "Live" turns stale after 15 minutes. Fixtures needed for all of them.

### Loads

Route `/app/loads` (`?new=1`, `?import=1`, `?load=<id>&tab=<tab>`, `?section=lanes|history`, `?view=board|calendar`, `?canceled=1`). Files: `client/src/pages/dispatch/Loads.jsx`, `client/src/components/dispatch/*` (`LoadForm.jsx`, `LoadDetail.jsx`, `LoadBoard.jsx`, `LoadCalendar.jsx`, `LoadTemplates.jsx`, `RateConImport.jsx`, `DetentionPanel.jsx`), `client/src/components/documents/DocumentsPanel.jsx`; `server/src/routes/loads.js`, `loadTemplates.js`, `documents.js`, `server/src/services/loads/*`.

- Header: "Loads", "Booked freight, rate per mile, paperwork, detention, dedicated lanes and lane history." Buttons **Rate calculator**, **Import rate con**, **New load**.
- Top tabs: "Loads", "Dedicated lanes", "Lane history". View switch on the Loads tab: **List** / **Board** / **Calendar**.
- **List view:**
  - Stat cards "Loads (filtered)", "Total rate", "Loaded miles", "Average RPM".
  - Filters (in the URL): search "Search ref, city, commodity"; status "All statuses", "Active", Planned, Booked, In transit, Delivered, Invoiced, Paid, Canceled; paperwork "Any paperwork" / "Missing rate con" / "Missing POD"; "Origin: any" and "Dest: any" plus states; "Pickup from", "Pickup to"; sort "Newest pickup" / "Recently added" / "Highest rate" / "Highest RPM"; scope "My loads" / "Team" (team members only).
  - Columns: "Lane" (with a carrier-rules warning flag), "Pickup", "Broker", "Carrier", "Rate", "Miles", "RPM", "Paperwork" (RC / BOL / POD chips), "Status" (inline select), actions.
  - Row actions: **Text carrier**, **Documents**, **Edit load**, **Delete load** (confirm "Delete load?"; its documents are removed). A row click opens the load detail. 25 rows per page. No bulk actions.
  - Empty: "No loads match", "Record booked loads to track revenue, rate per mile, paperwork and lane history.", button **Add a load**.
- **Board view:** search, scope, switch "Show canceled". Columns Planned to Paid (plus Canceled when shown), 50 cards per column and **Load more (N left)**. Move a card by drag and drop or the "…" menu "Move to" (keys ↑ / ↓ / Esc). Backward moves, canceling finished work and reopening ask "Change status?" with **Move load**. Empty column "Drop loads here". Empty board "No loads match".
- **Calendar view:** previous, next, **Today**, **Month** / **Week**. Chips "PU" / "DEL" coloured by status on the facility's local day, "+N more"; a day click shows the agenda. Agenda empty: "No pickups or deliveries." Warning "Too many loads in this range: showing the first {cap}. …". Legend "PU pickup · DEL delivery · times are facility local".
- Modal "New load" / "Edit load":
  - Top buttons **Import rate con** and **From template** (new loads only).
  - Fields: "Reference #", "Status", "Broker", "Assigned carrier", "Origin city", "Origin state", "Destination city", "Destination state", "Pickup date", "Delivery date", "Pickup facility" and "Delivery facility" blocks ("Facility name", "Address", "Appointment from (CST)", "Until (CST)"), "Total rate ($)", "Loaded miles", "Deadhead miles", "Equipment", "Commodity", "Weight (lbs)", "Detention hours", "Detention rate ($/hr)", "Free time before detention (hours)", "Fuel price ($/gal)", "Truck MPG", "Other costs ($)", "Dispatch fee (%)", "Notes".
  - Side panel: "Load check" ("Warnings never block booking.", "Walk-away rate", "Your lane history (90 days)", **Acknowledge N saved warning(s)**), "Legal ETA" ("On time" / "At risk" / "Late" / "No appointment"), "Load economics".
  - Footer **Save as template**, **Cancel**, **Save load** / **Save changes**. Toasts "Load saved" / "Load updated".
- **Rate con import:** box "Import a rate con"; **Choose file** (PDF, JPG, PNG, WebP, TXT) or **Paste text** with **Fill in from text**; reading progress with **Cancel**; result "{file}: filled N of 7 key fields. Check everything before saving." Then in the form: checkbox "Attach {file} to this load as its rate confirmation", "Rate con broker: …" with **Add this broker**, the "Broker check · MC {n}" card, and a notes block "From the rate con:". The file is read on the device. Parsing is rule-based, not AI. Limits: PDF 15 MB and 8 pages, scans 6 pages, photo 20 MB, text 20,000 characters.
- **Templates:** modal "Save as template" ("Template name", **Save template**); modal "New load from template" ("Template", "Pickup date", **Use template**). Empty: "No templates yet", "Fill in a load and use Save as template to reuse it here."
- **Load detail modal:** tabs "Overview", "Stops & detention", "Documents", "Invoices", "Timeline".
  - **Overview:** status select, broker with a "Check flags" badge, carrier, rate, miles, "Last check call"; **Edit load**, **Text carrier**, **Negotiate with AI** (planned loads only), **Consolidate** or the consolidated trip card (**Edit stops**, **Fleet map**), "Load check", "Reload ideas near delivery".
  - **Stops & detention:** badges "Not arrived" / "In free time" / "On detention" / "Departed"; **Arrived now**, **Departed now**, **Enter a time** (**Save time**); card "Detention" with **Detention notice for pickup/delivery** (needs a broker) and **Put {h} h on the load**; card "Truck ordered, not used (TONU)" with "TONU amount ($)", "Evidence note", **Record TONU** (confirm "Record TONU?"; this cancels the load).
  - **Documents:** **Choose files** or drop, up to 10 at a time, 15 MB each; per file "Type" (Rate confirmation, BOL, POD, Lumper receipt, Scale ticket, Fuel receipt, Other) and "Expires (optional)"; **Upload N file(s)**, **Clear**; per document **Download**, **Edit type or expiry**, **Replace file**, **Delete**; badges "From driver", "From carrier", "Made in DispatchDesk". Empty: "No documents yet".
  - **Invoices:** **Invoice the broker** (needs a broker), **Bill the dispatch fee** (needs a carrier). Otherwise "Invoices can be created once the load is delivered (or after a TONU)."
  - **Timeline:** badges "Driver", "Dispatcher", "System", "Broker link". Empty: "No timeline entries yet. Status changes, check-ins and stop times appear here."
- **Dedicated lanes tab:** **New dedicated lane**; columns "Template", "Rate", "Schedule" (or a "Template only" badge), "Next pickup", "Active" (switch), Edit and Delete. Modal "New dedicated lane" / "Edit template": "Name", lane and facility fields, "Rate ($)", "Loaded miles", "Equipment", "Commodity", "Weight (lbs)", "Broker", "Carrier", "Weekly schedule" ("Pickup days", "Pickup time", "Pickup until", "Delivery time", "Delivery until", "Transit days", "Create loads ahead (days)", switch "Active" / "Paused"), "Notes"; **Add lane** / **Save changes**. Delete confirm "Delete template?". Footer "{n} of 100 templates". Empty: "No templates yet", "Save a load as a template from the load form, or set up a lane that repeats every week."
- **Lane history tab:** columns "Lane", "Loads", "Avg RPM", "Range", "Loaded miles", "Last load". Note "Lane history is computed only from loads recorded in this workspace in the last 12 months, not market rates." Empty: "No lane history yet", "Lanes appear as you record loads."
- **Automatic:**
  - New loads fill loaded miles from routing, deadhead from the truck's last position, fuel price from the EIA weekly average and the dispatch fee from the customer record.
  - Saving a load sets facility time zones, stores the rule warnings, schedules the road route, puts the carrier on the fleet map and refreshes Today and lane stats. A new load opens its detail.
  - Status: forward moves go straight through. In transit marks the truck loaded; delivered makes it available at the destination. A missing delivery date is filled in. The toast says when no POD or rate con is on file (**Upload POD** / **Upload rate con**).
  - A dedicated lane creates planned loads for the days ahead, and at once when it is saved or turned on.
  - Rate con, BOL and POD files are shared on the carrier's statement portal when the load is delivered (per the note on the Documents tab).

Gating: the team scope needs team membership. **Negotiate with AI** needs `email.use`, a mailbox and an AI provider, and counts against the plan's monthly AI messages on the platform provider. Load check rules exist only for carriers that are customers.

Live data: auto miles and deadhead (Photon and OSRM, with a labelled straight-line fallback), fuel price (EIA), Legal ETA, and the broker check during import (FMCSA; shows "FMCSA unavailable" when down). OCR runs in the browser from self-hosted files. The detention notice and **Text carrier** need a mailbox or the phone's messaging app.

### Planned articles (Dispatch, part 1)

Shot counts for the four main articles come from the inventory. The others are estimates.

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-today` | How to use the Today board | about 11 |
| `how-to-use-brokers` | How to use Brokers | about 11 |
| `how-to-check-a-broker-with-fmcsa` | How to check a broker against FMCSA records | about 5 |
| `how-to-negotiate-a-rate-with-ai` | How to negotiate a rate with AI (may belong under Outreach) | about 5 |
| `how-to-use-the-fleet-map` | How to use the Fleet map | about 12 |
| `how-to-plan-a-trip` | How to plan a trip on the Fleet map | about 5 |
| `how-to-share-a-driver-live-location-link` | How to send a driver a live location link | about 7 |
| `how-to-share-a-load-tracking-link-with-a-broker` | How to share a load tracking link with a broker | about 5 |
| `how-to-log-check-calls-and-hours-left` | How to log check calls and driver hours | about 4 |
| `how-to-consolidate-loads-on-one-truck` | How to put several loads on one truck | about 4 |
| `how-to-find-truck-parking-and-weather-on-the-map` | How to see weather and truck parking on the map (optional) | about 3 |
| `how-to-use-loads` | How to use Loads | about 12 |
| `how-to-import-a-rate-confirmation` | How to import a rate confirmation | about 5 |
| `how-to-track-detention-and-tonu` | How to track detention and record a TONU | about 5 |
| `how-to-set-up-dedicated-lanes-and-load-templates` | How to set up dedicated lanes and load templates | about 5 |
| `how-to-manage-load-documents` | How to manage load documents (rate con, BOL, POD) | about 4 |
| `how-to-check-a-load-against-carrier-rules` | How to check a load against a carrier's rules (optional; may fit under Customers) | about 4 |

### To check (Dispatch, part 1)

- Today: the exact rule for "At risk" versus "On time" was not read.
- Today: whether the morning digest is on by default was not checked.
- Brokers: the search placeholder says "Search name, contact, MC, email", but the server also matches phone.
- Brokers: the list of flag codes and messages behind the vetting badges was not read.
- Brokers: the fields and limits inside the negotiation panel, its start form and the email compose modal were not inventoried.
- Brokers: the delete confirm only mentions loads. What happens to invoices and emails that point at the broker was not checked.
- Fleet map: the Parking layer panel (filters, row actions) was only skimmed.
- Fleet map: the driver page's photo, hours and POD signature labels were not read in full.
- Fleet map: the rules behind the confidence labels were not read.
- Fleet map: how "Off the planned route" is decided was not read.
- Fleet map: weather is limited to the first 20 located trucks. Decide whether the article should say so.
- Fleet map: the app says "Customers appear here automatically." The server rule for which carriers count as fleet trucks was not read in full.
- Loads: the "7 key fields" the rate con import counts were not listed.
- Loads: the carrier-rule warning codes and messages were not read.
- Loads: the text modal and "Reload ideas" were only skimmed.
- Loads: the app says dedicated-lane loads are created every hour, but the hourly job was not found in the scheduler code. Unverified.
- Loads: which documents the carrier statement portal shows, and when, is known only from the note on the Documents tab.
- Loads: the "Active" status filter is assumed to mean planned, booked and in transit.
- Loads: how the calendar handles `?canceled`, and the date filters in board view, were not verified.
- Loads: the AI negotiation fields and rounds were not inventoried.
- The Rate calculator (`/app/loads/calculator`) is its own sidebar item and was not inventoried here. It needs its own article.

## Grow

Shared by these pages: a new sign-up can post in the Community and create a team. After the trial ends with no plan, every write is refused (posting, finishing a lesson, team changes). Reading still works.

### Training

Routes `/app/training`, `/app/training/:slug`, `/app/training/:slug/:lessonId`. Files: `client/src/pages/training/TrainingHome.jsx`, `CourseView.jsx`, `LessonView.jsx`, `client/src/components/training/CourseCard.jsx`, `ProgressBar.jsx`; `server/src/routes/training.js`.

- **What a customer sees while the `app.trainingProgram` setting is off (production):**
  - The sidebar item "Training" is still there. It has no feature gate.
  - Header "Training" with the subtitle "Self-paced dispatch courses with progress tracking."
  - Three stat cards: "Lessons completed", "Courses started", "Courses completed".
  - Card "Continue where you left off" with **Resume lesson**, only when a course is started and not complete.
  - Section "All courses" with the course cards, or the empty state "No courses published yet" ("Check back soon.").
  - The full course and lesson pages. The course library is always on.
- **Hidden while the setting is off:** the button **Message a trainer**, the stat card "Unread trainer replies", and the subtitle ending "…and trainer support." `/app/training/messages` goes back to `/app/training`. The public `/training` page goes to `/features`.
- Course card: category badge, level badge, "Completed" badge, title, description, "{n} lessons", "{n} min", progress bar. A click opens the course.
- Course page: breadcrumb "Training"; primary button **Start course** / **Continue** / **Review course** (opens the first lesson not yet done, else the first lesson); card "Lessons ({n})" with a done icon, number, title, video and download icons and minutes; card "Your progress" with "{x} of {y} lessons completed" and the note "You completed every lesson in this course. Completion is recorded on your training dashboard."; card "About this course".
- Lesson page: breadcrumb "Training / {course}", "Lesson {n} of {total} · {m} min", embedded video, written content or "This lesson has no written content.", attachment row "Download: {name}" with **Download**, sidebar card "Course outline".
- Lesson buttons: **Previous**; **Complete & continue**, or **Complete lesson** on the last lesson; when done, **Mark incomplete** and **Next lesson**.
- Toasts: one for a finished course, and "Marked as not completed".
- **Automatic:** finishing every lesson sends the notification "Course completed: {title}". **Complete & continue** opens the next lesson. Videos can only be YouTube or Vimeo.

Gating: no plan gate on the course library. **Manage training** and unpublished courses are for admins only, so customers never see them.

Live data: courses and lessons come from the database, so the demo needs published courses. The video player is blank when outside requests are blocked. Attachments need the file on the server.

### Marketplace

Hidden in production because the `app.marketplace` setting is off, so no article.

### Community

Routes `/app/community`, `/app/community/:id`, public `/community`, `/community/:id` and `/u/:userId`. Files: `client/src/pages/community/CommunityFeed.jsx`, `PostDetail.jsx`, `UserProfile.jsx`, `client/src/components/community/PostCard.jsx`, `PostEditor.jsx`, `ReportModal.jsx`; `server/src/routes/community.js`.

- Feed header: "Community", "Ask questions, share wins and learn from other dispatchers.", button **New post**. The public page shows **New post** or **Log in to post**.
- Filters (kept in the URL): search "Search discussions" (Enter; searches title and body), sort "Newest" / "Most discussed", category rail "All topics" plus General, Prospecting, Brokers, Loads, Compliance, Tools, Wins, each with a count. Pinned posts always come first.
- Post card: "Pinned" badge, category badge, title, excerpt, author link, time, comment count. 20 per page.
- Empty state: "No discussions found" with "Try another search or topic." or "Be the first to start a conversation.", button **Start a discussion**.
- Modal "New post" / "Edit post": "Title" (required), "Category", "Post" (required, Markdown) with a **Preview** / **Edit** toggle, a hint about Markdown and respectful posting. **Cancel**, **Publish post** / **Save changes**. Toast "Post published", then the new post opens.
- Post page: back link "Community"; badges for pinned, category and status; author, time, "(edited)".
  - Own post: **Edit**, **Delete** (confirm "Delete post?", "The post and all comments will be permanently deleted.").
  - Someone else's post: **Report**.
- Comments: heading "{n} comments"; form "Add to the discussion…" with **Comment**. Signed out: "Log in to join the discussion." Empty state: "No comments yet", "Share your experience or ask a follow-up question."
- Per comment: **Reply** (form "Reply to {name}…", **Cancel**, **Reply**), **Edit** on your own (**Cancel**, **Save**), **Delete** on your own (confirm "Delete comment?", "This cannot be undone."), **Report** on others. Replies show one level deep. A link ending in `#c-{commentId}` scrolls to that comment.
- Modal "Report post" / "Report comment": "Reason" ("Spam or advertising", "Scam or fraud", "Harassment or abuse", "Inappropriate content", "Something else"), "Details" (optional), **Cancel**, **Submit report**. A toast confirms that moderators will review it, or says "You already reported this. Moderators will review it."
- User profile `/u/:userId`: back link "Community", avatar, name, "Member since {Month YYYY}", bio, post and comment counts, "Edit your profile" on your own (opens Settings), "Recent posts" (last 10; empty state "No posts yet"). The "Marketplace listings" card is hidden in production.
- **Automatic:**
  - A comment notifies the post author, and the author of the comment it replies to, when they have "Community replies" and in-app notifications on.
  - A deleted comment that has replies shows as "[deleted]". One removed by a moderator shows "[removed by a moderator]".
  - "(edited)" shows when the change is more than 60 seconds after posting.
  - A post hidden or removed by a moderator stays visible to its author with a red status badge, and the author is notified. A removed post cannot be edited.
  - A second open report of the same item is not created. Nobody can report their own post or comment.

Gating: reading is public with no login. Posting and commenting need the `community.post` permission, which every role has. Editing is for the author. Pin, Hide, Restore and Remove are moderator tools that customers do not see. No plan gate.

Live data: all content is written by users, so the demo needs posts and comments from several users. Avatars come from the uploads folder.

### Team

Routes `/app/team` (`?tab=`), public `/invite/:token`. Files: `client/src/pages/team/Team.jsx`, `AcceptInvite.jsx`, `client/src/components/team/Leaderboard.jsx`, `client/src/lib/teamAreas.js`, `client/src/components/carriers/TeamHandoff.jsx`; `server/src/routes/teams.js`, `server/src/services/teamHandoff.js`, `server/src/lib/teamAreas.js`.

- **No team yet:** header "Team". Card "Invitations for you" with **Accept**. Card "Create a team" with "Team name" and **Create team** (without the right: "Your role cannot create teams. Ask a team owner to invite you."). A personal "Leaderboard" card with "Last 7 days" / "Last 30 days".
- **Team view:** the header is the team name, with "{n} members · {seats} paid seats · you are {role}". Amber banner "{n} signed carrier(s) waiting for a dispatcher" with **Assign** (owner and managers).
- Tabs: "Members", "To assign" and "Overview" (owner and managers only), "Team board", "Leaderboard", "Activity", "Settings".
- **Members:**
  - Card "Invite someone": "Email", "Role" ("Sales", "Dispatcher", and "Manager" for the owner only), **Send invite**, a help line per role and "You can change roles and tools any time." After sending: "Email sent to {email}. You can also share this link:" or "Email could not be sent (…). Share this link with {email}:", the link, and **Copy**.
  - Table "Members": "Member", "Role" (select), "Tools" (chips "Leads & sales" and "Dispatch"; owner and managers show "All tools"), "Sees team data" (switch), "Manages members" (switch, owner only), "Last login".
  - **Make owner** (owner only; confirm "Make {name} the owner?", **Transfer ownership**).
  - Remove icon, then modal "Remove {name}?": "They lose access to the team and its data right away.", select "Give the carriers they added to" when "Work stays with the team" is on, **Cancel**, **Remove**.
  - Card "Pending invitations" with **Revoke**. Empty state "No pending invitations".
- **To assign:** card "Waiting for a dispatcher" ("You pick a dispatcher for each one" or "New ones go to dispatchers in turn"); per row a dispatcher select and **Assign** (toast "Carrier assigned"). Empty state "Nothing to assign", "Carriers your salespeople sign show up here for you to hand to a dispatcher." With no dispatchers: "Nobody in the team has the Dispatch tools yet. Invite a dispatcher, or turn on Dispatch for a member in Members." Card "Handed over in the last 30 days" (empty state "None yet").
- **Overview:** range tabs "This week" / "Last 30 days". Stat cards "Calls", "Carriers added", "Carriers signed", "Waiting to assign", "Loads booked", "Delivered revenue". Table "By member".
- **Team board:** card "This week" with Dispatcher, Dials, Downloaded, In touch, Follow-ups, Opps, Trials, Customers and a "Team total" row.
- **Leaderboard:** tabs "Team" / "Just me", a period select, and the note "Ranked by weighted activity: customers and trials count most, then opportunities, conversations and dials."
- **Activity:** card "Team activity", 25 per page. "Showing your own activity only" for members without team visibility. Empty state "No activity yet".
- **Settings:** card "Team settings" with "Team name"; "Carriers sales signs go to" ("The dispatcher I pick (To assign)" / "The next dispatcher in turn"); "Who sees what" switches "Everyone sees all team carriers", "Managers see every member's carriers", "Show team board and leaderboard to all members"; switch "Work stays with the team when someone leaves" (owner only); **Save settings** (toast "Team settings saved"). Others see "Only the owner or a manager can change team settings."
  - Card "Danger zone" (owner): **Delete team**, then type the team name. "Cancel any team subscription in Billing first."
  - Card "Leave team" (not the owner): **Leave team** with confirm "Leave {team}?".
- **Invitation page `/invite/:token`:** "Join {team}". States: "This invitation is {status}. Ask the team owner for a new link."; signed out, with **Create account** and **Log in**; "You're signed in as {email}. Log in with the invited email to accept this invitation."; "You're already in {team}. Leave that team before joining another."; otherwise **Accept invitation** and "Expires {date}". Then the toast "You joined {team}" and the Team page.
- **Automatic:**
  - An invitation link works for 7 days. There is one pending invitation per email, and the person must sign in with that exact email.
  - On accept, a sales member gets the Leads & sales tools and a dispatcher gets the Dispatch tools. The inviter is notified.
  - Changing a role resets Tools to that role's default.
  - Pages outside a member's tools leave the sidebar and show "{Area} is not turned on for you".
  - When a carrier becomes a customer and the person who signed it does not dispatch, it goes to "To assign" and the owner and managers are notified. In turn mode it goes straight to the next dispatcher. The dispatcher and the salesperson are both notified.
  - When a member is removed or leaves: their sequences stop, scheduled emails are canceled and load tracking links are turned off. With "Work stays with the team" on, the carriers they added since joining move to the chosen member with their records.
  - The owner cannot leave ("Transfer ownership or delete the team before leaving."). A team cannot be deleted while its subscription is live.

Gating: creating a team needs the `team.create` permission, which a new sign-up has. One team per user. No plan check on team features was found. With a Teams subscription, invitations stop at the plan's seat count: "Your team subscription has {n} seats. Add seats in Billing before inviting more members." Only the owner can make managers, set "Manages members", change visibility, transfer or delete. Managers can invite sales and dispatchers, set tools and remove non-managers.

Live data: the invitation email needs platform mail; a local demo shows the "Email could not be sent" branch. "paid seats" shows only with a per-seat subscription. Overview, board and leaderboard need recent calls, carriers and loads. "To assign" needs carriers waiting for a handoff.

### Planned articles (Grow)

Shot counts for the main articles come from the inventory. The others are estimates.

| Slug | Title | Shots |
|---|---|---|
| `how-to-use-training` | How to use Training courses in DispatchDesk | about 9 |
| `how-to-use-the-community` | How to use the DispatchDesk Community | about 10 |
| `how-to-use-teams` | How to set up and manage a team | about 12 |
| `how-to-invite-your-team` | How to invite a team member and accept an invitation | about 5 |
| `how-to-hand-signed-carriers-to-dispatchers` | How to hand signed carriers to a dispatcher (To assign) | about 4 |
| `how-to-set-team-roles-and-work-areas` | How to set roles and work areas for team members | about 4 |

### To check (Grow)

- Training: which courses exist in production is database content. Check before writing.
- Training: whether an attachment download works for a read-only account. It should, but it was not tested.
- Training: no code was found that enforces the plan's training flag.
- Community: `/u/:userId` exists only in the public layout, so a click on an author leaves the app shell. The profile API needs no login.
- Community: no posting rate limit was seen. One may exist globally.
- Team: the app says "Add seats in Billing", but no control to add seats to a running Teams subscription was found on the Billing page.
- Team: with "Show team board and leaderboard to all members" off, the Team board and Leaderboard tabs still show for other members and give an error state.
- Team: the "Hand to dispatch" button on the carrier page was not read in full. Only the label is confirmed.
- Team: the exact rules for what a member can see were not read. They are inferred from the labels.
- Team: the casing of the role name on the invitation page was not checked.

## Account

Shared by these pages: after the trial ends with no plan, writes are refused except billing and accepting a team invitation. Reading and export still work. A local demo differs from production in six ways: the billing provider, the app URL in links, platform mail being off, no service worker (push and install), the trial state of the demo user, and the tour starting on its own.

### Billing

Routes `/app/billing`, `/app/partner`. Files: `client/src/pages/account/Billing.jsx`, `Partner.jsx`, `client/src/components/billing/PlanCard.jsx`, `ManualPayModal.jsx`, `PlanCelebration.jsx`, `GiftCelebration.jsx`, `TrialBanner.jsx`; `server/src/routes/billing.js`, `partner.js`, `server/src/services/billing/*`, `server/src/lib/plans.js`.

- Header: "Billing", "Your plan, usage, invoices and payment settings".
- Card "Current plan": plan name, status badge, then one of:
  - With a subscription: "Trial ends", "Renews on" / "Ends on", "Seats", and a note for a gifted plan, a manually paid plan ("Paid manually. It does not renew by itself: …") or a team plan ("Provided by your team. The team owner manages this subscription.").
  - Trial ended: "Your free trial ended on {date}. Your data is kept and you can still view it; choose a plan below to keep adding, calling and sending."
  - Trial running: "Free trial with {Pro} features: {n} days left (until {date}). Choose a plan to keep going after that."
  - Buttons: **Payment methods & invoices**, **Cancel subscription**, **Keep my subscription**, **Pay for the next period**. Offer box "Save with Annual" with **Switch to Annual**.
- Card "Usage" (limits reset at midnight in the user's time zone): "Carrier records", "Emails sent today", "AI messages this month", "FMCSA leads saved today", "Generated leads this month", "Lead generator profiles", "Sequences", "Automations", "File storage" or "File storage (shared by your team)". Each meter shows use against the plan's limit.
- Section "Plans": "Team seats" input (team owner with no subscription), plan cards with name, price, unit and feature list. The Free card is hidden while the trial is on. Card buttons: "Current plan", **Downgrade to Free**, "Not available yet", **Switch to {plan}** (confirm "Switch to {plan}?"), "Create a team first", and **Pay for {plan}** / **Start {n}-day trial** / **Upgrade to {plan}**.
- Card "Have a code?": "Enter your code", **Redeem**, "Codes for free months apply here. Discount codes go on the checkout page when you upgrade." Shown only with no subscription or a gifted one. Errors: "That code is not valid or can no longer be used", "You have already used this code", "That is a discount code: enter it on the checkout page when you upgrade".
- Card "Payment history": Date, Description, Period, Amount, Status, "Invoice". Empty state "No payments yet".
- Card "Partner program" with **Open partner page** (partner accounts only).
- Modal "Cancel subscription?": "Why are you leaving? (optional)" with six reasons and a comment box, **Keep my plan**, **Cancel subscription**. Toast "Cancellation scheduled for the end of the billing period".
- Modal "Welcome to {plan}": "Now unlocked" list and **Start using {plan}**. It shows after checkout, a redeemed code or a gift.
- Checkout return banners: "Checkout finished. Waiting for {provider} to confirm your subscription…", "Your subscription is active. Thank you.", "Checkout was canceled. No charge was made.", each with **Dismiss**.
- **Manual payment (bank wire, USDT, Taptap Send):**
  - **Pay for {plan}** opens the modal "Pay for {plan}": "Amount", "Reference (include it with the payment)", "1. Pay with one of these" (method tabs, details, **Copy address**, **Copy details**, a QR code and "Send exactly {x} USDT" for USDT), "2. Tell us you paid" ("Paid with", "Transaction ID", "Note (optional)"). Footer **Cancel this payment**, **Later**, **I've paid**.
  - Page banners: amber "Waiting for your payment of {amt} for {plan}. …" with **Pay or report payment**; blue "Payment under review: …" with **View**; red "We could not confirm payment {ref} for {plan}: {reason}".
  - With no method set up: "Payment details are not set up yet. An administrator needs to add them before plans can be purchased."
  - A manual plan has no **Cancel subscription**, no **Switch to** and no portal button.
- **Partner page:** header "Partner program". Not a partner: "This account is not a partner account" with a line about writing from the Contact page. Partner: card "Your link" with **Copy link** (toast "Link copied") and the warning "The link is turned off right now." when off; stat cards "Link clicks", "Sign-ups", "Commission earned", "Waiting to be paid"; table "By month" (empty state "Nothing yet", "Share your link. Sign-ups and commission show here by month."); card "Payouts". Totals only: referred people are never listed. The page has no sidebar item.
- **Automatic:**
  - The trial counts from sign-up and has the Pro plan's limits. Afterwards the account is read-only. A partner link can give a longer trial.
  - A manual plan starts when an admin confirms the payment ("usually within one business day"). An exact USDT transfer can confirm on its own. There is no auto-renew; a reminder comes 3 days before the end.
  - A plan given by an admin shows a celebration on the next app open. Plan codes work once per user.

Gating: subscription actions are for the subscription owner. Only the team owner can buy the Teams plan. A gifted plan has no card actions.

Live data: a local install defaults to an unconfigured online provider and shows "Not available yet". To match production the demo needs the manual provider and at least one payment method. Approval needs an admin. The Partner page needs a partner record.

### Settings

Route `/app/settings` (`?tab=`). Files: `client/src/pages/account/Settings.jsx`, `client/src/components/settings/SecurityPanel.jsx`, `client/src/components/account/GoogleLink.jsx`, `client/src/components/calling/CallingSettings.jsx`, `client/src/components/email/MailingAddressField.jsx`; `server/src/routes/profile.js`, `settings.js`, `calendar.js`, `aiSettings.js`, `telephony.js`, `push.js`.

- Header: "Settings", "Your profile, security, preferences and data".
- Tabs: "Profile", "Security", "Appearance", "Notifications", "Calendar", "Calling", "Email & integrations", "AI", "Data & account".
- **Profile:**
  - Card "Photo": **Upload**, **Remove**.
  - Card "Profile": "Full name", "Email" (cannot be changed; "Verified" / "Not verified yet"), "Phone", "Company name", "Time zone", "Bio", "Role: {roleName}", **Save profile** (toast "Profile saved").
  - Card "Invoice branding": "Drop your logo here or choose a file", **Upload logo** / **Replace logo**, **Remove** (confirm "Remove your logo?"). PNG or JPEG only.
- **Security:**
  - Card "Change password": "Current password", "New password" with a checklist ("At least 8 characters", "A letter", "A number"), "Confirm new password", **Update password**. Other sessions are signed out.
  - Card "Google sign-in": "Google account linked" or "No Google account linked", **Unlink** (confirm "Unlink your Google account?"), **Set a password**.
  - Card "Active sessions": **Sign out other sessions**, rows with "This device" and a sign-out X per session.
  - No two-step sign-in was found.
- **Appearance:** card "Theme" with "Light", "Dark", "Match system". Saves at once (toast "Theme saved").
- **Notifications:**
  - Card "Notification preferences" (saves at once, toast "Preferences saved"): "In-app notifications", "Email notifications", "Follow-up reminders", "Daily digest email", "Community replies".
  - Card "Push notifications": switch "Send push notifications"; "What to send" with ten switches: "Driver issues and off-route alerts", "Driver check-ins and check calls due", "Email replies and bounces", "Follow-ups due and missed calls", "Invoices past due", "Documents expiring", "FMCSA watchlist changes", "Carrier onboarding (signatures and documents)", "Team and assigned carriers", "Everything else (billing, automations, lead generators, marketplace, community, training)". Note "Alerts you turn off here still appear in the bell menu."
  - "This device": **Turn on for this device**, "On for this device", **Send a test**, **Turn off on this device**. "Devices ({n} of {max})" with **Test** and remove (confirm "Remove this device?").
- **Calendar:** card "Calendar feed". **Create calendar link**, then "Your private calendar link" with **Copy**, checkbox "Leave out carrier, broker and customer names", **Add to Google Calendar**, **Open in Apple Calendar or Outlook**. When on: **Create a new link** (confirm "Create a new link?") and **Turn off** (confirm "Turn off the calendar link?"). The link is shown only once.
- **Calling:**
  - Card "How calls are placed": "Default phone app", "Google Voice", "8x8 Work", "RingCentral app", "Dialpad app", "Zoom Phone", "Microsoft Teams", "callto: link", "SIP softphone", "Custom link", "Twilio bridge (automatic logging)". SIP and Custom have "Link template". Twilio has "Account SID", "Auth token", "Caller ID", "Your phone". Test button **Show example link** / **Check Twilio connection**.
  - Card "Automation around each call": "Open the log-call form as soon as a call starts", "Power dialer: move to the next carrier after you save", "Warn before calling outside 8 AM–7 PM on weekdays, carrier local time", "Log unanswered and busy calls automatically" (Twilio only). Note "Calls are never placed without your click. Do-not-call carriers are always blocked."
  - **Save calling settings** (toast "Calling settings saved").
- **Email & integrations:** card "Email signature" with **Manage mailboxes**, "Signature", "Mailing address", **Save signature** (toast "Signature saved"). Card "Connected services" with status rows and **Open**.
- **AI:** card "AI" with the badge "Using your own key" / "Using DispatchDesk AI" / "AI is off". "Provider" ("Claude by Anthropic", "OpenAI", "Google Gemini", "Groq", "OpenRouter", "Other OpenAI-compatible"), "Model", "Base URL", "API key". **Save** (toast "AI key saved"), **Test**, **Remove** (confirm "Remove your AI key?"). Calls made with the user's own key do not count against the plan's limit.
- **Data & account:** card "Export your data" with **Download export** (a JSON file; no uploaded files, no credentials). Card "Delete account" with **Delete my account**, then modal "Delete account permanently": "Password", 'Type "DELETE" to confirm', **Delete account**. Deletion is blocked for the owner of a team with other members, and with a live online subscription.

Gating: no tab has a role or plan gate. A trial-locked account cannot save any setting. Export still works.

Live data: push needs a production build, HTTPS and browser permission, so a local capture likely cannot turn it on. The Google card shows only when Google sign-in is set up or linked. AI **Test** and the Twilio check call outside services. Calendar links use the app URL. Fixtures needed.

### Browser extension

Route `/app/extension`. Files: `client/src/pages/calling/ExtensionSetup.jsx`; `server/src/routes/extension.js`, `tokens.js`; the extension itself is in the `extension/` folder.

- Header: "Browser extension", "Call carriers and add USDOT or MC numbers to your CRM from FMCSA SAFER, load boards and any other site".
- Card "Set up in three steps":
  1. "Download the extension": **Download v{version}** saves `dispatchdesk-clicker.zip`.
  2. "Install it in Chrome or Edge": unzip, open `chrome://extensions` or `edge://extensions`, "Turn on Developer mode, click Load unpacked and choose the unzipped folder.", "Pin DispatchDesk Clicker to the toolbar."
  3. "Connect it to your account": "Token name", "Expires" ("In 30 days" / "In 90 days" / "In 1 year" / "Never"), **Create token**. Then "Copy this token now. It won't be shown again.", **Copy**, "Paste it on the extension's settings page and click Save and test.", and the link "Create another token".
- Card "What it does": "Lists numbers on the page.", "Click to call.", "Adds carriers.", "Right-click.", "Workspace." (Alt+Shift+D), "Side panel." (log the outcome with keys 1 to 8).
- Card "Privacy" with four points.
- Card "Your tokens": Name, Status ("Active" / "Expired" / "Revoked"), Last used, Expires, Created, **Revoke** (confirm "Revoke token?"). Empty state "No tokens yet", "Create one above to connect the extension."
- **Shortcuts:** Alt+Shift+D opens the workspace. Number keys log the call outcome in the side panel.
- **Automatic:** the zip is built with this server's address inside. A token is shown once. At most 10 active tokens: "You can have at most 10 active tokens. Revoke one first." Tokens cannot reach the tokens, admin, billing, team or account-security routes.

Gating: no role, plan or work area gate. A trial-locked account cannot create or revoke tokens. Download still works.

Live data: the server address shown and put in the zip is the app URL, so a local demo shows localhost. The extension's own screens (popup, side panel, settings page) need the extension loaded in a real Chrome.

### Notifications

Route `/app/notifications`. Files: `client/src/pages/account/Notifications.jsx`; `server/src/routes/notifications.js`. Not in the sidebar: reached from the bell menu **View all** and the command palette.

- Header: "Notifications", "Follow-up reminders, team updates, billing and system messages".
- Buttons: **Mark all read** (only with unread items; toast "All notifications marked as read") and **Settings** (opens Settings, Notifications tab).
- Tabs: "All", "Unread" (with a count).
- Row: unread dot, title, type badge, body, time. A click marks it read and opens its link. Icons "Mark as read" and "Delete notification" (no confirm).
- 25 per page. No bulk select or bulk delete. No type filter.
- Empty states: "No notifications yet" / "No unread notifications".
- Types seen: training, community replies, moderation, team, assignment, billing, plan gift, plus the push categories listed under Settings.

Gating: none.

Live data: the demo needs seeded notifications of several types, some unread, with links to real demo records.

### App header and user menu

Files: `client/src/layouts/AppLayout.jsx`, `client/src/components/CommandPalette.jsx`, `client/src/components/market/FloatingDock.jsx`, `client/src/components/tour/*`, `client/src/components/billing/TrialBanner.jsx`, `client/src/components/announcement/AnnouncementBar.jsx`.

- **Sidebar:** Dashboard, then the groups "Leads", "Sales", "Dispatch", "Outreach", "Grow", "Account". Items are filtered by permission, feature setting and team work area. Count badges on Prospecting, Follow-ups and Today ("99+" at most). **Collapse sidebar** / **Expand sidebar** (remembered). On a phone: **Open menu** / **Close menu**.
- Sidebar footer: four clocks PT / MT / CT / ET, lit during business hours; a "Leads saved today" bar that links to Billing; the chip "Free trial · {n} days left" with **Upgrade**, or "Trial ended" with **Choose a plan**.
- **Header:** search "Search carriers, MC or DOT" (Enter opens the carrier list; carriers only); **Jump to** with "Ctrl K"; theme button (light, dark, system); bell; user button.
- **Bell menu:** "Notifications", **Mark all read**, the last 8 items, "You're all caught up.", "Couldn't load notifications. Try again", **View all**.
- **User menu:** name, email, role and team. Items "Settings", "Billing", "Take the tour", "Install app" or "Add to Home Screen" (opens the modal "Add DispatchDesk to your Home Screen" with 3 steps), "Public site", "Log out".
- **Command palette:** input "Search carriers, loads, brokers and pages". Groups "Carriers", "Loads", "Brokers" (the last two only with the Dispatch area; at least 2 characters), "Actions" ("Add carrier", "Log a load", "Start dialer session", "New email", "Ask the AI dispatcher", "FMCSA lookup by USDOT or MC", "Calculate rate per mile") and "Go to". Empty: "No matches for "{query}"".
- **Shortcuts:** Ctrl/⌘+K opens or closes the palette; / opens it when not typing; ↑ / ↓ move; Enter opens; Esc closes the palette and menus; Alt+M opens "Market map". The tour copy also names N and / on Follow-ups and outcome keys 1 to 8 in the dialer.
- **Floating dock** (bottom right): **AI** (opens the AI page) and **Map** (modal "Market map": colour by "Time zones" / "Carriers" / "Your carriers"; panels "Trip" / "State").
- **Product tour:** starts once per page on the first visit, on desktop only, after the welcome tour. "Take the tour" in the user menu starts it by hand. Buttons **Next**, **Back**, **Done**, **Skip tour**. Tours: welcome (12 steps), lead generator, dialer, fleet, email, follow-ups.
- **"Getting started" checklist** on the Dashboard: "Choose how you call", "Connect your mailbox", "Create a sequence", "Generate your first leads", "Start the power dialer", "Install the Chrome extension", "Add a truck to the fleet map"; "{n} of 7 done"; **Take the tour**, **Hide**.
- **Banners under the header**, in order:
  - Connection notice with **Retry now**.
  - Announcement bar set by an admin, with "Learn more".
  - Verify banner "Verify your email address to secure your account" or "Verify your email to start saving changes. Until then you can look around." with **Resend link**.
  - Trial banner: "Free trial: {n} days left (until {date})." with **See plans**; "Your free trial has ended. …" with **Choose a plan**; "Your last payment did not go through. Update your card to keep your plan." with **Update payment method**.
- Error screens: "DispatchDesk was updated" with **Reload**; "Something went wrong on this page" with **Try again** / **Go back** / **Reload page**.

Gating: the Admin item needs the admin permission. The trial banner is not shown to paid or gifted accounts. The tour starts on its own only on desktop.

Live data: "Install app" shows only when the browser offers it (production). The verify banner needs platform mail. Trial text depends on when the demo user was created; an old account is read-only. Mark the tours as done before captures or they cover the page. Badges need follow-ups, queue items and Today rows.

### Planned articles (Account)

Shot counts for the main articles come from the inventory. The others are estimates. Merged: redeeming a code is a section of the billing article, the product tour and checklist are a section of the "find your way around" article, and the Notifications page is part of the notifications article.

| Slug | Title | Shots |
|---|---|---|
| `how-to-manage-billing-and-plans` | How to manage your plan and billing (with redeeming a code) | about 12 |
| `how-to-pay-for-a-plan` | How to pay for a plan by bank wire, USDT or Taptap Send | about 6 |
| `how-the-free-trial-works` | How the 14-day free trial works | about 4 |
| `how-to-use-the-partner-program` | How to use your partner link and track commission | about 4 |
| `how-to-use-settings` | How to set up your account in Settings | about 13 |
| `how-to-choose-how-you-call` | How to choose your calling provider (Google Voice, RingCentral, Twilio and more) | about 4 |
| `how-to-set-up-notifications` | How to set up notifications, push alerts and the daily digest (with the bell and the Notifications page) | about 9 |
| `how-to-connect-your-calendar` | How to add loads and follow-ups to Google Calendar, Apple Calendar or Outlook | about 4 |
| `how-to-use-your-own-ai-key` | How to use your own AI key | about 3 |
| `how-to-brand-your-invoices` | How to add your logo to invoices (may become a section of the Invoices article) | about 3 |
| `how-to-export-or-delete-your-account` | How to export your data or delete your account | about 3 |
| `how-to-secure-your-account` | How to change your password and manage sessions | about 4 |
| `how-to-install-the-browser-extension` | How to install and connect the DispatchDesk browser extension | about 9 |
| `how-to-call-from-any-website-with-the-extension` | How to call and add carriers from any website (optional; needs capture of the extension itself) | about 5 |
| `how-to-find-your-way-around-dispatchdesk` | How to find your way around DispatchDesk (with the product tour and checklist) | about 12 |
| `how-to-search-and-use-keyboard-shortcuts` | How to search and use keyboard shortcuts (Ctrl+K) | about 5 |
| `how-to-install-dispatchdesk-on-your-phone` | How to install DispatchDesk on your phone or computer | about 4 |

### To check (Account)

- Billing: the production billing provider and which manual methods are filled in are database settings. Confirm before writing "bank wire, USDT or Taptap Send".
- Billing: how a manual subscriber adds Teams seats (no control for a running plan). Changing plan works: the page offers **Pay for {other plan}**, and the server accepts it for a manually paid plan (`routes/billing.js`, `renewingManual`). When that payment is approved, the new plan starts that day and replaces the current one; it is refused only for a plan paid online or given by a code or gift.
- Billing: the Partner empty state points to a "Contact page", but the app has no `/contact` route. Possible copy bug.
- Billing: manual payments seem to have no "Invoice" link in "Payment history". Inferred, not tested.
- Billing: **Cancel subscription** shows for a plan given by an admin, but the server would refuse it. Possible bug; do not document.
- Billing: the "Dispatch training entitlement" feature line shows only if a plan has the training flag. No default plan has it.
- Billing: plan prices, limits and the trial length are database values and may differ from the code defaults. Read them from production before writing.
- Settings: the maximum number of push devices was not confirmed.
- Settings: the server's size and type checks for the profile photo were not read.
- Settings: the row names in "Connected services" come from the server and were not read.
- Extension: the extension's own screens (settings page, popup, side panel) were not inventoried.
- Extension: the page says outcome keys 1 to 8, but the app has ten call outcomes on keys 1 to 9 and 0. Check against the extension.
- Extension: the page says the calling provider is set in the Power dialer settings. The same settings are also in Settings, Calling.
- Notifications: the full list of notification types across the app was not collected.
- Notifications: whether "Mark as read" and delete work on a trial-locked account was not verified.
- Shell: the exact conditions for "Install app" and "Add to Home Screen" were not read.
- Shell: the page shortcuts on Follow-ups (N and /) and in the dialer (1 to 8) are quoted from tour copy only. The Power dialer section lists keys 1 to 9 and 0.
- Shell: the text of the connection notice was not read.
- Shell: page tours find their targets by text, so they break if a label changes.

## Article list and size

Overlaps merged across the sections above:

- `how-to-import-a-rate-confirmation` appears under Loads and the Rate calculator. It is one article.
- `how-to-choose-how-you-call` (Settings) is the same article as `how-to-set-up-calling`.
- `how-to-use-your-own-ai-key` (Settings) is the same article as `how-to-add-your-own-ai-key`.
- `how-to-brand-your-invoices` (Settings) is the same article as `how-to-add-your-logo-to-invoices`.
- `how-to-manage-billing-and-plans` is the same article as `plans-and-billing`.
- `how-to-find-your-way-around-dispatchdesk` becomes a section of `getting-started`.

After merging there are about 95 planned articles and about 550 screenshots:

- **Main articles: 42.** One per sidebar item (35, Marketplace left out), the carrier page, and the cross-cutting ones (Getting started, Connect your mailbox, Calling setup, Invite your team, Plans and billing, Notifications).
- **Sub-flow articles: about 53.** These are the smaller "How to …" pages listed in each group.

## Decisions needed before step 2

1. **Scope.** All 95 articles, or the 42 main ones first and the sub-flow articles after? A sub-flow left out for now stays as a section inside its main article, so nothing is undocumented.
2. **Reply detection wording.** Your brief says replies and bounces are detected only for app-password mailboxes. The code also lets a Microsoft sign-in mailbox turn it on ("Turn on with Microsoft"). Is that live in production? If you are not sure, the articles will say what your brief says and not mention the Microsoft path.
3. **Prices and limits.** Plans are stored in the database. Should the articles print prices and limits (you confirm the production numbers), or say "your plan's limit" and point to the Billing page? The second never goes out of date.
4. **Payment methods.** Is it right to name "Bank wire (SWIFT)", "USDT (crypto)" and "Taptap Send" as the methods a customer sees? This depends on what is filled in on production.
5. **Trial length.** The sign-up page says 14 days. Confirm production uses 14, so the articles can say it.
6. **Map screenshots.** Fleet map and Market need map tiles from outside. Allow map tiles only (every other outside request stays blocked), or serve saved tiles from a fixture?
7. **Help link in the public header.** The header already has seven items. Add "Help" there, or only in the footer and the app?
8. **Title format.** Your brief says "How to … | DispatchDesk Help". The rest of the site uses "… · DispatchDesk". Keep the brief's format?
9. **Training article.** The Training page is in the sidebar while the training program setting is off. Write the article for what customers see today?
10. **App copy that disagrees with the code** (listed under each "To check"). Leave the app as it is and only write the articles correctly, or fix the copy in this branch too?
