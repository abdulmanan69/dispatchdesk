# DispatchDesk Companion (browser extension)

Calls carriers through your DispatchDesk calling provider, works your call queue from a side panel, tiles DispatchDesk next to Google Voice, and adds USDOT/MC numbers to your CRM from any web page. It's a Manifest V3 extension for Chrome and Edge (version 116 or later), with no build step and no remote code.

The version number is in `manifest.json` and on the download button in DispatchDesk.

## Install

1. In DispatchDesk, open **Browser extension** and click the **Download** button (the button also shows the version number). The zip already points at your server (`config.json`).
2. Unzip it.
3. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge) and turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped `dispatchdesk-companion-<version>` folder.
5. The extension connects by itself, with the DispatchDesk account you are signed in to in this browser. If you are signed out, it opens the sign-in page and connects as soon as you are in the app. Nothing is copied or pasted. (A personal access token still works: paste one on the settings page and click **Connect**.)

To install from this repository instead, load the `extension/` folder and type your app URL on the settings page.

To update, download the new zip, replace the folder, and click the reload icon on the extension's card in `chrome://extensions`.

## Use

### Workspace

**Open workspace** in the popup, or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>, tiles two windows on the screen the browser is on:

- **Left:** the DispatchDesk power dialer.
- **Right:** your calling app, when it runs in the browser:
  - **Google Voice:** `voice.google.com/u/0/calls`.
  - **Microsoft Teams:** the Teams web app.
  - **8x8 Work, RingCentral, Dialpad, Zoom:** when the web app is already open in a tab (`work.8x8.com`, `app.ringcentral.com`, `dialpad.com/app`, `app.zoom.us`), that tab moves to the right. The extension does not open these web apps for you. Open the web app first, then open the workspace.
  - **Desktop apps** (the same four as desktop apps, or your phone app): no right window opens, because the desktop app takes the call.

Pressing it again re-tiles and focuses the same windows instead of opening new ones. Calls placed from the extension open in the right-hand window. Choose a 50/50 or 60/40 split on the settings page. Change the shortcut at `chrome://extensions/shortcuts`.

### Call panel (side panel)

Open it with **Call panel** in the popup. It also opens by itself when you call from a page or the right-click menu. It shows:

- **Carrier:** the current carrier from today's call queue, or the one you just called from a web page. Its name, MC/DOT, location, local time and calling window are shown.
- **Script:** the first lines of your call script, with merge fields filled in.
- **Call:** dials through your provider. If the outside-hours warning is on in your calling settings and it is outside the carrier's calling hours, the panel shows the warning with a **Call anyway** button, and nothing is dialed until you click it. Google Voice loads in your already-open, signed-in Voice tab for the account chosen in Options (u/0, u/1, …), or in the workspace window, or in one reused tab. You still press Call in Google Voice.
- **Outcome:** buttons for the ten outcomes, also on keys <kbd>1</kbd>–<kbd>9</kbd> and <kbd>0</kbd>, plus notes. **Wrong number** (<kbd>9</kbd>) schedules no call-back. **Do not call** (<kbd>0</kbd>) turns on do-not-call for the carrier and stops its sequences.
- **Follow-up:** Automatic, Tomorrow 9 AM (carrier's local time), Next week, Pick a time, or None. **Save and next** (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>) logs the call with its attempt, so the provider and duration are kept, then moves on.
- **Send email:** sends a saved template through your connected mailbox. Without a mailbox, it opens Email → Mailboxes in the app.
- **Skip** (<kbd>S</kbd>) moves to the next carrier.

### Time zones and map

The popup lists six US time zones (Eastern, Central, Mountain, Pacific, Alaska, Hawaii) with the time in each.

- **Show map** opens a tile map of the states, colored by time zone. **Hide map** closes it. The popup remembers the choice.
- A dim zone or state is outside calling hours (weekdays, 8 AM to 7 PM local time).
- Click a state for its name, zone, local time and calling window.
- The clocks come from the browser. Nothing is sent to a server.

### Look

The popup, the call panel and the settings page use the theme (light, dark or match system) and the accent color of
your DispatchDesk account (Settings, Appearance). The extension reads them when it connects and each time the call
panel comes back into view, so a change in the app shows in the panel within about a minute. Not connected: the device
theme and the teal accent.

### Page scan and right-click

- **Toolbar button:** lists the phone, USDOT and MC numbers on the current page.
  - **Call** places the call with the provider you chose in DispatchDesk and opens the call panel for that carrier, so logging the outcome is one click. Outside the carrier's calling hours (with the warning on), the popup shows the warning with **Call anyway**.
  - **Find** opens the carrier if it's already in your CRM.
  - **Add to CRM** fetches the record from the FMCSA census and saves it to your carrier list.
- **Right-click selected text:** call it (opens the call panel too), or look up a USDOT/MC number. Outside the carrier's calling hours (with the warning on), the right-click call is not placed: the carrier opens in the call panel, where **Call** offers **Call anyway**.

## Permissions

| Permission | Why |
|---|---|
| `activeTab`, `scripting` | Read the current page only when you click the toolbar button |
| `storage` | Your app URL, token and workspace preferences |
| `contextMenus`, `notifications` | Right-click call and lookup |
| `sidePanel` | The call panel |
| `system.display` | Screen size, to tile the workspace windows |
| Sites `voice.google.com`, `work.8x8.com`, `app.ringcentral.com`, `dialpad.com`, `app.zoom.us` | Find your open dialer tab, to place it in the workspace. The pages are not read |

## Privacy and security

- **Page access:** pages are read only when you click the toolbar button (`activeTab`). There are no content scripts on websites.
- **Token:** stored in `chrome.storage.local` in this browser only.
  - It can't open admin, Settings, AI key, team, token, push, calendar link or account-security endpoints, and it can't start, change or cancel a plan. It also can't make public links (carrier portal, tracking, driver location), send invoices or statements, or export CSV files.
  - Revoke it any time in DispatchDesk.
- **Network:** the extension only talks to the DispatchDesk server you connected.
- **Calls:** a call is placed only after you click. The extension never dials by itself, and texts are never sent by it.
