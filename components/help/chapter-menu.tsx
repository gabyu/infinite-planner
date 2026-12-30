import Link from "next/link"
import { List } from "lucide-react"
import { helpChapters, helpPath, type HelpSlug } from "@/lib/help"

const GROUPS = [
  { id: "manual", title: "Manual" },
  { id: "devices", title: "On your device" },
] as const

const linkClass =
  "block rounded-md px-3 py-1.5 text-muted-foreground no-underline hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"

// React 19 knows these attributes, the installed type definitions do not yet.
const trigger: object = { popoverTarget: "help-chapters" }
const popover: object = { popover: "auto" }

// One list for every screen: a column beside the chapter on a computer, a native popover behind a button on a phone.
export function ChapterMenu({ current, launched }: { current: HelpSlug; launched: boolean }) {
  const chapters = helpChapters(launched)

  return (
    <nav aria-label="Help chapters" className="text-sm lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
      <button
        type="button"
        {...trigger}
        className="mb-4 inline-flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-muted lg:hidden"
      >
        <List size={16} aria-hidden />
        All chapters
      </button>
      <div
        id="help-chapters"
        {...popover}
        className="fixed inset-x-4 bottom-auto top-20 m-0 max-h-[calc(100dvh-6rem)] w-auto overflow-y-auto rounded-xl border bg-popover p-3 text-popover-foreground shadow-md lg:static lg:-ml-3 lg:block lg:max-h-none lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
      >
        <Link href="/help" className={`${linkClass} mb-2`}>
          All help
        </Link>
        {GROUPS.map((group) => (
          <div key={group.id} className="mt-4">
            <p className="px-3 pb-1 font-semibold">{group.title}</p>
            <ul>
              {chapters
                .filter((chapter) => chapter.group === group.id)
                .map((chapter) => (
                  <li key={chapter.slug}>
                    <Link
                      href={helpPath(chapter.slug)}
                      aria-current={chapter.slug === current ? "page" : undefined}
                      className={linkClass}
                    >
                      {chapter.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}
