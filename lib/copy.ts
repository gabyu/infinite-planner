/**
 * Every new user-facing string of the editor revamp and the Explore launch lives here, grouped by screen.
 * Components never hard-code these. The text is the "Calm" option, approved for the first production release (see copy-review-step-N.md for the
 * alternatives). A new string is added with `// PROVISIONAL` at the end of its line until Gabriel approves it: `pnpm
 * check:copy` fails while any remain, and the production build runs it.
 */

import { LIBRARY_NAV_LABEL } from "@/lib/brand"

export const copy = {
  auth: {
    signIn: "Sign in", // PROVISIONAL
    nameLabel: "Your public name", // PROVISIONAL
    nameHint: "2 to 32 characters. Shown as the author of the flight plans you publish.", // PROVISIONAL
    nameSave: "Save name", // PROVISIONAL
    nameSaved: "Name saved.", // PROVISIONAL
    nameLength: "Use 2 to 32 characters.", // PROVISIONAL
    nameCharacters: "Use letters, numbers, spaces and punctuation only.", // PROVISIONAL
    nameReserved: "That name is reserved. Choose another.", // PROVISIONAL
    nameTaken: "Someone already uses that name. Choose another.", // PROVISIONAL
    nameFailed: "Couldn't save your name. Please try again.", // PROVISIONAL
    signInTitle: "Sign in to Infinite Planner", // PROVISIONAL
    withDiscord: "Continue with Discord", // PROVISIONAL
    withInfiniteFlight: "Continue with Infinite Flight", // PROVISIONAL
    connectDiscord: "Connect Discord", // PROVISIONAL
    connectInfiniteFlight: "Connect Infinite Flight", // PROVISIONAL
    connectPrompt: "Connect Infinite Flight, so both buttons open this account.", // PROVISIONAL
    connectFailed: "Couldn't start the connection. Please try again.", // PROVISIONAL
    alreadyDiscord: "I already use Discord", // PROVISIONAL
    alreadyDiscordTitle: "Already signed up with Discord?", // PROVISIONAL
    alreadyDiscordBody: "This is a new, empty account. We can remove it and sign you in with Discord, then connect Infinite Flight to the account you already have.", // PROVISIONAL
    alreadyDiscordConfirm: "Remove it and continue with Discord", // PROVISIONAL
    keepAccount: "No, keep this account", // PROVISIONAL
    discardFailed: "Couldn't remove this account. Sign out, sign in again and retry.", // PROVISIONAL
    identityTaken: "That login already belongs to another account. If that account is new and empty, sign in with it and choose “I already use Discord”. Otherwise, contact us.", // PROVISIONAL
  },
  editor: {
    // Panel
    panelCollapse: "Hide panel",
    panelExpand: "Show panel",
    statsDistance: "Distance",
    statsWaypoints: "Waypoints",
    statsMaxAltitude: "Max altitude",
    statsFlightTime: "Flight time",
    detailsHeading: "Flight details",
    waypointsHeading: "Waypoints",
    selectAll: "Select all waypoints",
    deleteSelected: "Delete selected waypoints",
    clearAltitudes: "Clear altitudes of selected waypoints",
    waypointName: "Waypoint name",
    waypointAltitude: "Altitude in feet",
    waypointLatitude: "Latitude",
    waypointLongitude: "Longitude",
    waypointLimit: "Over the 250 waypoint limit",
    optionsHeading: "Options",
    groupFlight: "Flight",
    groupWaypoints: "Waypoints",
    tabDeparture: "Departure",
    tabCruise: "Cruise",
    tabArrival: "Arrival",
    flightNumbersLabel: "Flight numbers",
    flightNumberPrimary: "Main flight number",
    addFlightNumber: "#",
    noFlightNumber: "No flight number",
    flightNumberRemove: "Remove",
    flightNumberPlaceholder: "e.g. AF69",
    flightNumberAddPlaceholder: "Add another",
    aircraftLabel: "Aircraft",
    aircraftPlaceholder: "e.g. Boeing 777-300ER",
    aircraftChip: "AC",
    aircraftAdd: "Add the aircraft",
    aircraftHelp: "Optional. The aircraft you fly this plan with. Kept with your plan, not written into the FPL.",
    flightNumbersHelp: "Optional. Read from the file name when it carries one. Add the other numbers the flight goes by (codeshares), then press Enter. The first is the main one. Letters and digits, up to 12 each, up to 6. Saved with the plan.",
    sheetHandle: "Drag to resize the panel",

    // Export without arrival (above Export FPL)
    withoutArrival: "Without arrival",
    withoutArrivalHint: "For AI ATC: add the arrival and approach in Infinite Flight.",
    moveCut: "Move cut point",
    pickCut: "Click the last waypoint to keep",
    pickCutOutside: "Pick a waypoint between the departure and the landing",
    cutUnavailable: "No arrival to remove from this plan",
    cutBadge: "Cut",

    // Export block
    exportFpl: "Export FPL",
    exportBusy: "Exporting...",
    exportDone: "Downloaded",
    runwayOnMap: "Runway",
    exportHelp: "About",
    simplifiedTitle: "Waypoint simplification applied",
    planLocked: "Exported and saved: this plan is locked.",
    planLockedLabel: "This plan is locked",
    dashboard: "Dashboard",

    // Ground movements (Options)
    taxiDeparture: "Departure taxi",
    taxiArrival: "Arrival taxi",
    groundHint: "On keeps the taxi before take-off and after landing. Turn off to remove it.",
    trimApply: "Apply",
    trimCancel: "Cancel",
    trimApproximate: "Approximate",
    trimNone: "No ground movements found",
    trimLoading: "Looking at the runways...",
    trimUndo: "Undo",
    trimBrandingNote: "The plan is now too short for Made with Infinite Planner, so it was left out.",

    // Going back to the Convert start screen
    leaveTitle: "Are you sure you want to go back?",
    leaveBody: "This flight plan hasn't been exported or saved. Going back erases everything you created.",
    leaveStay: "Stay",
    leaveConfirm: "Go back and erase",

    // Map toolbar
    editWaypoints: "Edit waypoints",
    doneEditing: "Done editing",
    selectPoints: "Select points",
    doneSelecting: "Done selecting",
    deleteWaypoints: "Delete",
    fitRoute: "Fit route",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomToDeparture: "Zoom to departure",
    zoomToArrival: "Zoom to arrival",
    mapLoading: "Loading map...",
    mapStyle: "Map style",
    styleAuto: "Auto",
    styleLight: "Light",
    styleDark: "Dark",
    styleColour: "Colour",
    altitudeColours: "Altitude colours",

    // Altitude strip
    altitudeHeading: "Altitude profile",
    altitudeShow: "Show altitude profile",
    altitudeHide: "Hide altitude profile",
    altitudeNone: "No altitude data in this plan yet.",
  },

  // Live airport information (editor Options). Every line below waits for Gabriel's approval.
  // The yearly review: the page, and the words written on the video and the image (approved by Gab on 2026-12-07). {placeholders} are filled in by fill().
  review: {
    title: "Your {year} review",
    intro: "Everything you planned this year, as a video and an image to share.",
    signIn: "Your review is built from your exported flight plans. Sign in to see it.",
    loading: "Preparing your review",
    loadError: "Couldn't load your review right now. Try again in a moment.",
    emptyTitle: "Nothing to review yet",
    emptyBody: "Your review is built from the flight plans you export. Export one and it appears here.",
    emptyAction: "Convert a flight",
    dashboardLink: "{year} review",
    thanks: "Thank you for planning your flights with Infinite Planner.",
    play: "Play",
    pause: "Pause",
    position: "Position in the video, in seconds",
    makeVideo: "Make video",
    recording: "Recording, {percent}%",
    recordingHint: "Keep this tab open until it's done.",
    cancel: "Cancel",
    saveVideo: "Save video",
    share: "Share",
    videoReady: "Your video is ready ({size} MB).",
    videoUnsupported: "This browser can't record video. Make the image instead.",
    videoFailed: "The video couldn't be made. Try again.",
    tabHidden: "Recording stopped because the tab was hidden. Keep it open and try again.",
    cancelled: "Recording cancelled.",
    encoderFailed: "The browser's video encoder failed. Try again.",
    canvasLabel: "Animation of your {count} flight plans",
    stillsHeading: "Ready-made images",
    stillStats: "Your year in numbers",
    stillWorld: "All your flight plans",
    stillAirport: "{airport}",
    save: "Save",
    saveStill: "Save the image: {label}",
    // Written on the video and the image
    video: {
      headline: "My {year}",
      byName: "Custom FPLs by {name}",
      byNobody: "Every flight I planned",
      flightPlan: { one: "flight plan", other: "flight plans" },
      airport: { one: "airport", other: "airports" },
      country: { one: "country", other: "countries" },
      departure: { one: "departure", other: "departures" },
      arrival: { one: "arrival", other: "arrivals" },
      movement: { one: "movement", other: "movements" },
      nauticalMiles: "nautical miles",
      flightTime: "flight time entered",
      hours: "{hours} h",
      route: "{from} to {to}",
      longestRoute: "longest route, {distance} NM",
      busiestAirport: "busiest airport, {movements}",
      hubFirst: "My busiest airport",
      hubSecond: "My second airport",
      hubOnly: "My home airport",
      hubSingleFlight: "Where I took off",
    },
  },

  live: {
    heading: "Live airport info",
    departure: "Departure",
    arrival: "Arrival",
    loading: "Looking for the ATIS...",
    atisLetter: "Information",
    windCalm: "Calm",
    windVariable: "Variable",
    noAtis: "No ATIS at this airport right now.",
    unavailable: "Live data isn't available right now.",
    runwaysNotRead: "The runways couldn't be read from this ATIS. Read the text.",
    showText: "Show the ATIS text",
    hideText: "Hide the ATIS text",
    runwayTap: "Tap a runway.",

    noAtisShort: "No ATIS",
    noWeather: "No recent weather report nearby.",
    weatherUnavailable: "Weather isn't available right now.",
    toneGood: "Best headwind.",
    toneCaution: "Check the wind.",
    toneAvoid: "Tailwind.",
  },

  // Departure guides (editor, Departure tab). Every line below waits for Gabriel's approval.
  guides: {
    save: "Save procedure",
    saving: "Saving...",
    inPlan: "In your plan", // aria-label of the check mark only
    original: "Original",
    restore: "Restore",
    restoredToast: "Original procedure restored",
    stepRunway: "Runway",
    stepProcedure: "Procedure",
    change: "change",
    yours: "Yours",
    keepMine: "Keep mine",
    useCurrent: "Use current",
    needsPlan: "Available once your plan is saved.",
    lowConfidence: "Couldn't tell which runway this departure used. Pick the runway above, then save.",
    tapRunway: "Confirm your runway",
    noGuides: "No suggested procedures",
    departing: "Departing",
    arriving: "Arriving from",
    lowConfidenceArrival: "Couldn't tell which runway this arrival used. Pick the runway above, then save.",
    north: "North",
    east: "East",
    south: "South",
    west: "West",
    from: "from",
    apply: "Apply",
    remove: "Delete",
    removeConfirm: "Delete?",
    joinWarning: "Different heading: check the terrain and obstacles on the joining leg.",
    needsDraft: "This plan is locked. Duplicate it to apply a procedure.",
    savedToast: "Procedure saved",
    appliedToast: "Procedure applied",
    errTooMany: "You've reached the limit of 300 saved procedures.",
    errNotSaved: "Save the plan first, then try again.",
    errNotDraft: "This plan is locked. Duplicate it to change it.",
    errGeneric: "Something went wrong. Please try again.",
  },
} as const

/** "2 Nov" for the day a saved procedure was created (the year only when it is not this year's). */
export function guideDateText(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })
}

/** "Plan lands on 26L; the ATIS uses 08R." when the plan's runway is not one the ATIS has in use. */
export function planRunwayMismatchText(end: "departure" | "arrival", runway: string, atisRunways: string[]) {
  const verb = end === "departure" ? "departs" : "lands on"
  return `Plan ${verb} ${runway}; the ATIS uses ${atisRunways.join(", ")}.`
}

/** "122 NM · 230°" for a path's distance to the top of climb and the bearing it heads (the arrow beside it shows the same). */
export function guideLegText(distanceNm: number, bearing: number) {
  return `${distanceNm}\u00A0NM · ${String(Math.round(bearing) % 360).padStart(3, "0")}°`
}

/** ["hw 11", "xw 4"] under a runway tile (["tail 5", "xw 3"] for a tailwind), one line each so four tiles fit a narrow panel. */
export function tileWindText(headwindKt: number, crosswindKt: number): [string, string] {
  const head = headwindKt >= 0 ? `hw\u00A0${Math.round(headwindKt)}` : `tail\u00A0${Math.round(-headwindKt)}`
  return [head, `xw\u00A0${Math.round(Math.abs(crosswindKt))}`]
}

/** "28R: headwind 5 kt, crosswind 3 kt from the right." (tailwind and left likewise). */
export function runwayComponentsText(runway: string, headwindKt: number, crosswindKt: number) {
  // Non-breaking spaces keep each word with its number and unit when the line wraps.
  const along = Math.round(headwindKt)
  const across = Math.round(crosswindKt)
  const head = along >= 0 ? `headwind\u00A0${Math.abs(along)}\u00A0kt` : `tailwind\u00A0${-along}\u00A0kt`
  const cross = across === 0 ? "no crosswind" : `crosswind\u00A0${Math.abs(across)}\u00A0kt from the ${across > 0 ? "right" : "left"}`
  return `${runway}: ${head}, ${cross}.`
}

/** "240° at 5 kt", "Variable at 5 kt", "240° at 12 kt, gusting 25 kt", or "Calm", for the ATIS wind. */
export function atisWindText(wind: { from: number | null; speedKt: number; gustKt: number | null }) {
  if (wind.speedKt === 0) return copy.live.windCalm
  const from = wind.from === null ? copy.live.windVariable : `${String(wind.from).padStart(3, "0")}°`
  const gust = wind.gustKt ? `, gusting\u00A0${wind.gustKt}\u00A0kt` : ""
  // Non-breaking spaces keep a number with its unit (and "at" with the direction) on one line when the text wraps.
  return `${from}\u00A0at\u00A0${wind.speedKt}\u00A0kt${gust}`
}

/** "12 waypoints will be removed" while previewing a trim. */
export function trimPreviewText(count: number, end: "departure" | "arrival") {
  const where = end === "departure" ? "before take-off" : "after landing"
  return `${count} waypoint${count === 1 ? "" : "s"} will be removed ${where}`
}

/** "14 waypoints removed · 62 NM before LFPG" under the Export without arrival switch. */
export function withoutArrivalSummary(count: number, distanceNm: number, icao: string, estimated: boolean) {
  const removed = `${count} waypoint${count === 1 ? "" : "s"} removed`
  const before = `${Math.round(distanceNm).toLocaleString("en-US")} NM before ${icao || "the destination"}`
  return estimated ? `${removed} · ${before} · estimated` : `${removed} · ${before}`
}

/** "12 waypoints removed" in the toast after applying. */
export function trimRemovedText(count: number) {
  return `${count} waypoint${count === 1 ? "" : "s"} removed`
}

/** "Altitude profile: cruises at FL370 over 5,420 NM" for the screen reader label of the strip. */
export function altitudeLabel(cruise: string, distance: string) {
  return `Altitude profile: cruises at ${cruise} over ${distance}`
}

/** The visibility switch (editor, plan page, dashboard): the label says what the switch does, it sits on the left. */
export const visibilityCopy = {
  label: `Publish on ${LIBRARY_NAV_LABEL}`,
  labelShort: "Public",
  helperPrivate: "Only you can see this plan.",
  helperPending: "It will be published when you export.",
  helperPublic: `Everyone can see it on ${LIBRARY_NAV_LABEL}.`,
}

// The sources whose files can't be published (the rule itself lives in lib/flight-plans.ts and the database). Add a new
// tracker here and every sentence below follows.
const TRACKER_SOURCE_NAMES = ["FlightRadar24", "FlightAware", "AeroHub Radar"] as const
const listOf = (names: readonly string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`)

/**
 * Legal and compliance correctif (copy-review-legal.md has the four options of each string). Calm option, approved 2026-10-18.
 */
export const legalCopy = {
  // Where publishing is refused or switched off (switch helper text, API error). Same sentence everywhere.
  publishOnlyOwnDesigns: `Flight plans converted from ${listOf(TRACKER_SOURCE_NAMES)} files can't be published.`,
  // A plan an admin took off Explore: the owner sees this, never a reason.
  planNotAvailable: "This flight plan isn't available on Explore right now.",
  // The publish dialog, the same from every place a plan can be published. Imported plans add the checkbox.
  // Bump the version in DECLARATION_WORDING_KEY below whenever the title, body or checkbox wording changes.
  declarationTitle: "Do you have the right to share this flight plan?",
  declarationBody: "Publishing it shows it to the community.",
  // The checkbox label is this text, then the link, then the full stop.
  declarationCheckbox: "I created this flight plan, or I have the right to share it, and it does not come from a source that forbids sharing. See the",
  declarationTermsLink: "Terms",
  declarationConfirm: "Share it",
  declarationCancel: "Not now",
  declarationRequired: "Confirm you have the right to share this flight plan.",
  // Report control and form.
  reportLink: "Report",
  reportTitle: "Report this flight plan",
  reportIntro: "Tell us what's wrong. Only the admins see your report.",
  reportReasonInappropriate: "Inappropriate content",
  reportReasonCopyright: "Copyright infringement",
  reportReasonWrongData: "Wrong or broken data",
  reportReasonSpam: "Spam",
  reportReasonOther: "Something else",
  reportDetailsPlaceholder: "Details (optional)",
  reportSend: "Send report",
  reportThanksTitle: "Thanks for your report",
  reportThanksBody: "An admin will look at it.",
  reportError: "Couldn't send your report. Please try again.",
  reportOwnPlan: "This is your own flight plan.",
} as const

/** Partner imports (/import): the banner in the editor and the error pages. Not public copy about partnerships. */
export const partnerImportCopy = {
  idLabel: "ID",
  viewOnPartner: "View on AeroHub Radar",
  backToPartner: "Back to AeroHub Radar",
  errorPageTitle: "Import",
  unknownPartnerTitle: "This import link isn't available",
  unknownPartnerBody: "The source in this link is unknown or turned off.",
  invalidUrlTitle: "This import link isn't valid",
  invalidUrlBody: "The file address in the link isn't one we can open. Try again from AeroHub Radar.",
  expiredTitle: "This link has expired",
  expiredBody: "Click 'Open in Infinite Planner' again on AeroHub Radar.",
  unreachableTitle: "AeroHub Radar didn't answer",
  unreachableBody: "The file couldn't be fetched in time. Try again in a moment.",
  badFileTitle: "This file can't be imported",
  badFileBody: "It is too large or isn't a KML file. Try again from AeroHub Radar.",
  invalidKmlTitle: "This KML file isn't valid",
  invalidKmlBody: "The route in the file couldn't be read. Try again from AeroHub Radar.",
  invalidAirportsTitle: "Departure or arrival is missing",
  invalidAirportsBody: "The file needs a known departure and arrival airport to be imported. Nothing was imported.",
  tooManyTitle: "Too many requests",
  tooManyBody: "Wait a minute, then try again.",
  goHome: "Go to Infinite Planner",
} as const

/** What is stored with each declaration instead of its text: the checkbox key and the version of its wording. */
export const DECLARATION_WORDING_KEY = "declarationCheckbox@1"
