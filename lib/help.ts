// The help manual's only list of chapters: the contents page, previous / next links, page metadata and the FAQ
// filter read it. `launched` is the Explore launch switch: while it is off, nothing may lead a member to Explore.
import { FAQ_TEXT, type FaqId } from "@/lib/faq"

export type HelpSlug =
  | "getting-started"
  | "account"
  | "import"
  | "sketch"
  | "editor"
  | "explore"
  | "dashboard"
  | "faq"
  | "devices/desktop"
  | "devices/ios"
  | "devices/android"

export interface HelpChapter {
  slug: HelpSlug
  title: string
  blurb: string
  group: "manual" | "devices"
  libraryOnly?: boolean
}

const CHAPTERS: HelpChapter[] = [
  { slug: "getting-started", title: "Getting started", blurb: "What Infinite Planner does and the two ways to build a plan.", group: "manual" },
  { slug: "account", title: "Your account", blurb: "What signing in adds, with Discord or Infinite Flight.", group: "manual" },
  { slug: "import", title: "Import a real flight", blurb: "Turn a FlightRadar24 or FlightAware file into a flight plan.", group: "manual" },
  { slug: "sketch", title: "Draw a route", blurb: "Route Sketch: lines, curves and editing, on a computer.", group: "manual" },
  { slug: "editor", title: "Adjust and export", blurb: "Waypoints, names, runways and the FPL file.", group: "manual" },
  { slug: "explore", title: "Explore", blurb: "Find, copy and publish community flight plans.", group: "manual", libraryOnly: true },
  { slug: "dashboard", title: "Your dashboard", blurb: "Drafts, exported flights and your year in review.", group: "manual" },
  { slug: "faq", title: "FAQ and troubleshooting", blurb: "Quick answers when something does not work.", group: "manual" },
  { slug: "devices/desktop", title: "On a computer", blurb: "Windows, macOS and Linux, from the KML to Infinite Flight.", group: "devices" },
  { slug: "devices/ios", title: "On iPhone and iPad", blurb: "The whole journey on iOS.", group: "devices" },
  { slug: "devices/android", title: "On Android", blurb: "The whole journey on Android phones and tablets.", group: "devices" },
]

const LIBRARY_FAQ: readonly FaqId[] = ["explore", "download-import", "report"]

export function helpPath(slug: HelpSlug): string {
  return `/help/${slug}`
}

export function helpChapters(launched: boolean): HelpChapter[] {
  return CHAPTERS.filter((chapter) => launched || !chapter.libraryOnly)
}

export function helpNeighbours(slug: HelpSlug, launched: boolean): { previous?: HelpChapter; next?: HelpChapter } {
  const all = helpChapters(launched)
  const group = all.find((chapter) => chapter.slug === slug)?.group
  const siblings = all.filter((chapter) => chapter.group === group)
  const index = siblings.findIndex((chapter) => chapter.slug === slug)
  return { previous: siblings[index - 1], next: siblings[index + 1] }
}

export function faqIds(launched: boolean): FaqId[] {
  return (Object.keys(FAQ_TEXT) as FaqId[]).filter((id) => launched || !LIBRARY_FAQ.includes(id))
}
