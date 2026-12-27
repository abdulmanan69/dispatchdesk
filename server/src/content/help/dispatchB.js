/** Help Center articles (dispatchB). Plain data: see ../helpArticles.js for the article shape and the writing rules. */
const img = (slug, file, w, h, alt) => ({ src: `/img/help/${slug}/${file}`, w, h, alt });
const LEAD = 'The orange numbers in each screenshot match the numbered steps above it.';

const fleetMap = {
  slug: 'how-to-use-the-fleet-map',
  group: 'dispatch',
  title: 'How to use the Fleet map',
  description: 'See every truck on one map, open a truck to follow its trip, update its status and location, find trucks near a load and use the week board.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'The Fleet map shows where each of your trucks is, the road it will take and when it should arrive. This guide walks through every part of the page.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the Fleet map',
      body: [
        { p: 'The page has a truck list on the left and the map on the right. Your customers appear here on their own. So does any other carrier once it has a truck status, a position, a trip or a live location link.' },
        { ol: [
          'In the left menu, click **Dispatch** to open that group, then click **Fleet map**.',
          'Use **Find trucks near** to rank trucks around a pickup, or **Plan a trip** to plan the next trip for a truck.',
          'Click a status box (**Available**, **Loaded**, **Off duty**, **Maintenance**, **No status**) to show only those trucks in the list and on the map. Click it again to clear it. You can turn on more than one.',
          'The truck list. Click a truck to open it on the map.',
          'The map toolbar: fit, full screen and the map layers.',
          'The legend explains the colors and lines. It is shown on wide screens while no side panel is open.',
        ] },
        { img: img('how-to-use-the-fleet-map', '01-fleet-map.jpg', 1280, 941, 'The Fleet map page with the truck list on the left and trucks, routes and the legend on the map') },
      ],
    },
    {
      title: 'Search and filter the truck list',
      body: [
        { p: 'The filters change the list and the map together.' },
        { ol: [
          'Type in **Search trucks** to find a truck by company name, MC number, DOT number, phone or place.',
          'Filter by **Equipment**, by **State**, or by when the truck is free: **Any time**, **Ready now**, **By today** or **By tomorrow**.',
          'The counter shows how many trucks match, and how many have no location yet.',
          'Turn on **All carriers** to list every carrier, not only your fleet. Use it to put a carrier on the map for the first time.',
          'Each row shows the place and equipment, the lane of the current or next trip, the next stop with its expected time, and an **On time**, **At risk** or **Late** badge. A truck that shares live GPS also shows a **Live** line with its speed.',
          'On the right you see when the truck is free: **Ready**, or a time such as "in 10 hours".',
        ] },
        { note: 'Trucks that are **Off duty** or in **Maintenance** never count as ready in the **Available** filter.' },
        { img: img('how-to-use-the-fleet-map', '02-truck-list.jpg', 704, 1528, 'The truck list with the search box, the three filters, the All carriers switch and truck rows') },
      ],
    },
    {
      title: 'Read the map and choose layers',
      body: [
        { p: 'Drag the map to move it and use the plus and minus buttons at the bottom left to zoom. On a touch screen, move the map with two fingers.' },
        { ol: [
          '**Fit all** zooms the map so every truck is in view.',
          '**Full screen** makes the map fill the window. Click **Exit** to go back.',
          'The green box counts the trucks that share live GPS right now.',
          'Turn map layers on and off: **Trucks**, **Routes**, **Open loads**, **Weather** and **Parking**. The first three are on when you open the page.',
          'A truck pin shows the first letters of the company name in the color of its status. A truck with live GPS has a green glow and a tag with its last update and speed. Click a pin to open the truck.',
          'A white dot with a violet ring is an open load: a planned or booked load with no carrier yet. Click it to see the load.',
          'The legend: a solid line is the road ahead, grey is the part already driven, a dashed grey line is empty miles to the next pickup, and a dotted line is a straight-line estimate used until the road route is ready.',
        ] },
        { note: 'When you zoom out, trucks that are close together join into one circle with a number. Click the circle to zoom in.' },
        { img: img('how-to-use-the-fleet-map', '03-map-and-layers.jpg', 1280, 1304, 'The map toolbar with the layer buttons, a truck pin with a live tag, an open load dot and the legend') },
      ],
    },
    {
      title: 'Open a truck',
      body: [
        { p: 'Click a truck in the list or on the map. A panel opens on the map with everything about that truck.' },
        { ol: [
          'The company name, the truck status, a **Customer** badge when the carrier is your customer, and the equipment.',
          '**Location**, when the truck is **Available**, and the **Local time** where the truck is.',
          'Where the position comes from. With a live link you see **Live GPS**, the speed, the driver name, the phone, and how much the position can be trusted: **High confidence**, **Check position** or **Low confidence**, with the reasons.',
          '**Call** opens your calling app (shown when the carrier has a phone number). **Text** opens a window to write a text. **Live link** (or **Share live location**) opens the driver link window.',
          'Three tabs: **Trip**, **Updates** and **More**.',
          'The current trip with its rate, lane, pickup time and road miles. The button moves the trip to its next status: **Mark booked**, **Mark in transit** or **Mark delivered**.',
        ] },
        { note: 'Calls and texts start only when you click. In the **Text** window you press Send in your own messaging app or Google Voice. DispatchDesk does not send the text.' },
        { img: img('how-to-use-the-fleet-map', '04-truck-panel.jpg', 816, 1160, 'The truck panel with the status, location, live GPS box, Call, Text and Live link buttons and the tabs') },
      ],
    },
    {
      title: 'Follow the trip',
      body: [
        { p: 'Scroll down in the **Trip** tab to see how the trip is going.' },
        { ol: [
          'Miles driven and miles to go on the road route.',
          '**Drive ETA** is the arrival time from the road ahead. **Legal ETA** also counts the breaks and rest the hours-of-service rules require.',
          'The last contact with the driver, and **Log check call**. See [How to log check calls and driver hours](/help/how-to-log-check-calls-and-hours-left).',
          'The next stop with its appointment window, the expected arrival and a badge: **On time**, **At risk** or **Late**.',
          '**Hours left** on the driver\'s clocks, entered by you or sent by the driver. They make the legal ETA more exact.',
          '**Plan trip** plans the next trip, **Show route** zooms the map to this trip, **Send trip to driver** creates a driver link that shows this trip, and **Tracking link** makes a link for the broker. **Consolidate** also appears here when the truck has two or more open trips.',
          '**Paperwork** lists the BOL and POD of the trip. Files the driver sent from the driver link carry a **From driver** badge.',
        ] },
        { img: img('how-to-use-the-fleet-map', '05-trip-progress.jpg', 816, 1184, 'The Trip tab with miles driven, Drive ETA and Legal ETA, last contact, the next stop, hours left and paperwork') },
      ],
    },
    {
      title: 'See what happened on the trip',
      body: [
        { p: 'The **Updates** tab is the history of the trip, newest first.' },
        { ol: [
          'Click **Updates**.',
          'Each line is one event, for example **Arrived at pickup**, **Loaded**, **Delivered**, **Check call**, **Document** or **Note**. Under it you see when it happened and who it came from: the driver, dispatch, or automatic.',
        ] },
        { img: img('how-to-use-the-fleet-map', '06-updates-tab.jpg', 816, 1294, 'The Updates tab of a truck with driver check-ins, a document and an hours left note') },
      ],
    },
    {
      title: 'Use the More tab',
      body: [
        { ol: [
          '**Update status or location** opens the truck editor (next step).',
          '**Show last 24 h trail** draws where the truck has been in the last 24 hours as a green line. The trail comes from live GPS fixes. Click **Hide last 24 h trail** to remove it.',
          '**Notes** and **Documents** open the carrier page on that tab. **Carrier profile** opens the carrier page.',
        ] },
        { img: img('how-to-use-the-fleet-map', '07-more-tab.jpg', 1280, 1292, 'The More tab of a truck with Update status or location, the 24 hour trail and links to the carrier page') },
      ],
    },
    {
      title: 'Update a truck by hand',
      body: [
        { p: 'Use this when the driver does not share live GPS, or to say when a truck will be free.' },
        { ol: [
          'Pick the **Status**.',
          'Set the **Location**: search for a city, or click the crosshair button and then click the map. You can drag the pin to adjust it.',
          'Set **Available from**, or use a quick button: **Now**, **+4 h**, **Tomorrow 8 AM**, **+2 days** or **Clear**.',
          'Click **Save truck**.',
        ] },
        { img: img('how-to-use-the-fleet-map', '08-update-truck.jpg', 856, 994, 'The Update truck panel with status choices, the location search and the Available from field') },
      ],
    },
    {
      title: 'Open an open load on the map',
      body: [
        { p: 'Loads that have no carrier yet show where they pick up, so you can see which truck is close.' },
        { ol: [
          'Click the white dot with the violet ring.',
          'The panel shows the lane, the rate, the miles and the pickup time.',
          'Click **Find trucks near** to rank your trucks for this load.',
          '**Open load** opens the load on the Loads page, where you assign the carrier.',
        ] },
        { img: img('how-to-use-the-fleet-map', '09-open-load.jpg', 1280, 784, 'An open load selected on the map with its lane, rate and the Find trucks near button') },
      ],
    },
    {
      title: 'Find trucks near a pickup',
      body: [
        { p: 'You can also open this list with **Find trucks near** at the top of the page and type any pickup place.' },
        { ol: [
          'The **Pickup** place the trucks are ranked around.',
          'Narrow the list by **Equipment** and by distance: within 100, 250, 500, 1000 or 3000 miles.',
          'Trucks that are free in time come first, then the rest by distance. Each row shows where the truck is, how far away it is and an estimate of the empty miles. For a customer, a badge says if the load fits the carrier\'s rules.',
          '**Check** opens the load check for that truck. It is shown when you started from an open load. Warnings never stop you from booking.',
          '**Plan** opens the trip planner for that truck with this pickup filled in.',
        ] },
        { img: img('how-to-use-the-fleet-map', '10-find-trucks-near.jpg', 1280, 1176, 'The Find trucks near list with the pickup, equipment and distance filters and ranked trucks') },
      ],
    },
    {
      title: 'Work with a truck that has no trip',
      body: [
        { ol: [
          'When the position was set by hand, the panel says so and when.',
          '**Share live location** creates a link the driver opens on a phone. See [How to send a driver a live location link](/help/how-to-share-a-driver-live-location-link).',
          '**Plan trip** plans the next trip. **Post truck** opens the Post trucks page for this truck.',
          '**Loads out of** the truck\'s place lists brokers and lanes from your own past loads out of that state. It is a list of who to ask, not a load board.',
        ] },
        { img: img('how-to-use-the-fleet-map', '11-empty-truck.jpg', 816, 1584, 'The panel of a truck with no trip, with Share live location, Plan trip, Post truck and past brokers') },
      ],
    },
    {
      title: 'Use the week board',
      body: [
        { p: 'Under the map, the **Week board** shows the trips of each carrier over seven days, starting today.' },
        { ol: [
          'Move a week back or forward, or click **This week** to return.',
          'The colors: **Planned**, **Booked**, **In transit** and **Delivered**.',
          'Click a carrier row to open that truck on the map.',
          'Each bar is one trip. The small button on the bar moves the trip to its next status.',
          '**Hide** folds the board away. **Show** brings it back.',
        ] },
        { img: img('how-to-use-the-fleet-map', '12-week-board.jpg', 1280, 403, 'The Week board under the map with one row per carrier and a colored bar for each trip') },
      ],
    },
  ],
  goodToKnow: [
    'The map refreshes by itself: every 20 seconds while a truck shares live GPS, and every 2 minutes otherwise.',
    'A live position that is older than 15 minutes is shown as not updating. The truck stays at its last known place.',
    'When a trip moves to in transit, the truck becomes **Loaded**. When it is delivered, the truck becomes **Available** at the delivery city.',
    'Moving a trip back to an earlier status asks you to confirm first. After **Mark delivered**, a message tells you if no POD is on file yet.',
    'Arrival times are planning estimates. Road routes do not include traffic.',
    'DispatchDesk never calls or texts a driver by itself. Every call and text starts with your click.',
  ],
  related: ['how-to-plan-a-trip', 'how-to-share-a-driver-live-location-link', 'how-to-share-a-load-tracking-link-with-a-broker', 'how-to-log-check-calls-and-hours-left', 'how-to-find-truck-parking-and-weather-on-the-map'],
};

const planTrip = {
  slug: 'how-to-plan-a-trip',
  group: 'dispatch',
  title: 'How to plan a trip on the Fleet map',
  description: 'Plan the next trip for a truck: pickup, delivery, rate, miles, fuel cost, rate per mile and a legal arrival time, then save it as a planned load.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'The trip planner shows what a trip is worth before you book it: miles, empty miles, rate per mile, fuel and when the truck can legally arrive. This guide also explains where each number comes from.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the planner',
      body: [
        { p: 'You can start from a truck or from the top of the page.' },
        { ol: [
          'Click the truck in the list (or its pin on the map).',
          'Click **Plan trip** in the truck panel.',
          'Or click **Plan a trip** at the top. It opens the planner for the selected truck, or for the first truck in the list.',
        ] },
        { note: 'In **Find trucks near**, the **Plan** button next to a truck opens the same planner with that pickup already filled in.' },
        { img: img('how-to-plan-a-trip', '01-open-the-planner.jpg', 1280, 941, 'A truck selected on the Fleet map with the Plan trip button and the Plan a trip button marked') },
      ],
    },
    {
      title: 'Choose the carrier, pickup and delivery',
      body: [
        { ol: [
          'Check the **Carrier**. You can pick another truck here. **Truck now** shows where that truck is.',
          '**Pickup** starts as the place where the truck is now. Type a city to change it.',
          'The round arrow button swaps pickup and delivery.',
          'Type the **Delivery** city. The search starts after three letters.',
          'Pick the right place from the list. You can use the arrow keys and Enter.',
        ] },
        { img: img('how-to-plan-a-trip', '02-pickup-and-delivery.jpg', 856, 898, 'The trip planner with the carrier, the pickup city and a list of places for the delivery city') },
      ],
    },
    {
      title: 'Enter the times, the rate and the costs',
      body: [
        { ol: [
          '**Pickup time** starts at tomorrow 8 AM. **Delivery time** is filled in with the estimated arrival. Change it when the load has a delivery appointment.',
          'Enter the **Rate ($)**. It is the only required number. Check the **Equipment**.',
          '**MPG** starts at 6.5. **Diesel ($/gal)** is filled in with the weekly EIA average for the region of the pickup state when that price is available. If it is not, enter the price you pay.',
          '**Broker** and **Reference #** are optional.',
          'The map draws the route of the trip while you plan.',
        ] },
        { note: 'The delivery time counts as an appointment for the legal ETA only after you change it yourself.' },
        { img: img('how-to-plan-a-trip', '03-times-rate-and-costs.jpg', 1280, 1203, 'The trip planner with pickup and delivery times, rate, MPG, diesel price, broker and the route preview') },
      ],
    },
    {
      title: 'Read the trip numbers',
      body: [
        { p: 'The numbers appear as soon as pickup and delivery are set.' },
        { ol: [
          'Where the miles come from. **Road route** means the route was worked out on the road network (OSRM on OpenStreetMap data). It does not include traffic. If routing is not available, you see **Straight-line estimate × 1.18**: the straight-line distance times 1.18, driven at 50 mph.',
          '**Loaded mi** is pickup to delivery. **Deadhead mi** is from the truck to the pickup, and turns amber above 150. **Total mi** is both together.',
          '**RPM loaded** is the rate divided by the loaded miles. **RPM all-in** is the rate divided by the total miles, and turns red below $2. **Drive ETA** is the pickup time plus the drive time, with no time for loading or breaks.',
          'Gallons are the total miles divided by your MPG. Fuel is gallons times the diesel price. **After fuel** is the rate minus fuel.',
          'The weather now at pickup and delivery: temperature, conditions, wind, and up to two active weather alerts for each place.',
        ] },
        { img: img('how-to-plan-a-trip', '04-trip-numbers.jpg', 856, 662, 'The Trip numbers box with loaded, deadhead and total miles, rate per mile, drive ETA, fuel cost and weather') },
      ],
    },
    {
      title: 'Check the legal ETA and save',
      body: [
        { p: 'The **Legal ETA** card answers one question: can the driver legally make the delivery time? Its badge says **On time**, **At risk** (less than 60 minutes to spare), **Late** or **No appointment**.' },
        { ol: [
          '**Drive ETA** is driving only. **Legal ETA** adds the stops the hours-of-service rules require: 11 hours of driving, a 14-hour day, a 30-minute break after 8 hours of driving, a 10-hour rest, and 70 hours in 8 days with a 34-hour restart.',
          'When the truck is not at the pickup yet, this line shows when it can reach the pickup.',
          'Open **How this is worked out** to read every assumption. The planner counts 2 hours for loading. The empty miles to the pickup are a straight-line estimate (× 1.18 at 50 mph), and the truck is taken to leave in time to be at the pickup when it opens, one hour early for a single pickup time. If that time has passed, it leaves now.',
          'Without hours from the driver, a rested driver with full hours is assumed. Click **Hours left** and type the **Drive**, **Duty** and **Cycle** hours (as 6:30 or 6.5) for a better answer.',
          '**Load check** compares the trip with the saved rules of a customer and shows your own rates on this lane from the last 90 days. Warnings never stop you from saving.',
          'Click **Save planned trip**. It needs a carrier, a pickup and a delivery with a state, and a rate.',
        ] },
        { note: 'If a truck already has an hours report from the last 10 hours on one of its active trips, the legal ETA uses it by itself.' },
        { img: img('how-to-plan-a-trip', '05-legal-eta-and-save.jpg', 856, 1534, 'The Legal ETA card with drive and legal arrival times, the assumptions, the load check and the Save planned trip button') },
      ],
    },
    {
      title: 'See the planned trip on the map',
      body: [
        { p: 'Saving creates a load with the status **Planned** on that truck. It is on the Loads page too.' },
        { ol: [
          'The truck row now shows the lane and the next stop.',
          'A dashed grey line shows the empty miles from the truck to the pickup.',
          'The trip itself is drawn in the color of its status. A planned trip is violet.',
        ] },
        { p: 'Open the truck and click **Mark booked** when the load is confirmed.' },
        { img: img('how-to-plan-a-trip', '06-planned-trip-on-the-map.jpg', 1280, 909, 'The Fleet map after saving, with the planned trip drawn from Oklahoma City to Dallas and the empty miles as a dashed line') },
      ],
    },
  ],
  goodToKnow: [
    'All numbers in the planner are planning estimates, not a log and not a promise. The driver\'s ELD stays the record for hours.',
    'The legal ETA takes it that the driver drives whenever the rules allow. It does not count a sleeper-berth split, traffic, weather or extra stops.',
    'If the delivery time you set is earlier than the drive ETA, a warning appears under the trip numbers. You can still save.',
    'The weather lines need the weather service. If it cannot be reached, the planner says so and still works.',
    'A planned trip does not change the truck status. The truck becomes **Loaded** when the trip moves to in transit.',
  ],
  related: ['how-to-use-the-fleet-map', 'how-to-log-check-calls-and-hours-left', 'how-to-consolidate-loads-on-one-truck', 'how-to-find-truck-parking-and-weather-on-the-map'],
};

const driverLink = {
  slug: 'how-to-share-a-driver-live-location-link',
  group: 'dispatch',
  title: 'How to send a driver a live location link',
  description: 'Create a live location link for a driver, protect it with a PIN, and see what the driver sees: sharing GPS, check-ins, photos and hours left.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'A live location link lets a driver share the phone\'s GPS with you from a web page. The driver installs nothing. This guide shows both sides: what you do and what the driver sees.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the truck and start a link',
      body: [
        { p: 'Open the Fleet map and click the truck.' },
        { ol: [
          'A truck without a live link shows who set its position and when.',
          'Click **Share live location**. When the truck already has a link, the button is called **Live link**.',
        ] },
        { note: '**Send trip to driver** in the **Trip** tab opens the same window with that trip already chosen.' },
        { img: img('how-to-share-a-driver-live-location-link', '01-share-live-location.jpg', 816, 652, 'A truck panel with a position set by dispatch and the Share live location button') },
      ],
    },
    {
      title: 'Choose the link settings',
      body: [
        { ol: [
          'Enter the **Driver name** and **Driver phone**. They are filled in from the last link of this truck.',
          '**Link lasts**: 8 hours, 24 hours, 3 days or 7 days. The time counts from when the driver opens the link.',
          '**Must be opened within**: 30 minutes, 2 hours or 6 hours. A link nobody opens in that time expires.',
          '**Show the driver this trip**: pick one of the truck\'s trips, or **No trip** to share location only.',
          'Leave **Require a PIN** on. The driver then needs a 6-digit PIN to open the link, so a forwarded link is useless without it.',
          'Click **Create link**.',
        ] },
        { img: img('how-to-share-a-driver-live-location-link', '02-link-settings.jpg', 1232, 1188, 'The Live location window with driver name and phone, how long the link lasts, the trip and the Require a PIN switch') },
      ],
    },
    {
      title: 'Send the link and read out the PIN',
      body: [
        { p: 'The link and the PIN are shown only now. Send the link first, then give the PIN by voice.' },
        { ol: [
          'The PIN for the driver. Read it to the driver on the phone. Do not put it in the same message as the link.',
          'The link, with a **Copy** button.',
          '**Send with Google Voice** copies the message and opens Google Voice. **Text message** opens your messaging app, **Email** opens your mail app, and **Copy message** copies the text. In each case you press Send yourself.',
          'The time by which the driver must open the link, and how long it lasts after that.',
          'Click **Done**.',
        ] },
        { note: '**Write it from a driver template** opens the text window with your driver templates, if you want your own wording.' },
        { img: img('how-to-share-a-driver-live-location-link', '03-link-and-pin.jpg', 1232, 1740, 'The created link with the PIN card, the link, the send buttons and the list of links for this truck') },
      ],
    },
    {
      title: 'The driver opens the link and enters the PIN',
      body: [
        { p: 'This is the driver\'s phone. Until the PIN is entered, the page shows only the carrier name.' },
        { ol: [
          'The driver types the 6-digit PIN.',
          'The driver taps **Continue**.',
          'From then on the link works only on this phone.',
        ] },
        { note: 'After 5 wrong PINs the link locks and you get a notification. Create a new link, or use **Reset device**.' },
        { img: img('how-to-share-a-driver-live-location-link', '04-driver-enters-pin.jpg', 640, 1385, 'The driver page on a phone asking for the PIN the dispatcher gave, with the Continue button') },
      ],
    },
    {
      title: 'The driver agrees to share',
      body: [
        { p: 'Nothing is shared until the driver agrees.' },
        { ol: [
          'The page greets the driver by name and says who is asking.',
          'It explains what is shared, until when, and what a broker can see.',
          'The driver taps **Start sharing my location**. The phone then asks for permission to use its location.',
          '**Your trip** shows the trip you attached: status, reference and commodity.',
          'Each stop has its place, appointment window and buttons that open **Google Maps** or **Apple Maps** for directions.',
        ] },
        { img: img('how-to-share-a-driver-live-location-link', '05-driver-start-sharing.jpg', 640, 1581, 'The driver page with the consent text, the Start sharing my location button and the trip with its pickup') },
      ],
    },
    {
      title: 'While the driver is sharing',
      body: [
        { ol: [
          'The page shows that sharing is on and when the last position was sent. It sends a position about every 30 seconds, or sooner when the truck has moved about 200 meters.',
          'The position comes only from this phone.',
          'The page must stay open. The phone stops sending when the page is closed or the screen turns off.',
          'The driver can tap **Stop sharing** at any time. You get a notification, and the driver can start again later.',
        ] },
        { img: img('how-to-share-a-driver-live-location-link', '06-driver-sharing.jpg', 640, 638, 'The driver page while sharing, with the last sent time, the keep this page open note and Stop sharing') },
      ],
    },
    {
      title: 'Check-ins, photos and hours from the driver',
      body: [
        { p: 'Lower on the same page the driver can keep you up to date without a call.' },
        { ol: [
          '**Check in** buttons: **Arrived at pickup**, **Loaded**, **Arrived at delivery** and **Delivered**. **Loaded** moves the load to in transit and **Delivered** moves it to delivered. You get a notification for each check-in.',
          '**Get signature** lets the receiver print a name and sign on the phone. It is saved as a signed POD on the load.',
          '**Send photos**: the driver picks the type (**BOL**, **POD**, **Lumper receipt**, **Scale ticket**, **Fuel receipt** or **Other**) and takes a photo or picks a file. Photos and PDFs up to 8 MB, at most 20 files per link per day.',
          '**Hours left** sends the hours on the 11, 14 and 70 hour clocks. They improve the legal ETA.',
          '**Report an issue** sends you a short message, for example about a delay or a breakdown.',
        ] },
        { img: img('how-to-share-a-driver-live-location-link', '07-driver-check-in.jpg', 640, 1307, 'The lower part of the driver page with check-in buttons, Get signature, Send photos, Hours left and Report an issue') },
      ],
    },
    {
      title: 'See the truck live on your map',
      body: [
        { ol: [
          'The truck panel shows **Live GPS**, the driver, the phone and how much the position can be trusted.',
          'The pin gets a green glow and a tag with the last update.',
          'The green box in the toolbar counts the trucks that are live.',
        ] },
        { p: 'While the trip is in transit, a moving truck with live GPS is set to **Loaded** by itself.' },
        { img: img('how-to-share-a-driver-live-location-link', '08-truck-is-live.jpg', 1280, 877, 'The Fleet map with the truck panel showing Live GPS and High confidence and the live pin on the map') },
      ],
    },
    {
      title: 'Manage the links of a truck',
      body: [
        { p: 'Click **Live link** on the truck to see its links.' },
        { ol: [
          'A truck has one live link at a time. Creating a new link stops the current one.',
          'The state of the link: **Not opened yet**, **Sharing**, **Paused by driver**, **Stopped**, **Expired** or **Locked: wrong PIN**.',
          'The last position, the phone that opened the link and whether the PIN was checked.',
          '**Reset device** lets the driver open the same link on a new phone. If the link has a PIN, a new PIN is shown once.',
          '**Stop** ends the link.',
        ] },
        { img: img('how-to-share-a-driver-live-location-link', '09-links-for-this-truck.jpg', 1192, 402, 'The Links for this truck list with a sharing link, its phone, and the Reset device and Stop buttons') },
      ],
    },
  ],
  goodToKnow: [
    'The link works on the first phone that opens it. On any other phone the page says the link is already active on another phone, and you get a notification.',
    'Each position is checked. A jump the truck could not have driven is not trusted: the truck stays where it was and the panel shows the position as unverified.',
    'If the truck is more than 5 miles from the planned road route on two positions in a row, an issue is added to **Updates** and you get a notification.',
    'A link opened on a computer gets low confidence, and the page asks the driver to open it on the phone in the truck.',
    'Location history is deleted after 30 days.',
    'Texts and emails with the link are sent from your own apps. DispatchDesk does not send them for you.',
  ],
  related: ['how-to-use-the-fleet-map', 'how-to-share-a-load-tracking-link-with-a-broker', 'how-to-log-check-calls-and-hours-left', 'how-to-consolidate-loads-on-one-truck'],
};

const brokerLink = {
  slug: 'how-to-share-a-load-tracking-link-with-a-broker',
  group: 'dispatch',
  title: 'How to share a load tracking link with a broker',
  description: 'Create a read-only tracking link for one load, send it to the broker, see what the broker sees on the page, and turn the link off when you want.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'A tracking link is a web page for one load. The broker opens it to see the status, the city the truck is near and the ETA, so they do not need to call you for updates.',
  lead: LEAD,
  steps: [
    {
      title: 'Open the trip and click Tracking link',
      body: [
        { p: 'Open the Fleet map, click the truck and stay on the **Trip** tab. The link is for the trip shown there.' },
        { ol: [
          'Click **Tracking link**.',
        ] },
        { note: 'Trips on the **Today** page have the same **Tracking link** button.' },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '01-tracking-link-button.jpg', 816, 562, 'The Trip tab of a truck panel with the Tracking link button next to Send trip to driver') },
      ],
    },
    {
      title: 'Choose who the link is for and how long it works',
      body: [
        { ol: [
          '**Who it is for** is filled in with the broker of the load. You can change it. It is only a label for your own list of links.',
          '**Link works for**: **24 hours after delivery**, or 1, 3, 7 or 14 days.',
          'Leave **Show the exact GPS position** off to show only the city the truck is near. Turn it on only if the carrier and the driver agree.',
          'Click **Create link**.',
        ] },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '02-link-options.jpg', 1232, 806, 'The Tracking link for the broker window with Who it is for, Link works for and the exact GPS switch') },
      ],
    },
    {
      title: 'Send the link',
      body: [
        { p: 'The link is shown only now. If it gets lost, create a new one.' },
        { ol: [
          'The link, with a **Copy** button.',
          '**Email from my mailbox** opens an email to the broker with the link already in the text. You can edit it before you send it.',
          '**Text message** opens your messaging app with the message. **Open the page** shows you the page the broker gets. **Copy message** copies a short message with the link.',
          'The time the link stops working, and whether it shows the nearest city or the exact position.',
          '**Links for this load** lists every link you made for this load.',
        ] },
        { note: 'DispatchDesk does not send the link by itself. You send it from your own mailbox, phone or chat.' },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '03-send-the-link.jpg', 1232, 1088, 'The created tracking link with Copy, Email from my mailbox, Text message, Open the page and Copy message') },
      ],
    },
    {
      title: 'What the broker sees: status and ETA',
      body: [
        { p: 'This is the page on the broker\'s phone. It needs no account and no password.' },
        { ol: [
          'The load reference, the status, the lane and the time of the last update.',
          'The city the truck is near, where the position came from and how old it is.',
          'How much of the trip is done and about how many miles are left.',
          '**Estimated delivery**, with a note that it is an estimate and not a guarantee.',
        ] },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '04-broker-page-status.jpg', 640, 592, 'The broker tracking page with load status In transit, the city the truck is near, progress and estimated delivery') },
      ],
    },
    {
      title: 'What the broker sees: stops, POD and updates',
      body: [
        { ol: [
          '**Pickup**: the city, the appointment and when the truck was loaded.',
          '**Delivery**: the city, the appointment and the estimated arrival.',
          'The POD line. It says **POD after delivery** until the load is delivered, then whether the POD was received.',
          '**Updates**: the driver check-ins and your check calls on the load, each with a city and a time. Your notes are not shown.',
          'The page refreshes every minute and says until when the link works.',
        ] },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '05-broker-page-stops.jpg', 640, 817, 'The lower part of the broker tracking page with the Pickup and Delivery cards, the POD line and Updates') },
      ],
    },
    {
      title: 'See if the broker opened it, and turn it off',
      body: [
        { p: 'Click **Tracking link** on the trip again to see the links of the load.' },
        { ol: [
          'The state of the link: **Active**, **Expired** or **Turned off**.',
          'How many times the page was opened and when it was last opened.',
          'Click **Turn off** and confirm. The broker then sees that the link is not active.',
        ] },
        { img: img('how-to-share-a-load-tracking-link-with-a-broker', '06-links-for-this-load.jpg', 1132, 260, 'The Links for this load list with an Active link, the number of times it was opened and Turn off') },
      ],
    },
  ],
  goodToKnow: [
    'The page never shows the driver\'s name or phone, the rate or anything else from your CRM.',
    'With the exact position off, the page is rounded on purpose: the nearest city, miles in steps of 10, progress in steps of 5% and times to the quarter hour.',
    'The truck position is shown only when it is less than 12 hours old and this load is the truck\'s current trip.',
    'A link stops working 24 hours after the load is delivered, even when you picked more days.',
    'A load can have up to 10 active links. You cannot create a link for a canceled load.',
    'A page left open is counted as opened at most once a minute.',
    'In your broker email templates, the merge field {{track_link}} fills in with the link when you start the email from this window.',
  ],
  related: ['how-to-share-a-driver-live-location-link', 'how-to-use-the-fleet-map', 'how-to-log-check-calls-and-hours-left', 'how-to-use-today'],
};

const checkCalls = {
  slug: 'how-to-log-check-calls-and-hours-left',
  group: 'dispatch',
  title: 'How to log check calls and driver hours',
  description: 'See which loads in transit are due for a check call, log what the driver said, move the truck on the map and enter the hours left on the clocks.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'A check call is a quick update from the driver of a load in transit. DispatchDesk reminds you when a load has gone too long without contact and keeps a record of each call you log.',
  lead: LEAD,
  steps: [
    {
      title: 'See which loads are due on Today',
      body: [
        { p: 'Open **Today** in the left menu. Loads that are due sit under **Needs action now** and in the **Check calls** tab.' },
        { ol: [
          'The **Check-call reminders** switch turns the reminders on or off. Next to it, choose how long a load in transit may go without contact: every 1, 2, 3, 4, 6, 8 or 12 hours. This setting is your own.',
          'A load that is due shows the truck, the time of the last update and the lane.',
          'Call the driver, then click **Log check call** to write down what you heard.',
        ] },
        { note: 'Logging a check call does not call anyone. You make the call yourself, for example with the **Call** button in the same row.' },
        { img: img('how-to-log-check-calls-and-hours-left', '01-today-check-call-due.jpg', 1280, 471, 'The Today page with the Check-call reminders setting and a load marked Check call due with a Log check call button') },
      ],
    },
    {
      title: 'Or open the truck on the Fleet map',
      body: [
        { p: 'On the Fleet map, click the truck and stay on the **Trip** tab. The box is shown while the trip is in transit.' },
        { ol: [
          'The box says **Check call due** and turns amber when the last contact is older than your reminder time. Otherwise it says **Last contact**. It also shows when and how you last heard from the truck.',
          'Click **Log check call**.',
        ] },
        { img: img('how-to-log-check-calls-and-hours-left', '02-check-call-due-on-the-map.jpg', 816, 1302, 'The Trip tab of a truck panel with an amber Check call due box and the Log check call button') },
      ],
    },
    {
      title: 'Write down the check call',
      body: [
        { p: 'Every field is optional. Fill in what you learned on the call.' },
        { ol: [
          '**What the driver said**: a short note, up to 500 characters.',
          '**Where the truck is**: type a city and pick it from the list. This moves the truck on the map.',
          '**Hours left**: the time left on the 11 hour drive clock, the 14 hour shift clock and the 70 hour cycle. Write hours as 6:30 or 6.5.',
          'Click **Log check call**.',
        ] },
        { img: img('how-to-log-check-calls-and-hours-left', '03-check-call-window.jpg', 1232, 1056, 'The Check call window with a note from the driver, the place Oxford, AL and the hours left on three clocks') },
      ],
    },
    {
      title: 'Check the result on the trip',
      body: [
        { ol: [
          'The box now says **Last contact** with the time and **by check call**. The reminder counts again from this moment.',
          '**Hours left** shows the hours you entered and that they came from dispatch.',
        ] },
        { p: 'With a new place, the miles to go and the ETA are worked out again from where the truck is now. With hours left, the **Legal ETA** uses the driver\'s real hours.' },
        { img: img('how-to-log-check-calls-and-hours-left', '04-after-the-check-call.jpg', 816, 1264, 'The Trip tab after the check call with Last contact by check call, new miles to go and the Hours left box filled in') },
      ],
    },
    {
      title: 'Enter hours left without a check call',
      body: [
        { p: 'In the **Hours left** box, click **Enter**. When hours are already there, the button is called **Update**.' },
        { ol: [
          'Type the hours for **Drive**, **Shift** and **Cycle**. You need at least one of them.',
          'Click **Save**.',
        ] },
        { img: img('how-to-log-check-calls-and-hours-left', '05-update-hours-left.jpg', 816, 386, 'The Hours left box in edit mode with Drive, Shift and Cycle fields and the Save button') },
      ],
    },
    {
      title: 'Find the check call later',
      body: [
        { p: 'Open the **Updates** tab of the truck.' },
        { ol: [
          'Each check call is listed with your note, the hours left and the time.',
        ] },
        { img: img('how-to-log-check-calls-and-hours-left', '06-check-call-in-updates.jpg', 816, 538, 'The Updates tab of a truck panel with the logged check call, its note and the hours left') },
      ],
    },
  ],
  goodToKnow: [
    'Reminders are only for loads in transit. A load is due when the last contact is older than the time you chose.',
    'Contact is more than check calls. A driver check-in or photo, a GPS position from a live link, a status change and an hours report all count, and each one restarts the reminder.',
    'Your own notes on a load do not count as contact.',
    'Hours can be at most 11 for drive, 14 for shift and 70 for cycle.',
    'An hours report older than 10 hours is not used. The legal ETA then assumes full hours again.',
    'A driver with a live location link can send the hours from the phone. The box then says **From the driver**.',
    'Hours left are for planning only. The driver\'s ELD is still the record.',
  ],
  related: ['how-to-use-the-fleet-map', 'how-to-use-today', 'how-to-share-a-driver-live-location-link', 'how-to-share-a-load-tracking-link-with-a-broker'],
};

const consolidate = {
  slug: 'how-to-consolidate-loads-on-one-truck',
  group: 'dispatch',
  title: 'How to put several loads on one truck',
  description: 'Group two to six loads on one truck as a consolidated trip, set the order of the stops, and follow the numbered stops on the Fleet map.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'When one truck carries more than one load at the same time, group the loads as a consolidated trip. The truck then has one route and one stop order, and each load keeps its own rate, invoice and paperwork.',
  lead: LEAD,
  steps: [
    {
      title: 'Open a truck that has two or more open trips',
      body: [
        { p: 'On the Fleet map, click the truck and stay on the **Trip** tab. Before you group the loads, the plan drives them one after the other, so a later stop can show **Late**.' },
        { ol: [
          'Click **Consolidate**. The button is shown when the truck has at least two open trips and no consolidated trip yet.',
        ] },
        { img: img('how-to-consolidate-loads-on-one-truck', '01-consolidate-button.jpg', 816, 1486, 'A truck panel with the stops of two separate trips, two of them marked Late, and the Consolidate button') },
      ],
    },
    {
      title: 'Pick the loads',
      body: [
        { ol: [
          '**Trip name** is optional. Without a name, the trip is named after its first pickup, its last delivery and the number of loads.',
          'The truck\'s open loads are already picked. Clear the box of a load you want to leave out.',
          'Loads with no truck yet are listed below. If you pick one, it is assigned to this truck.',
          'The counter shows how many loads are picked. A trip holds 2 to 6 loads.',
        ] },
        { img: img('how-to-consolidate-loads-on-one-truck', '02-pick-the-loads.jpg', 1280, 795, 'The Consolidate loads window with a trip name, two picked loads of the truck and one load with no truck yet') },
      ],
    },
    {
      title: 'Set the stop order',
      body: [
        { p: 'The stops start in time order: every pickup by its appointment, then every delivery.' },
        { ol: [
          'Each stop shows pickup or delivery, the place, the appointment and the load it belongs to.',
          'Move a stop with the arrows, or drag it. A load must be picked up before it is delivered.',
          '**Time order** puts the stops back in time order.',
          'The miles and driving time for this order. Before you save, it is a straight-line estimate.',
          'Click **Create trip**. The road miles are worked out when you save.',
        ] },
        { img: img('how-to-consolidate-loads-on-one-truck', '03-stop-order.jpg', 1280, 1064, 'The Stop order list with four numbered stops, arrows to move them, the Time order button and Create trip') },
      ],
    },
    {
      title: 'Follow the trip in the truck panel',
      body: [
        { ol: [
          'The card shows **Consolidated trip**, its state, the name, the number of loads, the road miles and the driving time.',
          'The stops in driving order, each with its appointment, load, ETA and on-time badge.',
          'The button for the next stop: **Mark stop 1 picked up** sets that load in transit. At a delivery stop the button marks the load delivered.',
          '**Edit stops** opens the trip again.',
        ] },
        { note: 'When a load on the trip is still planned, the card also has **Mark all booked**.' },
        { img: img('how-to-consolidate-loads-on-one-truck', '04-consolidated-trip-card.jpg', 816, 1252, 'The Consolidated trip card in the truck panel with four numbered stops, ETAs and the Mark stop 1 picked up button') },
      ],
    },
    {
      title: 'See the stops on the map',
      body: [
        { p: 'The map draws the trip as one route through every stop.' },
        { ol: [
          'Each stop is a numbered circle in the driving order. The legend calls it **Consolidated trip stop**.',
        ] },
        { img: img('how-to-consolidate-loads-on-one-truck', '05-stops-on-the-map.jpg', 1280, 1208, 'The Fleet map with one route through the numbered stops of a consolidated trip and the map legend') },
      ],
    },
    {
      title: 'Change or end the trip',
      body: [
        { p: 'Click **Edit stops** on the card.' },
        { ol: [
          '**Take off** removes a load from the trip. The load stays on the truck as a separate trip.',
          '**Add a load to this trip** adds another open load of the truck, or a load with no truck yet.',
          'Change the stop order with the arrows.',
          '**Ungroup** ends the trip. The loads stay as they are, each as its own trip.',
          'Click **Save** after you changed the name or the stop order.',
        ] },
        { img: img('how-to-consolidate-loads-on-one-truck', '06-edit-the-trip.jpg', 1280, 1693, 'The Consolidated trip window with Take off, Add a load to this trip, the stop order, Ungroup and Save') },
      ],
    },
  ],
  goodToKnow: [
    'Only planned, booked and in-transit loads can share a trip, and a load can be on one consolidated trip at a time.',
    'A consolidated trip needs at least 2 loads. If you take a load off and only one is left, the trip ends and both loads become separate trips again.',
    'A load that is canceled or moved to another truck leaves the trip by itself.',
    'The state of the trip follows its loads: planned, in transit or delivered.',
    'Stops that are already done stay where they are. You can reorder only the stops that are still open.',
    'A driver with a live location link sees the stops in the same order, with a check-in at each stop.',
  ],
  related: ['how-to-use-the-fleet-map', 'how-to-plan-a-trip', 'how-to-share-a-driver-live-location-link', 'how-to-log-check-calls-and-hours-left'],
};

const weatherParking = {
  slug: 'how-to-find-truck-parking-and-weather-on-the-map',
  group: 'dispatch',
  title: 'How to see weather and truck parking on the map',
  description: 'Turn on the Weather and Parking layers of the Fleet map to see trucks under a weather alert and the truck stops and rest areas ahead of a truck.',
  published: '2026-12-23',
  updated: '2026-12-23',
  feature: 'fleet-map',
  appPath: '/app/fleet',
  appLabel: 'Open the Fleet map',
  intro: 'The Fleet map has two extra layers that are off when you open the page. **Weather** marks trucks that sit under an active weather alert. **Parking** shows truck stops, rest areas and truck parking, and lists the ones ahead of a truck on its route.',
  lead: LEAD,
  steps: [
    {
      title: 'Turn on the Weather layer',
      body: [
        { p: 'Open the Fleet map. The layer buttons are in the bar at the top of the map.' },
        { ol: [
          'Click **Weather**. Click it again to turn the layer off.',
          'A truck with an active weather alert at its position gets a red ring, with the name of the alert above it.',
          'Several trucks can be marked at the same time. A truck without a ring has no active alert where it is now.',
        ] },
        { note: 'The ring names one alert. If there are more at that place, it names the first one. The trip planner shows the weather and the alerts at a pickup and a delivery.' },
        { img: img('how-to-find-truck-parking-and-weather-on-the-map', '01-weather-layer.jpg', 1280, 942, 'The Fleet map with the Weather layer on and red rings around three trucks that have a weather alert') },
      ],
    },
    {
      title: 'Turn on the Parking layer',
      body: [
        { ol: [
          'Click **Parking**.',
          'A note reminds you that the places come from OpenStreetMap and that free spaces are not shown.',
          'The legend gets three more rows: **Truck stop** (orange), **Rest area** (green) and **Truck parking** (blue).',
        ] },
        { p: 'When you are zoomed out, places close to each other are shown as one gray circle with a number. Click the circle or zoom in to see the single places.' },
        { img: img('how-to-find-truck-parking-and-weather-on-the-map', '02-parking-layer.jpg', 1280, 942, 'The Fleet map with the Parking layer on, the OpenStreetMap note, grouped places and the parking rows in the legend') },
      ],
    },
    {
      title: 'See the parking ahead of a truck',
      body: [
        { p: 'With **Parking** on, click a truck that has a trip. The **Parking along this route** card opens.' },
        { ol: [
          'The card says how many places are within 10 miles of the road ahead, and for which trip. Click the header to fold the card.',
          'The next five places in driving order. Each row shows the name, the kind of place, the miles ahead of the truck and how far it is off the route.',
          'Space availability is not shown. Call the place if the driver needs to be sure.',
        ] },
        { note: 'For a truck that has not started its trip yet, the list covers the empty miles to the pickup and then the trip. If the truck has no position, the miles count from the pickup.' },
        { img: img('how-to-find-truck-parking-and-weather-on-the-map', '03-parking-along-the-route.jpg', 1280, 1208, 'The Parking along this route card with five numbered places ahead of a truck, with miles ahead and miles off the route') },
      ],
    },
    {
      title: 'Open one place',
      body: [
        { ol: [
          'Click a row in the card. The map moves to that place. You can also click any parking icon on the map.',
          'The small card shows the name, the kind of place, what is mapped there (for example **Open 24/7**, **Showers**, **Restrooms**, **Paid parking** or the number of truck spaces), and the miles ahead and off the route.',
          '**Open in Google Maps** opens the place in a new tab, so you can send it to the driver.',
        ] },
        { img: img('how-to-find-truck-parking-and-weather-on-the-map', '04-parking-place.jpg', 1280, 1208, 'A truck stop opened on the map with its details and the Open in Google Maps link, next to the parking list') },
      ],
    },
  ],
  goodToKnow: [
    'The Weather layer checks the first 20 trucks in the list that have a position. With more trucks, a note on the map says so. Use the search or the filters to check other trucks.',
    'If the weather service cannot be reached, the bar shows **Weather service not connected**.',
    'The parking list needs a road route. A trip that only has a straight-line estimate gets no list.',
    'Details such as showers or the number of truck spaces are shown only when they are mapped in OpenStreetMap. A place without them may still have them.',
    'A place without a name in OpenStreetMap is shown by its kind, for example **Rest area**.',
    'Names of single places appear on the map when you zoom in.',
  ],
  related: ['how-to-use-the-fleet-map', 'how-to-plan-a-trip', 'how-to-log-check-calls-and-hours-left', 'how-to-share-a-driver-live-location-link'],
};

export const ARTICLES = [fleetMap, planTrip, driverLink, brokerLink, checkCalls, consolidate, weatherParking];
