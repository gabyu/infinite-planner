# Help manual Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single `/help` page with an illustrated manual: a contents page, one page per chapter and one guide per device family.

**Architecture:** `lib/help.ts` is the only list of chapters; the contents page, previous / next links and FAQ filtering read it, with one boolean for the Explore launch switch. Each chapter is a plain server page whose text is in its own `page.tsx`, built from three shared components.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind. No new dependency.

**Spec:** [docs/superpowers/specs/2026-12-30-help-manual-design.md](../specs/2026-12-30-help-manual-design.md)

## Global Constraints

- English. Document only what an ordinary member sees (no admin or contributor feature).
- Explore follows `getLibraryLaunched()`: off means `/help/explore` returns 404, is absent from contents, sitemap and links, and no other page tells the reader to use Explore.
- AeroHub is never mentioned.
- Every statement is checked against the running app or the code. Text from the old page is not reused without that check. What cannot be checked (Infinite Flight app, third-party sites) is listed in `copy-review-help.md` for Gab.
- No screenshots of FlightRadar24 or FlightAware.
- Screenshots: WebP in `public/images/help/<chapter>/`, light theme, demo account only. Claude never types credentials.
- Fonts and images are self-hosted, no CDN. Before writing UI, consult `modern-web-guidance`.
- Nothing is pushed or merged without Gab's go-ahead.
- `next.config.mjs` ignores type errors: run `pnpm exec tsc --noEmit` and add none to those already there.

## Review Focus

1. Phone visitor: the header's Help link is hidden on small screens, so the device guides must be reachable from the footer (Task 2).
2. Explore not launched: no FAQ answer, chapter link or search-engine data sends a member to a page they cannot open (Tasks 1, 3, 5).
3. Old links (`/faq`, `/how-it-works`, `/help#faq`) still land on the right content (Task 3).
4. A screenshot wider than a 375 px screen must shrink, with no sideways scrolling (Task 2).
5. A reader arriving on a device guide from search, without reading the manual, can finish the task from that page alone (Task 6).

---

### Task 1: Chapter registry

**Files:** Create `lib/help.ts`, `scripts/test-help.ts`. Modify `package.json` (script `test:help`, same esbuild form as `test:route-phases`).

**Produces:**
- `type HelpSlug = "getting-started" | "account" | "import" | "sketch" | "editor" | "explore" | "dashboard" | "faq" | "devices/desktop" | "devices/ios" | "devices/android"`
- `interface HelpChapter { slug: HelpSlug; title: string; blurb: string; group: "manual" | "devices"; libraryOnly?: boolean }`
- `helpPath(slug: HelpSlug): string`
- `helpChapters(launched: boolean): HelpChapter[]` (spec order)
- `helpNeighbours(slug: HelpSlug, launched: boolean): { previous?: HelpChapter; next?: HelpChapter }` (within the same group)
- `faqIds(launched: boolean): FaqId[]` (`explore`, `download-import`, `report` only when launched)

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2:** `pnpm test:help`, expect FAIL (module not found).
- [ ] **Step 3:** Implement `lib/help.ts`.
- [ ] **Step 4:** `pnpm test:help`, expect PASS.
- [ ] **Step 5:** Commit `feat: help chapter registry`.

### Task 2: Shared layout and contents page

**Files:** Create `components/help/help-shell.tsx`, `components/help/steps.tsx`, `components/help/shot.tsx`. Rewrite `app/help/page.tsx`. Modify `components/help` consumers, `components/site-header-client.tsx` (Help `NavLink` gets `matchPrefix alwaysLink`), `components/site-footer.tsx` (add a Help link in both footer variants).

**Consumes:** Task 1.

**Produces:**
- `HelpShell({ slug, intro, children }: { slug: HelpSlug; intro: string; children: React.ReactNode })`: async server component with header, footer, chapter title from the registry, link back to `/help`, previous / next.
- `Steps({ children })` and `Step({ title, children }: { title: string; children: React.ReactNode })`: an `<ol>`, numbered by CSS or the list itself.
- `Shot({ src, alt, width, height }: { src: string; alt: string; width: number; height: number })`: `<img loading="lazy">` with `max-width: 100%; height: auto`.

- [ ] **Step 1:** Build the three components in the existing public-page style (`font-display` headings, `container mx-auto px-4`, left edge on the logo).
- [ ] **Step 2:** Rewrite `/help` as the contents page: two groups, "Manual" and "On your device", from `helpChapters(await getLibraryLaunched())`. Keep an element with `id="faq"` linking to `/help/faq`.
- [ ] **Step 3:** Add the footer and header changes.
- [ ] **Step 4:** `pnpm dev`, check `/help` at 1280 px and 375 px: no sideways scroll, footer shows Help on `/help` and on `/convert`.
- [ ] **Step 5:** Commit `feat: help contents page and layout`.

### Task 3: SEO, redirects, sitemap

**Files:** Modify `lib/seo.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `next.config.mjs`, `scripts/test-help.ts`.

**Consumes:** Task 1.

**Produces:** one `PAGES` entry per chapter, keyed `help/<slug>` (so `pageMetadata("help/import")` works), with `path === helpPath(slug)`. `help/faq` has schema `FAQPage`; `help` becomes `WebPage`; `help/explore` has `indexable: false`.

- [ ] **Step 1: Failing test**

```ts
for (const chapter of helpChapters(true)) assert.equal(PAGES[`help/${chapter.slug}`].path, helpPath(chapter.slug))
assert.equal(PAGES["help/faq"].schema, "FAQPage")
assert.equal(PAGES.help.schema, "WebPage")
assert.equal(PAGES["help/explore"].indexable, false)
```

- [ ] **Step 2:** `pnpm test:help`, expect FAIL.
- [ ] **Step 3:** Add the entries (titles and descriptions within `TITLE_MAX` and `DESCRIPTION_MAX`). `pageJsonLd("help/faq")` lists only `faqIds(launched)`: give it an optional second argument `launched = false`.
- [ ] **Step 4:** `sitemap()` becomes async and adds `/help/explore` when `getLibraryLaunched()` is true; `llms.txt` stays without it.
- [ ] **Step 5:** Redirects: `/faq` to `/help/faq`, `/how-it-works` to `/help`.
- [ ] **Step 6:** `pnpm test:help && pnpm check:seo`, expect PASS. `curl -sI localhost:3000/faq` shows `location: /help/faq`.
- [ ] **Step 7:** Commit `feat: help pages metadata and redirects`.

### Task 4: Manual chapters, part 1

**Files:** Create `app/help/{getting-started,account,import,editor}/page.tsx`.

**Consumes:** `HelpShell`, `Steps`, `Step`, `pageMetadata`.

Each page exports `metadata = pageMetadata("help/<slug>")` and a default page inside `HelpShell`. Read the named source before writing.

- [ ] **Step 1: getting-started** (`app/page.tsx`, `components/flow-chooser.tsx`): what the site does, import or draw, simulator-only notice.
- [ ] **Step 2: account** (`components/auth/`, `README.md` Accounts): table signed out / signed in; Discord, Infinite Flight, connecting both, public name; what is stored.
- [ ] **Step 3: import** (`app/(planner)/convert`, `components/convert/start-layouts.tsx`): download the KML (text only), keep the file name, pick both airports, import, what happens to long tracks. Verify the simplification rules in the code; do not reuse "20 / 60 / 20" unverified.
- [ ] **Step 4: editor** (`components/flight-plan-editor.tsx`, `components/editor/`): select and delete waypoints, names and naming pattern, TXT import, runways, export without arrival, flight time, aircraft, "Made with Infinite Planner", export, 250 limit.
- [ ] **Step 5:** `pnpm lint && pnpm exec tsc --noEmit`; open each page.
- [ ] **Step 6:** Commit `feat: help chapters for starting, account, import and editor`.

### Task 5: Manual chapters, part 2

**Files:** Create `app/help/{sketch,explore,dashboard,faq}/page.tsx`. Modify `components/faq-selector.tsx` (`FAQSelector({ ids }: { ids: FaqId[] })`), `lib/faq.ts`.

- [ ] **Step 1: sketch** (`components/drawing-board.tsx`): airports, Line, Pen, Selection, undo / redo, desktop only.
- [ ] **Step 2: explore** (`app/(planner)/explore/`, `components/plans/`): `notFound()` unless `await getLibraryLaunched()`. Search, download, import a copy, like and favorites, publish (which plans cannot be published), report.
- [ ] **Step 3: dashboard** (`components/dashboard/`, `components/review/`): My flights, drafts and autosave, exported plans are final, duplicate, edit details, yearly review.
- [ ] **Step 4: faq**: render `<FAQSelector ids={faqIds(launched)} />`, check each answer against the app, add the troubleshooting items that hold. Keep `FAQ_TEXT` and the rich answers in step.
- [ ] **Step 5:** When not launched, `/help/explore` answers 404 and `/help/faq` has no Explore question. `pnpm test:help` PASS.
- [ ] **Step 6:** Commit `feat: help chapters for sketch, explore, dashboard and FAQ`.

### Task 6: Device guides

**Files:** Create `app/help/devices/{desktop,ios,android}/page.tsx`. Modify `components/video-selector.tsx` to `DeviceVideo({ id }: { id: "desktop-flightaware" | "ipad-flightradar" | "android-flightradar" })`.

- [ ] **Step 1:** Same five headings on each: Get the KML, Create your plan, Export the FPL, Open it in Infinite Flight, If something goes wrong.
- [ ] **Step 2: desktop**: includes moving the `.fpl` to a phone or tablet; Sketch is available.
- [ ] **Step 3: ios and android**: where the download lands, keeping the `.fpl` extension, opening in Infinite Flight; drawing needs a computer. Infinite Flight app steps go to `copy-review-help.md` for Gab's confirmation.
- [ ] **Step 4:** Each guide ends with its existing video.
- [ ] **Step 5:** `pnpm lint && pnpm exec tsc --noEmit`; check the three pages at 375 px.
- [ ] **Step 6:** Commit `feat: device guides`.

### Task 7: Screenshots

**Files:** Create `public/images/help/<chapter>/*.webp`; add `Shot` calls to the pages; add an image check to `scripts/test-help.ts`.

**Needs from Gab:** sign-in with a demo account on staging; captures of the Infinite Flight app on iOS and Android.

- [ ] **Step 1: Test:** every `src="/images/help/..."` found under `app/help` exists under `public/`. Run, expect PASS with zero images.
- [ ] **Step 2:** Capture: computer 1280 px; iOS in the Simulator's Safari; Android in browser emulation (412 x 915). No personal data visible.
- [ ] **Step 3:** Convert with `cwebp -q 80`, add `Shot` with real width, height and descriptive alt text.
- [ ] **Step 4:** `pnpm test:help` PASS; view every page.
- [ ] **Step 5:** Commit `docs: help screenshots`.

### Task 8: Copy review and clean-up

**Files:** Create `copy-review-help.md`. Delete `components/help/how-it-works-content.tsx` (check imports first). Modify `CHANGELOG.md`, `README.md`, `CLAUDE.md` (Status).

- [ ] **Step 1:** `copy-review-help.md`: all page text, one section per page, plus the list of unverified statements.
- [ ] **Step 2:** Clean up and update the docs.
- [ ] **Step 3:** `pnpm test:help && pnpm check:seo && pnpm lint && pnpm build`, expect success.
- [ ] **Step 4:** Commit `docs: help copy for review`. Stop for Gab's approval before any merge.
