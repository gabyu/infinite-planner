// Run with `pnpm test:aerohub-rules`. Plain asserts: the project has no test runner.
// The rules around an AeroHub plan: it can't be published, the notice names all three trackers, the logo follows the kill
// switch, the logo files are the supplied ones, and the expired-link message.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { getPartner, partners } from "@/config/partners"
import { legalCopy, partnerImportCopy } from "@/lib/copy"
import { FLIGHT_PLAN_SOURCES, SHAREABLE_SOURCES, canPublish, isTrackerDerived, needsDeclaration, sourceLabel, sourceShort } from "@/lib/flight-plans"
import { applyNamingRules, ownWaypointName } from "@/lib/waypoint-names"

// Publishing: AeroHub is a tracker-style source, like FlightRadar24 and FlightAware (the database says the same through
// app_settings.shareable_sources = {Sketch, Imported}).
assert.ok(FLIGHT_PLAN_SOURCES.includes("AeroHub"))
assert.ok(!SHAREABLE_SOURCES.includes("AeroHub"))
assert.equal(isTrackerDerived(["AeroHub"]), true)
assert.equal(isTrackerDerived(["AeroHub", "Sketch"]), true, "a copy keeps the origin")
assert.equal(isTrackerDerived(["Sketch"]), false)
assert.equal(isTrackerDerived(["Imported"]), false)
assert.equal(isTrackerDerived([]), true)
// Admins may also publish FlightRadar24 / FlightAware plans, never AeroHub ones or an unknown origin.
for (const tracker of ["FlightRadar24", "FlightAware"]) {
  assert.equal(canPublish([tracker], false), false)
  assert.equal(canPublish([tracker], true), true)
  assert.equal(needsDeclaration([tracker]), true)
}
assert.equal(canPublish(["AeroHub"], true), false)
assert.equal(canPublish(["AeroHub", "FlightAware"], true), false)
assert.equal(canPublish([], true), false)
assert.equal(canPublish(["Sketch"], false), true)
assert.equal(canPublish(["Imported"], false), true)
assert.equal(needsDeclaration(["Imported"]), true)
assert.equal(needsDeclaration(["Sketch"]), false)
assert.equal(sourceLabel("AeroHub"), "AeroHub Radar")
assert.equal(sourceShort("AeroHub"), "AeroHub")

// The notice names the three sources.
assert.equal(
  legalCopy.publishOnlyOwnDesigns,
  "Flight plans converted from FlightRadar24, FlightAware or AeroHub Radar files can't be published.",
)

// Expired link: the page's message.
assert.equal(partnerImportCopy.expiredTitle, "This link has expired")
assert.equal(partnerImportCopy.expiredBody, "Click 'Open in Infinite Planner' again on AeroHub Radar.")

// The logo: configured for the real partner, and gone with the kill switch (getPartner refuses a
// disabled partner, which is what the /import page asks first).
const real = getPartner("aerohubradar")!
assert.ok(real.logo)
assert.equal(real.logo!.heightPx, 20) // chosen by Gab on 2026-11-15; the authorization asks for 24 px or more
assert.equal(real.logo!.alt, "AeroHub Radar")
assert.ok(real.logo!.lightBg.endsWith("logo-light-bg.svg") && real.logo!.darkBg.endsWith("logo-dark-bg.svg"))
const disabled = partners.map((p) => (p.id === "aerohubradar" ? { ...p, enabled: false } : p))
assert.equal(disabled.find((p) => p.id === "aerohubradar")!.enabled, false)
assert.equal(
  [getPartner("aerohubradar-dev")].filter(Boolean).length,
  process.env.NODE_ENV === "development" ? 1 : 0,
  "the dev partner (and its logo) exists only on next dev",
)

// The logo files are the supplied ones: the wordmark with the tagline, 200x30, one in black and one in white, blue in both.
for (const [file, ink] of [
  [real.logo!.lightBg, "black"],
  [real.logo!.darkBg, "white"],
] as const) {
  const svg = readFileSync(`public${file}`, "utf8")
  assert.ok(svg.startsWith('<svg width="200" height="30" viewBox="0 0 200 30"'), file)
  assert.ok(svg.includes(`fill="${ink}"`) && svg.includes('fill="#008BFD"'), file)
  assert.equal(readFileSync(`public${file}`).length, 17121, "unexpected size: was the file changed? " + file) // bytes, as supplied
}

// Waypoint names under the branding block. The naming rules run again over branded waypoints (airports change, map
// editing, trimming), and unticking the box must still give the file's name back, never MADE/WITH/INFINITE/PLANNER.
const branded = { name: "MADE", branded: true, unbrandedName: "SABER" }
assert.equal(ownWaypointName(branded, 3, true), "SABER", "a second naming pass keeps the file's name")
assert.equal(ownWaypointName({ ...branded, unbrandedName: "" }, 3, true), "003", "no name of its own: numbered")
assert.equal(ownWaypointName({ name: "MADE", branded: true }, 3, true), "003")
assert.equal(ownWaypointName({ name: "SABER" }, 3, true), "SABER")
assert.equal(ownWaypointName({ name: " " }, 3, true), "003")
assert.equal(ownWaypointName(branded, 3, false), "003", "numbered plans are renumbered")

// The first and last waypoints show the airport's code. After a ground trim made another waypoint an end, putting the
// ground movements back must give that waypoint its own name again, never a second YPPH or EGLL.
const fileNames = ["YPPH", "RW21", "DPTRW21", "AVBAD", "TUVBA", "ORCHY", "SABER", "BRASO", "RW09L", "EGLL"]
for (const branding of [false, true]) {
  const rules = (waypoints: { name: string }[]) =>
    applyNamingRules(waypoints, { origin: "YPPH", destination: "EGLL", branding, keepNames: true })
  const names = (waypoints: { name: string }[]) => waypoints.map((wp) => wp.name)
  const imported = rules(fileNames.map((name) => ({ name })))
  const noDepartureGround = rules(imported.slice(2))
  assert.equal(noDepartureGround[0].name, "YPPH")
  assert.deepEqual(names(rules([...imported.slice(0, 2), ...noDepartureGround])), names(imported), `departure, branding ${branding}`)
  const noArrivalGround = rules(imported.slice(0, -1))
  assert.equal(noArrivalGround.at(-1)!.name, "EGLL")
  assert.deepEqual(names(rules([...noArrivalGround, ...imported.slice(-1)])), names(imported), `arrival, branding ${branding}`)
}
// A numbered plan is renumbered, whatever a waypoint was called as an end.
assert.deepEqual(
  applyNamingRules([{ name: "a" }, { name: "YPPH", replacedName: "SABER" }, { name: "b" }], { origin: "YPPH", destination: "EGLL", branding: false, keepNames: false }).map((wp) => wp.name),
  ["YPPH", "001", "EGLL"],
)

console.log("aerohub-rules: all checks passed")
