# Chrome Web Store listing: DispatchDesk Companion

Everything to paste into the Chrome Web Store Developer Dashboard. Check each claim against the extension before you change the text.

Build the files first:

```
node tools/extension-store/build.mjs     # dist/dispatchdesk-companion-store-<version>.zip
node tools/extension-store/shots.mjs     # assets/*.png
```

## Package

Upload `tools/extension-store/dist/dispatchdesk-companion-store-<version>.zip`.

The store build points at `https://dispatchdeskcrm.com`, has that site as a normal site permission, and leaves out the "any site" optional permission that the self-hosted zip has.

## Store listing tab

**Name** (from the manifest): DispatchDesk Companion

**Summary** (from the manifest, 132 characters at most):

> Click to call carriers, work your call queue in a side panel, and tile DispatchDesk next to your web dialer.

**Category:** Workflow & Planning (second choice: Communication)

**Language:** English (United States)

**Description:**

```
DispatchDesk Companion connects your browser to your DispatchDesk account, the CRM for truck dispatchers. You need a DispatchDesk account to use it.

WHAT IT DOES

Call from any page
Click the toolbar button on FMCSA SAFER, a load board or any other site. The extension lists the phone, USDOT and MC numbers on that page. Click Call to place the call through the calling app you chose in DispatchDesk.

Add carriers
Click Add to CRM next to a USDOT or MC number. The carrier record comes from the FMCSA census and is saved to your carrier list. Click Find to open a carrier you already have.

Call panel
A side panel shows the next carrier in your call queue with its local time, your call script, the ten call outcomes on keys 1 to 9 and 0, notes and a follow-up time. Save and move to the next carrier without leaving the page.

Workspace
Open workspace (Alt+Shift+D) puts the DispatchDesk power dialer on the left of the screen and your web dialer on the right. It works with Google Voice and Microsoft Teams, and with an 8x8 Work, RingCentral, Dialpad or Zoom tab that is already open.

Time zones and map
The popup shows the time in every US time zone and a map of the states. Dim states are outside calling hours, weekdays 8 AM to 7 PM local time.

Right-click
Select a phone number on a page and right-click to call it. Select a USDOT or MC number to look it up.

YOU STAY IN CONTROL

- A call starts only when you click. The extension never dials by itself and never sends texts.
- A page is read only when you click the toolbar button. Nothing runs on websites in the background.
- The extension talks only to your DispatchDesk account.
- The extension gets its own access token from your signed-in DispatchDesk account. The token is stored in this browser only. You can revoke it in DispatchDesk at any time.

SETUP

1. Sign in to DispatchDesk in this browser.
2. Click the extension button. It connects to your account by itself. There is no token to copy or paste.
```

**Store icon:** `extension/icons/icon128.png`

**Screenshots** (1280x800): `assets/screenshot-zones.png`, `assets/screenshot-scan.png`, `assets/screenshot-panel.png`

**Small promo tile** (440x280): `assets/promo-tile-440x280.png`

**Official URL / homepage:** https://dispatchdeskcrm.com

**Support URL:** https://dispatchdeskcrm.com/help

## Privacy practices tab

**Single purpose:**

> Lets a DispatchDesk user call carriers, add them to the CRM and log calls from any web page, using their own DispatchDesk account.

**Permission justifications:**

| Permission | Justification |
|---|---|
| `activeTab` | Reads the visible text of the current tab only when the user clicks the toolbar button, to list the phone, USDOT and MC numbers on it. |
| `scripting` | Runs that one read of the current tab after the click. No script stays on the page. |
| `storage` | Keeps the user's access token, the workspace split, the Google Voice account choice and the map open or closed, in this browser. |
| `contextMenus` | Adds "Call with DispatchDesk" and a USDOT/MC lookup to the right-click menu for selected text. |
| `notifications` | Shows the result of a right-click call or lookup. |
| `sidePanel` | Shows the call panel, where the user logs the outcome of a call. |
| `system.display` | Reads the screen size to tile the two workspace windows side by side. |
| Host: `dispatchdeskcrm.com` | The user's DispatchDesk account. The extension asks this site once for its own access token, using the session of the user who is signed in there, and then sends all requests here with that token. |
| Host: `voice.google.com` | Finds the user's open Google Voice tab, so a call loads there and the tab can be placed in the workspace. |
| Hosts: `work.8x8.com`, `app.ringcentral.com`, `dialpad.com`, `app.zoom.us` | Finds the user's open web dialer tab, to place it in the workspace. The pages are not read or changed. |

**Remote code:** No. All code is in the package.

**Data usage.** Tick these, because the extension handles them:

- **Authentication information:** the access token the extension gets from the user's signed-in DispatchDesk account, stored in this browser and sent only to that account.
- **Website content:** phone, USDOT and MC numbers found on a page. A number leaves the browser only when the user clicks Call, Find or Add to CRM for it, and goes only to the user's DispatchDesk account.

Then confirm the three statements: data is not sold, not used for purposes unrelated to the single purpose, and not used for creditworthiness or lending.

**Privacy policy URL:** https://dispatchdeskcrm.com/privacy

## Distribution tab

- Visibility: Public
- Regions: all regions
- Price: free

## Notes for the reviewer (Test instructions box)

The extension needs a DispatchDesk account. Give the reviewer a test account, not a real customer's account, and paste this with its email and password:

```
The extension needs a DispatchDesk account.
1. Install the extension. It opens https://dispatchdeskcrm.com/login.
2. Sign in with the test account below. The extension connects by itself.
3. Click the extension button on any page with a phone, USDOT or MC number.
Username: <test account email>
Password: <test account password>
```
