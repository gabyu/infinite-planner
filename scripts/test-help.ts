// pnpm test:help: the help manual's chapter list and what follows the Explore launch switch.
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { faqIds, helpChapters, helpNeighbours, helpPath } from "../lib/help"
import { PAGES, pageJsonLd } from "../lib/seo"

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

for (const chapter of helpChapters(true)) assert.equal(PAGES[`help/${chapter.slug}`].path, helpPath(chapter.slug))
assert.equal(PAGES["help/faq"].schema, "FAQPage")
assert.equal(PAGES.help.schema, "WebPage")
assert.equal(PAGES["help/explore"].indexable, false)
// Search engines must not be handed an Explore answer before the library opens.
assert.ok(!JSON.stringify(pageJsonLd("help/faq")).includes("What is Explore"))
assert.ok(JSON.stringify(pageJsonLd("help/faq", true)).includes("What is Explore"))

// Every screenshot a chapter shows is really in public/.
const pages = readdirSync("app/help", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"))
for (const page of pages) {
  for (const [, src] of readFileSync(join("app/help", page), "utf8").matchAll(/src="(\/images\/help\/[^"]+)"/g)) {
    assert.ok(existsSync(join("public", src)), `${page}: missing ${src}`)
  }
}

console.log("help: all checks passed")
