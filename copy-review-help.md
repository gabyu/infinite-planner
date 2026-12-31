# Copy review: help manual

**Approved by Gab on 2026-12-30.** The statements listed under "Please check" have not been verified.

All the text of the new `/help` pages, as rendered. Reply with your changes page by page, or approve as it stands. Explore is taken from the source, since the page does not exist until the library opens. Header and footer are not repeated.

## Changes of 2026-12-31 (from Gab's feedback, released to production at Gab's request)

- FAQ, "Will ATC accept our custom flight plan?": "Infinite Flight's automatic ATC does not support custom flight plans. If you fly with it, we strongly recommend applying an approach in Infinite Flight itself, from the flight plan menu. Export Without arrival so your file stops before the arrival, then add the approach in the game." and "With human ATC, your plan is fine to fly. It is always your responsibility to follow ATC instructions and ATIS information, especially on the Expert and Training servers."
- Adjust and export, "Without arrival": the same warning, then "To prepare for that, switch on Without arrival above the export button. [...]"
- Device guides, last step: "Infinite Flight's automatic ATC does not support custom flight plans. If you fly with it, we strongly recommend applying an approach from the flight plan menu in Infinite Flight."
- FAQ group headings: "Files and import", "In Infinite Flight", "Explore".

The text below is the version approved on 2026-12-30.

## Please check: statements I could not verify

| # | Statement | Where |
|---|---|---|
| 1 | FlightAware KML download is free for completed flights; FlightRadar24 needs a paid plan. | Import a flight, the three device guides |
| 2 | Infinite Flight: open the flight plan, choose Import (button or folder icon), select the .fpl file. | The three device guides, FAQ |
| 3 | On iPhone and iPad, Safari saves downloads in Files, under Downloads. My export test in the Simulator produced no file, so this is not confirmed. | iPhone and iPad guide |
| 4 | On Android, the file lands in Downloads and Infinite Flight can read it there. Only the web pages were checked, in an emulated browser. | Android guide |
| 5 | A .fpl.xml file can be renamed in the Files app once "Show All Filename Extensions" is on. | iPhone and iPad guide, FAQ |
| 6 | On a touch screen, a waypoint is added by pointing at the route and tapping the marker. | Adjust and export |
| 7 | The three videos still match what they are titled (FlightAware on a computer, FlightRadar24 on iPad and Android). | Device guides |
| 8 | The download steps on flightaware.com (track log, Google Earth KML) and flightradar24.com (flight history, KML). | Import a flight, the three device guides |

## Contents (`/help`)

### Help

How Infinite Planner works, chapter by chapter, and what to do on your device.

#### Manual

What each part of the site does.

- Getting started What Infinite Planner does and the two ways to build a plan.

- Your account What signing in adds, with Discord or Infinite Flight.

- Import a real flight Turn a FlightRadar24 or FlightAware file into a flight plan.

- Draw a route Route Sketch: lines, curves and editing, on a computer.

- Adjust and export Waypoints, names and the FPL file.

- Your dashboard Drafts, exported flights and your year in review.

- FAQ and troubleshooting Quick answers when something does not work.

#### On your device

The whole journey, from a real flight to Infinite Flight.

- On a computer Windows, macOS and Linux, from the KML to Infinite Flight.

- On iPhone and iPad The whole journey on iOS.

- On Android The whole journey on Android phones and tablets.

## Getting started (`/help/getting-started`)

Help

### Getting started

Infinite Planner makes flight plans for Infinite Flight, the mobile flight simulator.

The result is always the same thing: an FPL file that you open in Infinite Flight. There are two ways to get there.

#### Import a real flight

You found a flight on FlightRadar24 or FlightAware and want to fly it. Download its KML file, give it to Infinite Planner and adjust the result. This works on computers, iPhone, iPad and Android.

How to import a flight

#### Draw your own route

No real flight needed: draw the route on a map with Route Sketch. Drawing needs a computer with a mouse or a trackpad.

How to draw a route

#### Then: adjust and export

Both ways end with the same waypoints: delete, rename, check the route and export. Adjust and export covers it.

#### Do you need an account?

No. Importing, drawing and exporting work without one. An account keeps your plans: see Your account.

Flight plans are for simulation only. Never use them for real-world navigation.

Next Your account

## Your account (`/help/account`)

Help

### Your account

An account is optional. It is what lets the site remember your work.

What you can doSigned outSigned inImport a KML file and draw a routeYesYesExport the FPL fileYesYesDrafts saved to your account while you editNoYesA dashboard with your flight plans, to download again or duplicateNoYesFlight number, aircraft and flight time kept with a planNoYesYour year in review, as a video and imagesNoYes

Signed out, nothing you export is saved: keep the downloaded file. Route Sketch keeps the drawing you are working on in your browser.

#### Sign in

- Choose Sign in, at the top right

Sign in before you start a plan: signing in reloads the page.

- Continue with Discord or with Infinite Flight

You sign in on their own page. From Infinite Flight, only the link to your account is kept. Without Discord, you choose a public name on your dashboard.

#### Use both sign-ins on one account

Open the account menu (your picture, top right) and choose Connect Infinite Flight or Connect Discord . Both buttons then open the same account.

If you already used Discord and signing in with Infinite Flight created a new, empty account, choose I already use Discord in that menu.

#### Your data

See the Privacy Policy for what is stored and how to have it removed.

Previous Getting startedNext Import a real flight

## Import a flight (`/help/import`)

Help

### Import a real flight

From a flight you watched to a plan you can fly.

#### 1. Get the KML file

A KML file is the recorded track of one flight. Choose a flight that has landed, so the track is complete.

FlightAware (free for completed flights)

- Find your flight

Go to flightaware.com, search the flight number and open a flight that has landed.

- Download the track

Open its track log and choose the Google Earth (KML) download.

FlightRadar24 (paid plan)

- Find your flight

Sign in on flightradar24.com, search the flight number and open its history.

- Download the track

Pick a date that has landed and choose the KML download.

Keep the file name as it is. The flight number is read from it.

#### 2. Import it

- Open Convert

It is in the menu at the top, or at infiniteplanner.gabyu.com/convert.

- Choose the two airports

Fill in From and To . Type an ICAO code, an airport name or a city.

- Choose Import KML file

The button wakes up once both airports are valid. The site recognises by itself whether the file comes from FlightRadar24 or FlightAware.

- Check the route on the map

The flight opens in the editor. Continue with Adjust and export.

*[Screenshot: The Convert page with LFPG and EGLL filled in and the Import KML file button active]*

#### Long flights

Infinite Flight accepts 250 waypoints at most. A longer track is reduced to 250 automatically: the site keeps the shape of the route, with extra care for the departure and the arrival, and tells you how many points it started with.

Previous Your accountNext Draw a route

## Draw a route (`/help/sketch`)

Help

### Draw a route

Route Sketch: draw a route on a blank map, then export it like any other plan.

On a computer only. Drawing needs a mouse or a trackpad. On a phone or tablet, start from an imported flight instead.

#### Draw your route

- Open Sketch and enter the two airports

It is in the menu at the top, or at infiniteplanner.gabyu.com/sketch.

- Draw straight legs with the Line tool

Each click on the map adds a waypoint.

- Draw turns with the Pen tool

Click for a corner point. Click and drag to pull a curve handle. Press Esc to cancel the point you are placing.

- Adjust with the Selection tool

Drag a point, or a curve handle, to change the shape.

*[Screenshot: Route Sketch with the Line tool selected and a route drawn from Paris to London]*

#### Fix a mistake

- Undo and Redo step back and forth.

- Delete selected waypoint removes one point.

- Clear drawing starts over. It asks first, and you can still undo it.

#### About curves

Infinite Flight flies from waypoint to waypoint, so a curve is turned into several waypoints. A plan holds 250 at most.

#### Export

The waypoints are listed under the map, where you can rename them and set altitudes. With at least two points and both airports, choose Export FPL . See Adjust and export.

Previous Import a real flightNext Adjust and export

## Adjust and export (`/help/editor`)

Help

### Adjust and export

Check the route, tidy the waypoints and download the file for Infinite Flight.

After an import, the map fills the screen. The panel beside it (at the bottom on a phone: drag it up) has the waypoints by part of the flight, Departure , Cruise and Arrival , and an Options tab. A route drawn with Route Sketch has its waypoints in a table under the map instead: see With Route Sketch.

*[Screenshot: The editor: the route from Paris to London on the map, with the list of departure waypoints and the Export FPL button]*

#### After an import: change the route

- Choose Edit waypoints on the map

Drag a point to move it: its altitude is cleared, so set it again in the list. To add a point, point at the route and click the marker that appears.

- Remove several points at once

Choose Select points , drag a box around them, then choose Delete . Hold Shift to add to the selection.

- Choose Done editing

The waypoints are numbered again: 001, 002 and so on.

- Then work in the list

Change an altitude or a name, tick points to delete them or to clear their altitudes. Name your points last: Done editing and the taxi switches number them again.

#### After an import: options

- Departure taxi and Arrival taxi : turn one off to preview the removal of the points on the ground before take-off or after landing, then choose Apply .

- Waypoint prefix : type the start of the names, for example WP, then choose Apply prefix .

- Import TXT to waypoints : a text file with one name per line, one line for each waypoint. The first line stands for the departure airport and the last for the destination: the airports keep their codes.

- Made with Infinite Planner : ticked by default, it names the last four waypoints before the destination MADE, WITH, INFINITE and PLANNER. Untick it to leave them out.

- Signed in: flight numbers , aircraft and flight time are kept with your plan. They are not written into the FPL file.

*[Screenshot: The Options tab: departure and arrival taxi, TXT import, waypoint prefix and Made with Infinite Planner]*

#### With Route Sketch

In the table under the map, change names and altitudes, or delete points. Below it you find Made with , Without arrival and Export FPL and, signed in, the flight numbers, aircraft and flight time. The taxi, prefix and TXT tools are for imported flights only.

#### Without arrival

When ATC in Infinite Flight wants a published approach, switch on Without arrival above the export button. The downloaded file stops before the arrival, so you can add the STAR and approach in Infinite Flight. You can move the cut point. Your saved plan keeps the whole route.

#### Export

- Check the count

Infinite Flight accepts 250 waypoints at most, and a plan needs both airports.

- Choose Export FPL

The .fpl file is downloaded to your device.

Signed in, an exported plan is saved and locked. To change it, duplicate it from your dashboard.

Next, open the file in Infinite Flight: see the guide for a computer, iPhone and iPad or Android.

Previous Draw a routeNext Your dashboard

## Dashboard (`/help/dashboard`)

Help

### Your dashboard

Your flight plans, in one place. You need to be signed in.

Open Dashboard in the menu. It shows your activity over the year, your routes on a map and, under My flights , your plans with the newest first.

#### Drafts and exported flights

- Draft : saved by itself while you work, then every minute. Reopen it with Edit draft .

- Exported : final. You can view it, download it again, duplicate it or delete it.

#### What you can do

- Find a plan

Search an airport or a flight number.

- Download it again

Use Download FPL on its line.

- Change an exported plan

Open the line's menu and choose Duplicate : you get a new draft, and the original stays.

- Edit its details

Edit details in the same menu: flight number, aircraft, runways and flight time. The route does not change.

#### Your year in review

The review turns the plans you exported in 2026 into a vertical video and images to share. They are made in your browser and never uploaded. Keep the tab open while the video is recorded.

Previous Adjust and exportNext FAQ and troubleshooting

## FAQ and troubleshooting (`/help/faq`)

Help

### FAQ and troubleshooting

Quick answers, then what to check when something does not work.

{"@context":"https://schema.org","@graph":[{"name":"FAQ and troubleshooting | Infinite Planner","description":"Answers on KML and FPL files, the 250 waypoint limit, ATC, and what to do when a flight plan does not import.","url":"https://staging830921-infiniteplanner.gabyu.com/help/faq","inLanguage":"en","@type":"FAQPage","isPartOf":{"@id":"https://staging830921-infiniteplanner.gabyu.com/#website"},"mainEntity":[{"@type":"Question","name":"What file formats are supported?","acceptedAnswer":{"@type":"Answer","text":"Infinite Planner reads KML files from FlightRadar24 and FlightAware and detects the source automatically. The exported file is an FPL flight plan, which Infinite Flight can load."}},{"@type":"Question","name":"Why are my waypoints limited to 250?","acceptedAnswer":{"@type":"Answer","text":"Infinite Flight allows 250 waypoints per flight plan. When a KML file has more, Infinite Planner simplifies the route and keeps the turns and altitude changes, so the plan stays accurate within the simulator's limit."}},{"@type":"Question","name":"How accurate are the converted flight plans?","acceptedAnswer":{"@type":"Answer","text":"Plans follow the real flight data from FlightRadar24 or FlightAware: GPS coordinates are preserved, altitudes are converted from meters to feet, and redundant waypoints are removed."}},{"@type":"Question","name":"My KML file won't import. What should I do?","acceptedAnswer":{"@type":"Answer","text":"Check that the file ends in .kml and comes from FlightRadar24 or FlightAware, allow extra time for files over 10 MB, download the file again in case it is corrupted, or try another browser. If it still fails, ask on the Discord community and mention the file name and its source."}},{"@type":"Question","name":"How do I use the exported flight plan in Infinite Flight?","acceptedAnswer":{"@type":"Answer","text":"Download the .fpl file to your device, open Infinite Flight, go to the Flight Plan section, tap Import and select the file. Review the waypoints and altitudes, then pick your aircraft and fly."}},{"@type":"Question","name":"Must I purchase a subscription plan to use Infinite Planner?","acceptedAnswer":{"@type":"Answer","text":"No. FlightRadar24 requires a paid plan to download KML files, but FlightAware offers them for free for completed flights, and they work with Infinite Planner."}},{"@type":"Question","name":"I cannot import the flight plan in Infinite Flight","acceptedAnswer":{"@type":"Answer","text":"The cause is usually the file extension: the file must end in .fpl, not .fpl.xml or .kml. On iOS, show all filename extensions in the Files app and rename the file. On Android, save it where Infinite Flight can read it and check the name."}},{"@type":"Question","name":"Will ATC accept our custom flight plan?","acceptedAnswer":{"@type":"Answer","text":"Yes, you can land with ATC. Always follow ATC instructions and the ATIS. A plan from a recent real flight usually stays valid; if approach is active, replace the final waypoints with the arrival route ATC gives you."}}]},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Infinite Planner","item":"https://staging830921-infiniteplanner.gabyu.com"},{"@type":"ListItem","position":2,"name":"Help","item":"https://staging830921-infiniteplanner.gabyu.com/help"},{"@type":"ListItem","position":3,"name":"FAQ and troubleshooting","item":"https://staging830921-infiniteplanner.gabyu.com/help/faq"}]}]}

#### All Questions

What file formats are supported?

Why are my waypoints limited to 250?

How accurate are the converted flight plans?

My KML file won't import. What should I do?

How do I use the exported flight plan in Infinite Flight?

Must I purchase a subscription plan to use Infinite Planner?

I cannot import the flight plan in Infinite Flight

Will ATC accept our custom flight plan?

#### What file formats are supported?

Infinite Planner currently supports KML files from two major flight tracking services:

- FlightRadar24 KML files - The recorded track of one flight

- FlightAware KML files - The recorded track of one flight

We automatically detect the source of your KML file and parse it accordingly. The exported file format is FPL (Flight Plan), which is compatible with Infinite Flight.

#### Troubleshooting

- Import KML file is greyed out: choose both airports first.

- No drawing tools on your phone or tablet: Route Sketch works on computers only.

- An exported plan is not in your dashboard: sign in before you start. Plans made signed out are not saved.

- An exported plan cannot be edited: duplicate it.

- Sign-in did not complete: try again, and check that your browser accepts cookies.

Previous Your dashboard

## Computer (`/help/devices/desktop`)

Help

### On a computer

Windows, macOS and Linux: prepare the plan on your computer, then send the file to the device you fly on.

#### Get the KML

A KML file is the recorded track of one flight. Choose a flight that has landed, so the track is complete.

FlightAware (free for completed flights)

- Find your flight

Go to flightaware.com, search the flight number and open a flight that has landed.

- Download the track

Open its track log and choose the Google Earth (KML) download.

FlightRadar24 (paid plan)

- Find your flight

Sign in on flightradar24.com, search the flight number and open its history.

- Download the track

Pick a date that has landed and choose the KML download.

Keep the file name as it is. The flight number is read from it.

To draw your own route instead, skip this and use Route Sketch.

#### Create your plan

- Open Convert or Sketch

Convert for a KML file, Sketch to draw.

- Enter the departure and arrival airports

With Convert, then choose Import KML file.

- Adjust the route

Move, add or delete waypoints: Adjust and export shows how.

*[Screenshot: The editor on a computer, with the route on the map and the Export FPL button]*

#### Export the FPL

- Choose Export FPL

The file lands in your Downloads folder, unless your browser saves files elsewhere.

- Send it to your phone or tablet

Use whatever you already use: AirDrop from a Mac to an iPhone or iPad, a cable, a cloud drive such as iCloud Drive, Google Drive or OneDrive, or an email to yourself. Keep the name ending in .fpl .

#### Open it in Infinite Flight

- Open Infinite Flight

Set up your flight as usual, then go to the flight plan.

- Choose Import

It is the button or folder icon that loads a flight plan from a file.

- Select your .fpl file

Pick it from where you saved it on the phone or tablet.

- Check the plan before you fly

Look over the waypoints and altitudes, then add the runways and procedures ATC asks for.

#### If something goes wrong

- Import KML file is greyed out: fill in both airports first.

- Infinite Flight does not accept the file: its name must end in .fpl. Remove anything added after it, such as .xml or .txt.

- Something else: see the FAQ.

#### Video

Computer, with FlightAware. It was recorded on an earlier version of the site, so the screens look different today.

Next On iPhone and iPad

## iPhone and iPad (`/help/devices/ios`)

Help

### On iPhone and iPad

iPhone and iPad: everything happens on the device you fly on.

#### Get the KML

A KML file is the recorded track of one flight. Choose a flight that has landed, so the track is complete.

FlightAware (free for completed flights)

- Find your flight

Go to flightaware.com, search the flight number and open a flight that has landed.

- Download the track

Open its track log and choose the Google Earth (KML) download.

FlightRadar24 (paid plan)

- Find your flight

Sign in on flightradar24.com, search the flight number and open its history.

- Download the track

Pick a date that has landed and choose the KML download.

Keep the file name as it is. The flight number is read from it.

Safari saves it in the Files app, under Downloads.

Drawing your own route needs a computer: see the guide for a computer.

#### Create your plan

- Open Convert

Go to infiniteplanner.gabyu.com/convert in your browser.

- Enter the departure and arrival airports

Type an ICAO code, an airport name or a city.

- Choose Import KML file

Pick the file in Downloads.

- Adjust the route

Drag the panel under the map up to see the waypoints: Adjust and export shows how.

*[Screenshot: The Convert page on an iPhone, with the From and To fields and the Import KML file button]*

*[Screenshot: The editor on an iPhone: the route on the map and the Export FPL button at the bottom]*

*[Screenshot: The same screen with the panel dragged up, showing the waypoint list]*

#### Export the FPL

- Choose Export FPL

If the browser asks, accept the download.

- Find the file

Open the Files app, then Downloads. The name must end in .fpl.

#### Open it in Infinite Flight

- Open Infinite Flight

Set up your flight as usual, then go to the flight plan.

- Choose Import

It is the button or folder icon that loads a flight plan from a file.

- Select your .fpl file

It is in Files, under Downloads.

- Check the plan before you fly

Look over the waypoints and altitudes, then add the runways and procedures ATC asks for.

#### If something goes wrong

- Import KML file is greyed out: fill in both airports first.

- The file ends in .fpl.xml or similar: in the Files app, turn on "Show All Filename Extensions", then rename the file so that it ends in .fpl.

- Something else: see the FAQ.

#### Video

iPad, with FlightRadar24. It was recorded on an earlier version of the site, so the screens look different today.

Previous On a computerNext On Android

## Android (`/help/devices/android`)

Help

### On Android

Android phones and tablets: everything happens on the device you fly on.

#### Get the KML

A KML file is the recorded track of one flight. Choose a flight that has landed, so the track is complete.

FlightAware (free for completed flights)

- Find your flight

Go to flightaware.com, search the flight number and open a flight that has landed.

- Download the track

Open its track log and choose the Google Earth (KML) download.

FlightRadar24 (paid plan)

- Find your flight

Sign in on flightradar24.com, search the flight number and open its history.

- Download the track

Pick a date that has landed and choose the KML download.

Keep the file name as it is. The flight number is read from it.

The file goes to your Downloads folder.

Drawing your own route needs a computer: see the guide for a computer.

#### Create your plan

- Open Convert

Go to infiniteplanner.gabyu.com/convert in your browser.

- Enter the departure and arrival airports

Type an ICAO code, an airport name or a city.

- Choose Import KML file

Pick the file in Downloads.

- Adjust the route

Drag the panel under the map up to see the waypoints: Adjust and export shows how.

*[Screenshot: The Convert page on an Android phone, with the From and To fields and the Import KML file button]*

*[Screenshot: The editor on an Android phone: the route on the map and the Export FPL button at the bottom]*

#### Export the FPL

- Choose Export FPL

If the browser asks, accept the download.

- Find the file

Open your file manager, often called Files, then Downloads. The name must end in .fpl.

#### Open it in Infinite Flight

- Open Infinite Flight

Set up your flight as usual, then go to the flight plan.

- Choose Import

It is the button or folder icon that loads a flight plan from a file.

- Select your .fpl file

It is in your Downloads folder.

- Check the plan before you fly

Look over the waypoints and altitudes, then add the runways and procedures ATC asks for.

#### If something goes wrong

- Import KML file is greyed out: fill in both airports first.

- Infinite Flight does not see the file: check that its name ends in .fpl, and save it in a folder Infinite Flight is allowed to read.

- Something else: see the FAQ.

#### Video

Android, with FlightRadar24. It was recorded on an earlier version of the site, so the screens look different today.

Previous On iPhone and iPad

## Explore (`/help/explore`, hidden until launch)

The community library of flight plans. You need to be signed in.

#### Find a flight plan

- **Open Explore.**

It is in the menu at the top, or at infiniteplanner.gabyu.com/explore.

- **Search.**

By airport code, city or flight number, or by route, for example CDG to LAX.

- **Sort.**

Popular, Latest, Most imported, Most downloaded or Most liked.

- **Open a plan.**

Its page shows the route on a map, the altitude profile and the distance.

#### Use a plan

- Download: you get the .fpl file.

- Import to my flight plans: a copy lands in your dashboard as a draft. Adjust it and export it as your own. The original never changes.

- Like: find it again under Favorites in your dashboard.

#### Publish yours

Every plan is private until you switch Publish on Explore on in the editor, or Public in your dashboard. You are asked to confirm that you have the right to share it. Your name and avatar are shown with it, and you can make it private again at any time.

Plans converted from FlightRadar24 or FlightAware files cannot be published. A copy of someone else's plan can be published once you have changed its route.

#### Report a problem

On a plan's page, choose Report and give a reason. Only the admins see your report.

## FAQ answers in the data search engines read (`lib/faq.ts`)

The page shows the same answers with more formatting (`components/faq-selector.tsx`); only the first is visible above.

**What file formats are supported?**

Infinite Planner reads KML files from FlightRadar24 and FlightAware and detects the source automatically. The exported file is an FPL flight plan, which Infinite Flight can load.

**Why are my waypoints limited to 250?**

Infinite Flight allows 250 waypoints per flight plan. When a KML file has more, Infinite Planner simplifies the route and keeps the turns and altitude changes, so the plan stays accurate within the simulator's limit.

**How accurate are the converted flight plans?**

Plans follow the real flight data from FlightRadar24 or FlightAware: GPS coordinates are preserved, altitudes are converted from meters to feet, and redundant waypoints are removed.

**My KML file won't import. What should I do?**

Check that the file ends in .kml and comes from FlightRadar24 or FlightAware, allow extra time for files over 10 MB, download the file again in case it is corrupted, or try another browser. If it still fails, ask on the Discord community and mention the file name and its source.

**How do I use the exported flight plan in Infinite Flight?**

Download the .fpl file to your device, open Infinite Flight, go to the Flight Plan section, tap Import and select the file. Review the waypoints and altitudes, then pick your aircraft and fly.

**Must I purchase a subscription plan to use Infinite Planner?**

No. FlightRadar24 requires a paid plan to download KML files, but FlightAware offers them for free for completed flights, and they work with Infinite Planner.

**I cannot import the flight plan in Infinite Flight**

The cause is usually the file extension: the file must end in .fpl, not .fpl.xml or .kml. On iOS, show all filename extensions in the Files app and rename the file. On Android, save it where Infinite Flight can read it and check the name.

**Will ATC accept our custom flight plan?**

Yes, you can land with ATC. Always follow ATC instructions and the ATIS. A plan from a recent real flight usually stays valid; if approach is active, replace the final waypoints with the arrival route ATC gives you.

**What is Explore, and who can see my flight plans?**

Explore is the library of flight plans published by the community. Plans converted from FlightRadar24 or FlightAware files stay private. Your plans are private until you make one public; a public plan is listed in Explore for signed-in users, with your name and avatar. You can make it private again at any time.

**Can I download or adapt someone else's flight plan?**

Yes, when signed in. Download gives you the .fpl file. Import adds a copy to your dashboard that you can edit and export as your own; the original never changes. You can also like a plan to find it under Favorites.

**How do I report a flight plan?**

Open the flight plan while signed in and choose Report, then pick a reason. Admins review reports and can hide a plan. For rights infringement, write to the address in the Terms of Service.
