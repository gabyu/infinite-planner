// pnpm test:help: the help manual's chapter list and what follows the Explore launch switch.
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { faqIds, helpChapters, helpNeighbours, helpPath } from "../lib/help"
import { FAQ_TEXT } from "../lib/faq"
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

// What the manual says about the app, pinned after the final review found it wrong.
const text = (file: string) => readFileSync(file, "utf8")
const page = (slug: string) => text(join("app/help", slug, "page.tsx"))
// Before the library opens a member has no filter tabs.
assert.match(page("dashboard"), /launched \? [\s\S]{0,40}Filter with All/)
// Sketch has no map editing, taxi, prefix or TXT tools; Done editing renames; dragging clears the altitude.
for (const words of ["Done editing", "After an import", "altitude is cleared", "Apply prefix", "<strong>Apply</strong>", "departure airport"]) {
  assert.ok(page("editor").includes(words), `editor chapter: ${words}`)
}
for (const words of [PAGES["help/editor"].description, helpChapters(true).find((c) => c.slug === "editor")!.summary]) {
  assert.ok(!/runway|keep the arrival/i.test(words), `editor summary: ${words}`)
}
// Each device guide says by itself how to get the KML.
for (const device of ["desktop", "ios", "android"]) assert.ok(page(`devices/${device}`).includes("<GetKml"), device)
assert.ok(page("import").includes("<GetKml"))
assert.ok(!page("account").includes('["Drafts saved while you work"'))
assert.ok(!page("dashboard").includes("exported this year"))
assert.ok(!text("lib/faq.ts").includes("Report this flight plan"))
assert.ok(!text("components/faq-list.tsx").includes("Report this flight plan"))
assert.ok(page("explore").includes("<strong>Public</strong>"))

// Every chapter carries the chapter menu, which marks the current one and follows the launch switch.
assert.ok(text("components/help/help-shell.tsx").includes("<ChapterMenu current={slug} launched={launched}"))
assert.ok(text("components/help/chapter-menu.tsx").includes("helpChapters(launched)"))
assert.ok(text("components/help/chapter-menu.tsx").includes('aria-current={chapter.slug === current ? "page" : undefined}'))
// The step numbers stay inside the text's left edge.
assert.ok(text("components/help/steps.tsx").includes("list-decimal space-y-4 pl-7"))

// The menu's highlight starts left of the text: the offset sits on the scrolling box itself, or it gets clipped.
assert.ok(text("components/help/chapter-menu.tsx").includes('<nav aria-label="Help chapters" className="text-sm lg:sticky lg:-ml-3 '))

// Help is reached from the footer, just before Terms, not from the header.
assert.ok(!text("components/site-header-client.tsx").includes('href="/help"'))
assert.ok(text("components/site-footer.tsx").includes("<LegalLinks showHelp showCookiePreferences />"))
assert.ok(/showHelp &&[\s\S]*href="\/help"[\s\S]*href="\/terms"/.test(text("components/legal-links.tsx")))

// The FAQ is one column of native disclosures, rendered on the server: every answer is in the page for search
// engines and find-in-page, and each has its own address (/help/faq#atc-compatible).
const faqList = text("components/faq-list.tsx")
assert.ok(!faqList.includes("use client"))
assert.ok(faqList.includes("<details") && faqList.includes("id={faq.id}"))
for (const id of Object.keys(FAQ_TEXT)) assert.ok(faqList.includes(`"${id}"`), `FAQ group for ${id}`)

// Infinite Flight's automatic ATC does not follow custom plans: said wherever a pilot meets ATC.
for (const file of [
  "components/faq-list.tsx",
  "lib/faq.ts",
  "app/help/editor/page.tsx",
  "components/help/open-in-infinite-flight.tsx",
]) {
  assert.match(text(file).replace(/\s+/g, " "), /automatic ATC does not support custom flight plans/, file)
}

console.log("help: all checks passed")
