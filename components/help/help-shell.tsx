import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { helpChapters, helpNeighbours, helpPath, type HelpSlug } from "@/lib/help"
import { getLibraryLaunched } from "@/lib/library"

// Typography of a chapter, kept in one place (the project has no typography plugin).
const prose = [
  "max-w-3xl space-y-4 text-base leading-7 text-gray-700 dark:text-gray-300",
  "[&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-foreground [&_h2]:pt-6",
  "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:pt-2",
  "[&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_strong]:font-semibold [&_strong]:text-foreground",
  "[&_p_a]:link [&_li_a]:link [&_a]:text-primary",
  "[&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_th]:border-b [&_th]:py-2 [&_th]:pr-3 [&_td]:border-b [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top",
].join(" ")

const pagerClass = "rounded-xl border px-4 py-3 no-underline hover:bg-muted"

// The frame of every chapter: header, title, the text, previous / next within the same group, footer.
// `wide` leaves the chapter's content unstyled and full width, for a component with its own layout (the FAQ).
export async function HelpShell({ slug, intro, wide = false, children }: { slug: HelpSlug; intro: string; wide?: boolean; children: React.ReactNode }) {
  const launched = await getLibraryLaunched().catch(() => false)
  const chapter = helpChapters(true).find((item) => item.slug === slug)!
  const { previous, next } = helpNeighbours(slug, launched)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container mx-auto flex-grow px-4 py-10">
        <Link href="/help" className="inline-flex items-center gap-1 text-sm text-muted-foreground no-underline hover:text-foreground">
          <ChevronLeft size={16} aria-hidden />
          Help
        </Link>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em]">{chapter.title}</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{intro}</p>
        <div className={wide ? "mt-8" : `mt-6 ${prose}`}>{children}</div>
        {(previous || next) && (
          <nav aria-label="Chapters" className="mt-12 flex max-w-3xl flex-wrap justify-between gap-3 text-sm">
            {previous && (
              <Link href={helpPath(previous.slug)} className={pagerClass}>
                <span className="block text-muted-foreground">Previous</span>
                {previous.title}
              </Link>
            )}
            {next && (
              <Link href={helpPath(next.slug)} className={`${pagerClass} ml-auto text-right`}>
                <span className="block text-muted-foreground">Next</span>
                {next.title}
              </Link>
            )}
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
