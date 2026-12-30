import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { JsonLd } from "@/components/seo/json-ld"
import { helpChapters, helpPath } from "@/lib/help"
import { getLibraryLaunched } from "@/lib/library"
import { pageJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help")

const GROUPS = [
  { id: "manual", title: "Manual", text: "What each part of the site does." },
  { id: "devices", title: "On your device", text: "The whole journey, from a real flight to Infinite Flight." },
] as const

export default async function HelpPage() {
  const launched = await getLibraryLaunched().catch(() => false)
  const chapters = helpChapters(launched)

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={pageJsonLd("help")} />
      <SiteHeader />

      <main className="container mx-auto flex-grow px-4 py-10">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] md:text-5xl">Help</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          How Infinite Planner works, chapter by chapter, and what to do on your device.
        </p>

        {GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`${group.id}-title`} className="mt-10">
            <h2 id={`${group.id}-title`} className="font-display text-2xl font-semibold tracking-[-0.02em]">
              {group.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{group.text}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {chapters
                .filter((chapter) => chapter.group === group.id)
                .map((chapter) => (
                  // The FAQ card carries the old /help#faq anchor.
                  <li key={chapter.slug} id={chapter.slug === "faq" ? "faq" : undefined} className="scroll-mt-20">
                    <Link href={helpPath(chapter.slug)} className="block h-full rounded-2xl border p-5 no-underline hover:bg-muted">
                      <span className="block font-medium">{chapter.title}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{chapter.blurb}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>

      <SiteFooter />
    </div>
  )
}
