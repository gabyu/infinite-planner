// pnpm test:help: the help manual's chapter list and what follows the Explore launch switch.
import assert from "node:assert/strict"
import { faqIds, helpChapters, helpNeighbours, helpPath } from "../lib/help"

assert.equal(helpPath("devices/ios"), "/help/devices/ios")
assert.equal(helpChapters(true).length, 11)
assert.equal(helpChapters(false).length, 10)
assert.ok(!helpChapters(false).some((c) => c.slug === "explore"))
assert.equal(helpNeighbours("editor", false).next?.slug, "dashboard")
assert.equal(helpNeighbours("editor", true).next?.slug, "explore")
assert.equal(helpNeighbours("faq", true).next, undefined)
assert.equal(helpNeighbours("devices/desktop", true).previous, undefined)
for (const id of ["explore", "download-import", "report"] as const) {
  assert.ok(!faqIds(false).includes(id))
  assert.ok(faqIds(true).includes(id))
}

console.log("help: all checks passed")
