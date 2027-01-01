# Changelog

All notable changes to Infinite Planner are documented here.

## 2027-01-02 (Explore front editor)

### Changed
- **Admin, Explore**: pinning, unpinning, reordering and notes now change the screen at once, and one Save button writes the whole selection. Needs migration `20270101000200`.

## 2027-01-01 (admin sign-in column)

### Added
- **Admin, Users**: a Sign-in column shows with icons whether each account uses Discord, Infinite Flight (∞) or both. Needs migration `20270101000100`.

## 2027-01-01 (Explore pick order)

### Fixed
- **Admin, Explore**: the arrows that reorder the pinned plans now work after a pinned plan has been deleted (migration `20270101000000_explore_pick_order.sql`).

## 2026-12-31 (FAQ and automatic ATC)

### Changed
- **FAQ**: one column of questions grouped by subject, each opening in place with its own address, instead of the list and answer panel side by side.
- **Automatic ATC**: the FAQ, the editor chapter and the device guides now say that Infinite Flight's automatic ATC does not support custom flight plans, and recommend applying an approach in the game.

## 2026-12-30 (help manual)

### Changed
- **The help page is now a manual**: a contents page, one page per subject (import, Route Sketch, editor, dashboard, account, FAQ) with screenshots, and one guide each for computers, iPhone and iPad, and Android. An Explore chapter appears when the library opens.
- `/faq` and `/how-it-works` lead to the new pages. Help moved from the header to the footer, before Terms, on every screen.
- Each help page has the list of chapters beside it (behind **All chapters** on a phone).

## 2026-12-30 (Convert on phones)

### Fixed
- **Convert no longer scrolls sideways on a phone**: a long airport name now truncates under its field, and the airport suggestions stay on screen.

## 2026-12-29 (Continue with Infinite Flight)

### Added
- **Sign in with Infinite Flight**, next to Discord, once `NEXT_PUBLIC_IF_LOGIN_ENABLED` is on. Only the link to the Infinite Flight account is stored; without Discord, pilots choose their public name on the dashboard.
- **Connect both** to one account from the account menu. A new, empty Infinite Flight account can be removed on the spot by someone who already uses Discord.

### Changed
- The header, dashboard and review greeting take the account's name from its profile. Sign-in wording no longer assumes Discord.

## 2026-12-27 (light / dark fade)

### Changed
- **Switching between light and dark mode now fades over half a second** instead of snapping. It stays instant with reduced motion turned on and in browsers without View Transitions.

## 2026-12-27 (publishing on export)

### Fixed
- **"Couldn't change the visibility" shown after an export that did publish the plan** (seen on a tablet). Publishing now goes out before the download starts, like the save, and a publish that gets no answer is tried once more.

## 2026-12-13 (exports saved to the dashboard)

### Fixed
- **No more extra draft after an unconfirmed export.** If the page got no answer for an export, it now keeps trying to confirm that export (and then removes the error message) instead of saving a draft next to it.
- **An export that was sometimes not saved to the dashboard** ("Couldn't reach the server"), seen on a phone. The plan is now saved before the download starts (waiting a few seconds at most), and a save that gets no answer is tried once more without creating a duplicate.

## 2026-12-13 (admin publishing of tracker plans)

### Changed
- **Admins can publish plans converted from FlightRadar24 or FlightAware files**, after ticking the same "right to share" box as for an imported file; the declaration is recorded. Nothing changes for anyone else, and AeroHub Radar plans stay private.

## 2026-12-08 (departure after a backtrack)

### Fixed
- **Saving a departure after a backtrack.** A flight that taxies back up the runway before turning around was read as a takeoff from the opposite end (04 instead of 22), so the Save procedure button never appeared for the runway you picked. The takeoff now starts at the turnaround, and trimming the ground waypoints removes the backtrack too.
- **Saving a straight-out departure.** A departure with no turn was judged too short and could not be saved.

## 2026-12-07 (2026 review video pauses)

### Changed
- **2026 review video**: the world map stays one second longer once all the routes are drawn, and each airport close-up holds one second after its last track appears, so the whole picture can be read. The video is 3 seconds longer with two airports.

## 2026-12-07 (2026 review)

### Added
- **Your 2026 review**. A third view in the dashboard, next to Activity and Map (and at `/review`, with the same row of views on top), turns your exported plans of the year into a vertical video (1080 x 1920, MP4) with the Infinite Planner logo, ready for Instagram. The flights play in the order you created them, with the date on top, over a dark world map in the altitude colours. The two airports you used most get a close-up of their departures and arrivals; a second airport only gets one when it has at least 3 movements. Next to the video, ready-made images to save or share: your year in numbers, all your flight plans on the map, and one close-up per airport. A thank-you opens the page. Your name and the 4-letter ICAO codes are on it. The video and the images are made in your browser and never uploaded. Plans are counted by the UTC date they were exported on.

## 2026-12-02 (flight time)

### Added
- **Edit the flight time from the dashboard.** The Edit details window now has hours and minutes for the flight time, on drafts and exported plans alike (the downloaded file is not touched). Leave both blank to clear it. Migration `20261202000000_plan_details_flight_time.sql` (applied on staging and prod).

## 2026-11-26 (editor panel)

### Added
- **Runway numbers on the map.** Departure and Arrival zoom to the airport and write each runway number at its end, coloured by the ATIS or the wind; click one to choose it. They show only when zoomed in.
- **Publish on Explore before exporting.** For plans that can be published, switch it on at any time; the plan is published when you export it (after the usual confirmation).

### Changed
- **A calmer editor panel.** The airport block now goes in two steps, runway then procedure, and folds into one line once you have applied, saved or kept one. The waypoint list shows one line per point (latitude and longitude appear on the selected row) and scrolls together with the block.
- **A shorter export block.** **Without arrival** and **Publish on Explore** are one line each, with their explanation behind a (?). **Export FPL** spans the panel, shows its progress, then a confirmation. An exported plan shows a lock instead of a sentence.
- Plans from a tracker file no longer show the publish switch.
- **Options in two groups**, Flight and Waypoints. The taxi switches (departure and arrival) moved there.
- Passing messages in the editor are now notifications; applying a procedure no longer asks for a second confirmation (Undo is still offered).

### Fixed
- The wind on a runway is shown in whole knots.
- The fields of the Options tab all have the same height.

## 2026-11-26

Everything released since 2026-10-01.

### Added
- **Export without arrival.** A switch above **Export FPL** downloads the plan without the airborne arrival, so you can add the STAR and approach in Infinite Flight when AI ATC asks for a published approach. The cut starts after the top of descent (or about 120 NM out when the file has no altitudes) and you can move it on the map or in the list. Landing and taxi waypoints stay unless you removed them, the destination stays last, and your saved plan, dashboard and shared downloads keep the whole route.
- **A warning when your plan's runway is not the ATIS's.** If the plan departs (or lands on) a runway the ATIS does not have in use, the airport card says so and points you to the runways in green. It disappears once the plan flies a listed runway (pick one, then apply a procedure).
- **Edit a flight's details from the dashboard.** The row menu has **Edit details**: flight number, aircraft, departure runway and arrival runway, on drafts and exported plans alike (they live in our system, the route and the FPL never change). The runways are filled in by the editor when it detects them or when you pick a procedure or a runway, and show under the flight number in the list. Needs the `20261107000000_plan_details_and_admin_guides.sql` migration.
- **Admin: procedures saved by members.** Admin → Procedures has a new **Saved by members** list: who saved each procedure and when, a small drawing of the path, a **Preview** that draws it on the map above (with the altitude of each point), and a Delete (plans that used it are untouched). They also count in the airport list and the coverage grid.
- **Arrival procedures.** The Arrival tab now has the same procedures as Departure: your plan's arrival ("Arriving from North · 85 NM · 012°") can be saved, dated, applied to the runway you pick, and restored to the original. Needs the `20261106000000_runway_guides_arrival.sql` migration.
- **Procedures in the departure card.** Under the runway tiles, your plan's departure ("Departing East · 227 NM · 106°") can be saved as a procedure. Pick a runway and the list shows the procedures you saved for it, dated, with a check on the one your plan flies. **Apply** puts one into the plan in one undo step; **Restore** brings the original departure back.
- **Aircraft.** A new **Aircraft** field in the editor's Options (signed in), with the aircraft Infinite Flight offers as suggestions, found from any part of the name or its short code ("359" finds the A350-900), or type your own. The chip beside the route shows the short code (A359). It is kept with your plan, never written into the FPL. A small **⚠ AC** shows beside the route until it is filled in.
- **A flight number button.** A small **⚠ #** appears beside the route when the plan has no flight number; it opens the field.
- **Explore: a library of community flight plans** (not announced yet: it opens to everyone only when the launch switch is flipped; until then admins use it alone). Every exported flight plan is **Private** until you switch its **visibility** to **Public** (listed in the library and indexed by search engines; there is no in-between). The link to a public plan and its library entry are the same address, `/explore/plans/lfpg-klax-af65-k3x9p2qa`. Plan pages show the route on a map of dots like the homepage globe, an altitude graph, the distance and the figures that matter, with airport codes, IATA codes and city names so they can be found by search.
- **Browse, search and sort.** `/explore` lists the library by Popular, Latest, Most imported, Most downloaded or Most liked, with search by airport (ICAO, IATA or city), flight number or "CDG to LAX", filters, and pages for every route (`/explore/routes/lfpg-klax`), airport (`/explore/location/KPHX`) and flight number (`/explore/flight_number/AF69`). Routes are drawn over the land as dots and coloured by altitude, like the homepage globe.
- **Download, like, import.** Signed in with Discord, you can download a plan, like it (Favorites in your dashboard) and **import** it: a copy lands in your dashboard and opens in the map, ready to adjust and export as your own. Signed out, you see everything and are invited to sign in; whatever you clicked is done when you come back. A copy shows "Based on…" in your dashboard, or "Original no longer available" if the author unpublished it.
- **Pilot profiles.** Signed-in users can open a profile (`/pilots/…`): published plans, up to six featured ones, and a few totals.
- **A calmer preview card for shared links** (Discord, X, Slack...): a near-black card like the site in dark mode, the two cities as the headline with their airport codes underneath, the route drawn in white over the land as dots, and a single touch of blue. No altitude colours on the card.
- **A new top for Explore.** A featured stage with the flight drawn in three shots that loop (the departure and its climb, the whole cruise, the arrival and its descent), and a short list of the next plans beside it; after each loop the stage moves on to the next one. Point at the stage with a mouse to see the whole route; on a phone or tablet it just keeps looping. Nothing moves for people who ask their device to reduce motion, and the page still ships a plain drawing of the route for search engines. The plans on the front are chosen by an admin (up to six, in order, each with an optional editor's note), and filled in with the most popular ones.
- **Report a flight plan.** Signed-in users can report a published plan (a reason and a few words).
- **Contributors.** A new role between a Discord member and an admin: the members an admin raises to publish flight plans while the library is still in soft launch. They see the same site as everyone else (no admin space) plus the library; after the launch they keep a **Contributor** badge on their profile and on their plans. The admin dashboard has a new **Contributors** tab: find a member, make them a contributor, see how many plans each one published, and demote them.
- **A Routes section in the admin dashboard**: the library with its coverage, the open reports (resolve, or hide the plan), a Hide / Unhide on every plan, and a switch to stop a user from publishing.

### Changed
- **A slimmer footer, and a way to support the project.** On the planner (convert, sketch, dashboard) the footer is one thin line (© 2026, Terms, Privacy, Cookies, **Support the project**) so the editor keeps its room on small phones; the other pages keep the full footer, now in three short lines. **Support the project** opens the project's Ko-fi page: optional, not a donation to an organisation, nothing in return. The Terms (new section "Supporting the project"), the Privacy Policy and the Cookie Policy now say so.
- **Admin Procedures: a tidier top.** The odd airport box is now a plain heading with a small "Open an airport" search on its right, and the "Staging copy of production" card (and the copy function behind it) is gone. A single line at the top shows the airports that **recently** received flight files or members' procedures ("LFPG 2 hrs ago"), a click opens one. Needs the `20261109000000_admin_recent_procedure_airports.sql` migration (without it the line is just not shown).
- **Admin Procedures: no more runway warnings, and Edit for members' procedures.** The notes about a runway the analysis could not tell ("runway marked XX", "not matched by the ground trim"...) are no longer shown: the runway is chosen by hand at import. A procedure a member saved with a wrong or missing runway can now be corrected from **Saved by members → Edit** (same map and the same runway and direction pickers as the import). Needs the `20261108000000_admin_update_runway_guide.sql` migration.
- **Dashboard: shorter dates and runways in the route.** The date reads "3 hrs ago", "yesterday", "2 days ago" (the exact time is in the tooltip), and the route shows the runways when known: `LFPG @08R → KBOS @27`.
- **Dashboard rows show where a plan comes from and its aircraft** next to the airports, in small tags of the same size as Draft: **FR24** or **FA** (or Sketch / File) and the aircraft code (A359). Hover a tag for the full name.
- **Admin Procedures: import one procedure at a time.** **Import Flight Plans** reads the files and opens a step-by-step review: one procedure per screen (a flight gives a departure and an arrival), each with a map zoomed on its airport and the flight drawn as a fine line coloured by altitude, like the plan editor. Click a runway end (or pick it) and choose the direction, or leave the procedure out; Next / Previous move between screens, and the last screen lists everything to import in one go. Nothing is saved before that. Members' procedures are now drawn on the main map with the flight files and count in the totals; **Preview** shows one of them alone (**Show all** brings the rest back).
- **Admin coverage grid: parallel runways are separate rows** (08L and 08R each have their own arrivals and departures). Directions marked "not needed" before keep applying to both.
- **Admin coverage grid: "Mark directions not needed" is gone.** Whoever looks after an airport calls a whole column finished with **Mark arrivals as done** or **Mark departures as done**; an admin checks it.
- **Runway tiles are small.** Six runways to a row, all the same size, coloured by how the wind favours them; the headwind and crosswind of the chosen runway are written under the tiles instead of on each one.
- **The simulation-only notice is in every footer** of the site (including the admin area and the homepage globe), and no longer repeats beside the export buttons.
- **Publishing a converted plan.** A plan converted from a FlightRadar24 or FlightAware file shows only the note that it can't be published (no switch); every other plan shows only the switch.
- **Switching between Departure and Arrival is instant**: the live airport data is kept while the page is open and refreshed in the background.
- **Notices fade out** by themselves (the import message and the waypoint simplification block).
- **Share links are gone.** The Share button is replaced by a **Visibility** switch (Private / Public) on every exported flight plan, in the dashboard and in the editor. All the links created by the old sharing feature stop working. Downloading will require a Discord sign-in once the library is launched.
- **Flight number you can edit.** In the flight plan editor (signed in) a new **Flight number** field lets you change or clear the number read from the file name, for a codeshare or a number of your own, until you export. It is saved with the plan.
- **Breadcrumb on plan pages**: Explore / route / flight number, each step a link back up. The **Explore** item of the menu stays clickable on the pages under it.
- **Help.** The guide and the FAQ are one page, **Help**, in the menu; `/how-it-works` and `/faq` redirect to it.
- **The map screen of Convert is the flight plan editor.**
- **The Terms of Service, Privacy Policy and FAQ cover the library**: visibility, the licence to display published plans, who sees your name and avatar, profiles, reports and what deleting an account removes. These texts need a human read before release.

- **Rich previews for shared links.** Pasting a share link in Discord, Slack or X now shows a card built for that flight: the route in the title (`LFPG → KSFO - Flight plan by <author>`), the airport names, flight number and flight time in the description, and a generated image with the route drawn on it and the Infinite Planner logo in the corner. Before, every shared link showed the generic homepage card. A stopped link shows nothing.
- **A personal dashboard.** The history page is now a dashboard (avatar menu or the **Dashboard** link in the header, [/dashboard](https://infiniteplanner.gabyu.com/dashboard)): a welcome with your Discord name, a graph of the flight plans you generated over the last year, and **My flights**, your list of plans, newest first. Signing in from the homepage now lands you on it; signing in from anywhere else (Convert, Sketch...) keeps you where you were.
- **Drafts.** While you edit in Convert or Sketch (signed in), your flight plan is saved as a **draft**: the first save happens when you close the map after importing (in Sketch, once the route has two points and both airports are set), then it autosaves every minute while you change things. Reopen a draft from the dashboard with **Edit** to carry on where you stopped. Drafts show a **Draft** label in the list; you can view, edit or delete them.
- **Exported plans are locked.** Once you export, the plan is final: no more edits, not even its flight time. To change it, **Duplicate** it from the dashboard: you get a new draft, and the copy is never shared. Exported plans can be viewed, downloaded again, shared, duplicated or deleted (deleting one also kills its share link).
- **Flight history.** Every flight plan you export while signed in is kept in your account (it used to be "history", now the "My flights" list). Each entry shows its source, flight number (only when it can be read reliably from the KML's filename), the full origin and destination airport names, and the flight time if you entered one. Only the generated flight plan is kept, never the KML you imported. Signed out, Convert and Route Sketch work exactly as before and nothing is saved.
- **Share a flight plan.** A **Share** button on each exported plan of your dashboard (and next to Export FPL once you have exported) creates a link anyone can open, without an account, to view the plan on a map and download it. The link always shows the plan as it is now (it isn't a frozen copy), and **Stop sharing** switches it off immediately. Sharing again later creates a brand new link.
- **Flight number in Convert.** When the KML's file name carries one (FlightAware: `FlightAware_KLM605_EHAM_KSFO_20260526.kml`, FlightRadar24: `AF186-41db2d6c.kml`), the flight number and the source show in the sidebar, and are saved with the plan. If the file was renamed, it says so and nothing is guessed.
- **Optional flight time and a Share button, right on the page.** In Convert and Route Sketch, next to Export: the "Made with Infinite Planner" checkbox, the optional flight time (signed in; typed in by hand for now), **Export FPL** and **Share**. Share saves the plan to your history and opens the link modal, so you never have to go to the history first.
- **Sign in with Discord.** A new "Sign in" button in the header lets you sign in with your Discord account, and an avatar menu lets you sign out. Accounts are optional and nothing on the site requires one yet: this is the groundwork for saving and sharing your flight plans later. See the updated [Cookie Policy](https://infiniteplanner.gabyu.com/cookies) for what signing in stores.
- **Terms of Service and Privacy Policy.** New [/terms](https://infiniteplanner.gabyu.com/terms) and [/privacy](https://infiniteplanner.gabyu.com/privacy) pages. Terms of Service, Privacy Policy and Cookie Policy are now linked from the footer of every page, including the admin sign-in pages and dashboard.

### Changed
- **Terms of Service and Privacy Policy now cover sharing and your Discord name.** They state that your Discord username is the name that identifies you on the site and is shown as the author of every flight plan you share, and that nothing else from your profile (avatar, email) is shown to other people.
- **Shared links name their author.** The shared page, its preview card and its data now show the Discord username of the person who shared the plan (an admin account shows as "Infinite Planner admin"). It is always shown and can't be turned off; the share dialog says so. Links shared before this show the author too.
- **"Made with Infinite Planner" works the same everywhere.** One checkbox on the page, ticked by default, in both Convert and Route Sketch: it names the last four waypoints before the destination MADE, WITH, INFINITE and PLANNER (it needs at least six waypoints). Untick it to leave them out of that plan. This replaces the old behaviour where Route Sketch added them on its own once a route had seven waypoints, and Convert had it off by default. Unticking it now only changes those four waypoints and leaves every other name you set alone.
- **A new look for Convert, Route Sketch, the flight history and shared plans**, in the same compact style as the admin dashboard: tighter spacing and controls, hairline borders, subtle gray hover states. The accent stays blue and the header is unchanged.
- **Flight history** has its own link in the header for signed-in users, and **Reset planner** now only appears in Convert once a flight has been converted.
- **Convert, Route Sketch, the flight history and shared plans have a new look**, in the same compact style as the admin dashboard: tighter spacing and controls, hairline borders, subtle gray hover states. The accent stays blue.
- **Admin overview: the activity graph now counts exported flight plans of signed-in users** (the new `flight_plans` table) instead of the anonymous statistics, so it starts almost empty and fills from now on. Exports made while signed out no longer appear in it. The homepage counters are unchanged.
- The Cookie Policy no longer claims there are "no accounts, no logins" now that Discord sign-in exists.

### Fixed
- Waypoint names containing characters like `&` or `<` produced an invalid `.fpl` file. They're now escaped properly.

## 2026-10-01

### Added
- **Route Sketch: draw a flight plan from scratch.** A new way to build a flight plan without importing anything — draw a route on a blank map with a **Line** tool for straight legs or a **Pen** tool (click for a corner point, click-and-drag to pull a curve handle, Illustrator-style) for sweeping turns. Switch to the **Selection** tool afterward to drag anchors or curve handles independently, with full undo/redo. Desktop only for now — there's no touch equivalent for the pen tool yet, so phones/tablets are pointed at the KML import flow instead of a half-working drawing tool.
- Import and Route Sketch each have their own address now: **[/convert](https://infiniteplanner.gabyu.com/convert)** and **[/sketch](https://infiniteplanner.gabyu.com/sketch)**, picked from a chooser on the homepage. Old `/planner` links redirect to `/convert` instead of 404ing.

### Fixed
- **Route Sketch flight plans were invisible to the homepage stats.** "Popular Airports," "Unique Airports," and the flight counter only ever counted KML imports, because the recording step was never wired up for hand-drawn routes. It now is.
- A long-standing bug where exporting a flight plan silently failed to increment the raw flight counter on the backend (it was swallowed and never visible to users) — removed the broken code path; counting now happens the same reliable way for both flows.
- The flight plan preview's "Clear drawing" confirmation and other dialogs could render behind the map's own controls in Route Sketch.

### Changed
- New tagline: "The Flight Plan Hub for Infinite Flight."
- Site header cleaned up: no more Discord button, plain "Convert"/"Sketch" links added, "Reset Planner" only shows where it's meaningful (the import flow).

## 2026-09-14

### Added
- **GDPR-compliant cookie consent for Google Analytics.** A bottom banner asks before anything loads (equal-weight Accept/Reject, no dark patterns); declining also disables an already-active session. New `/cookies` policy page, plus a "Cookie preferences" link in the footer to change the choice later.

## 2026-08-27

### Fixed
- **Statistics were stale.** "Popular Airports", "Popular Flights", and "Unique Airports" on the homepage were frozen on the first ~1000 flights ever imported (June–July 2025), because the underlying query fetched all rows unpaginated and Supabase caps that at 1000 rows by default. Aggregation now happens in Postgres, so the numbers reflect every flight regardless of how large the dataset grows. "Total Flights Analyzed" was already accurate and unaffected.

## 2026-08-25

### Added
- **Multi-point selection on the flight plan map.** New "Select Points" mode: drag a selection box around a cluster of waypoints (like selecting icons in Finder) to select several at once, then delete them all in one tap. Shift-drag adds to the current selection instead of replacing it.

### Fixed
- **Mobile map was broken.** The flight plan preview dialog could overflow the screen on phones and tablets, leaving buttons (Close, zoom, Departure/Arrival) stuck off-screen with no way to reach them. Dialogs now cap their height and scroll instead of overflowing.

## 2026-08-24

### Added
- Google Analytics tracking (gtag.js).

---

*Entries above cover recent work; older history is available in the [commit log](https://github.com/gabyu/infinite-planner/commits/main).*
