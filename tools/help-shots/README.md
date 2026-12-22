# Help Center articles: how to write one and make its screenshots

Public pages at `dispatchdeskcrm.com/help/<slug>`. One "How to …" article per app page, plus smaller articles for big sub-flows. Every step has an annotated screenshot: orange boxes and numbered circles that match the numbered list above the picture.

The finished example to match in style and quality is `how-to-use-sequences` in `server/src/content/helpArticles.js` (pictures in `client/public/img/help/how-to-use-sequences/`).

The inventory of every page (options, gating, planned articles, things to check) is `docs/help-center-plan.md`.

## Accuracy rules (the most important part)

- Check every sentence against the code before you write it. Read the page component and the server route it calls.
- Write UI labels exactly as the app shows them, in `**bold**`. Copy them from the JSX, then confirm them in the screenshot.
- Never invent features, numbers, prices, limits, integrations, customers or results.
- Do not print prices or plan limits. Say "your plan's limit" and point to **Billing** in the app or to [the pricing page](/pricing).
- Say when something depends on the plan, the role, the team work area or a feature switch (`server/src/lib/plans.js`, permission checks in the routes).
- If you are unsure, read the code. If it is still unclear, leave the sentence out and list it in your report.
- Describe what production does. Production has one-click Google and Microsoft mailbox sign-in. Replies and bounces are detected only for app-password (IMAP) mailboxes with **Detect replies and bounces** turned on. Sequence emails, bulk email and truck posts never go out through a Google one-click mailbox; a Gmail address needs an app password for those, and Microsoft one-click works.
- Payment is manual for now. Describe what the Billing page shows. Do not promise card payment.
- The Marketplace is switched off in production: do not mention it. Skip everything under Admin.
- Calls start only when the user clicks the call button (or presses C in the Power dialer). Never say the app dials by itself.
- If the app's own text disagrees with the code, write what the code does and list the mismatch in your report. Do not change app code.

## Writing style

- Plain, friendly, simple English. Second person ("you"). Short sentences. No hype. No long dashes (the tests reject them).
- Title starts with "How to ". Intro is one or two lines saying what the page is for.
- Each step: a short title, one or two sentences, then a numbered list whose numbers match the marks in the screenshot right after it.
- Cover every option on the page: tabs, buttons, filters, settings, dialogs, bulk actions, keyboard shortcuts.
- "Good to know" holds limits, plan or role notes, and what happens next. Three to seven items.
- `related` lists slugs of other help articles (see the list in `ORDER` in `helpArticles.js`). Only slugs from that list.
- `description`: 110 to 165 characters, plain sentence, for search results.

## Article shape

Each batch has its own file in `server/src/content/help/` exporting `ARTICLES`. Edit only your own file.

```js
{
  slug: 'how-to-use-the-carrier-list',
  group: 'leads',            // start | leads | sales | dispatch | outreach | grow | account
  title: 'How to use the Carrier list',
  description: '…110 to 165 characters…',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'carrier-crm',    // optional: a slug from server/src/content/featurePages.js
  appPath: '/app/carriers',  // optional: where this lives in the app
  appLabel: 'Open the Carrier list',
  intro: '…',
  lead: 'The orange numbers in each screenshot match the numbered steps above it.',
  steps: [
    { title: 'Open the Carrier list', body: [
      { p: 'Click **Carrier list** in the menu on the left.' },
      { ol: ['Click **Add carrier** to add one by hand.', 'Use **All stages** to filter by pipeline stage.'] },
      { img: img('how-to-use-the-carrier-list', '01-carrier-list.jpg', 0, 0, 'The Carrier list with the Add carrier button and the stage filter marked') },
      { note: 'A short caution or tip.' },
      { ul: ['A plain bullet list.'] },
    ] },
  ],
  goodToKnow: ['…'],
  related: ['how-to-add-a-carrier'],
}
```

Text may use `**bold**` and `[label](/path)` links (site paths only, for example `/help/<slug>`, `/pricing`, `/features/<slug>`). Leave the width and height as `0, 0`; `sizes.mjs` fills them in.

## Screenshots

Fictional data only. Never production, never a real account. Every carrier name, MC number, phone and email on screen must be fictional.

Each batch has its own local demo server (built client plus API on one port) with its own copy of the fictional "Northline Dispatch" database. You may change data in **your copy only**: through the app's own screens in Playwright, or with a small Prisma script that takes the copy's path as an argument (see `demo-plan.mjs`). Never open, copy or change `server/data/tutorial-demo.db` or any other database, and never run `dispatchdesk-tutorials/demo/db.mjs`, `seed-plan.mjs` or `story.mjs` (they write to the original).

1. Write one capture script per article in `tools/help-shots/articles/<slug>.mjs` using `lib.mjs`:

   ```js
   import { open } from '../lib.mjs';
   const s = await open({ port: Number(process.argv[2]), out: process.argv[3] });
   const { page } = s;
   await s.go('/app/carriers');
   await s.snap('01-carrier-list', { clip: page.locator('main'), marks: [
     [1, page.getByRole('button', { name: 'Add carrier' })],
     [2, page.getByRole('combobox').first()],
   ] });
   await s.close();
   ```

   - `snap(name, { marks, clip, pad, dim })`: a mark is `[number, locator]`, `[number, [locators]]` (one box around all) or `[null, locator]` (box, no number). `clip` crops to an element; without it the whole 1120×860 window is used.
   - It prints `MISSING` for a mark it cannot find and exits with an error. Fix the locator; never ship a picture with a missing mark.
   - The app's Select is a custom component: a button with `role=combobox`, options with `role=option`. Use `s.pick(combo, 'Option name')`.
   - For a tall card or dialog, make the window taller first (`page.setViewportSize({ width: 1120, height: 1800 })`), then set it back.
   - Outside requests are blocked. Do not open real links, phone links or outside sites.
   - Live outside data (FMCSA lookups, diesel prices, weather, AI answers) does not load locally. Patch the local API answer with `open({ fixtures: { '/api/path': (json) => ({ ...fictional data in the same shape the server returns... }) } })` or `page.route`. Read the server route to get the shape right. Fixture data must be fictional and realistic.
   - The film capture scripts in `dispatchdesk-tutorials/NN-slug/capture.mjs` have working selectors and fixtures for many pages. Read them for ideas. Do not run them.
   - Other fictional workspaces exist in the copy (`maya.01@…` to `maya.19@northline-dispatch.test`, same password, each seeded for one topic: 02 lead generator … 17 team/billing). Use `open({ email })` to sign in as one. Put that user on a plan first with `node tools/help-shots/demo-plan.mjs <copy.db> <email>` if a "trial ended" banner shows.
   - Do not print the demo password anywhere.

2. Run it, then draw the marks and write the JPEGs:

   ```sh
   node tools/help-shots/articles/<slug>.mjs <port> "<scratch>/shots/<slug>"
   python tools/help-shots/annotate.py "<scratch>/shots/<slug>" <slug>
   ```

   Output: `client/public/img/help/<slug>/NN-name.jpg`, at most 1280 px wide, aim for 50 to 150 KB (hard limit 260 KB).

3. Look at every picture. Make a contact sheet and read it with the Read tool:

   ```sh
   python tools/help-shots/sheet.py <slug> "<scratch>/shots/<slug>-sheet.jpg"
   ```

   Check: the right screen, real-looking fictional data (no empty states unless the step is about one), no tour popover or error toast covering things, each number on the thing the text names, labels in the text spelled as on screen, nothing cut off. Open single pictures when the sheet is too small to judge. Redo what is wrong.

4. Fill in the picture sizes and run the tests (from PowerShell; Git Bash cannot run vitest here):

   ```sh
   node tools/help-shots/sizes.mjs server/src/content/help/<your file>.js
   ```
   ```powershell
   Set-Location D:\dispatch\server; npx vitest run tests/help.test.js
   ```

## Do not

- Do not touch files outside your batch: other files in `server/src/content/help/`, `helpArticles.js`, `lib.mjs`, `annotate.py`, client code, `client/dist`, tests. If the shared tools lack something, work around it in your own script and say so in your report.
- Do not build the client, start or stop servers (other than restarting your own demo server if it died, with the command you were given), commit, push or deploy.
- Do not open `.env` files, `C:\Users\manan\.dispatchdesk`, or any database other than your demo copy.
- Do not send email, place calls or contact any outside service.
