import Link from "next/link"
import { copy } from "@/lib/copy"
import { fill } from "@/lib/review/text"
import { cn } from "@/lib/utils"

export type DashboardView = "calendar" | "map" | "review"

const tabClass = (active: boolean) =>
  cn(
    "rounded-full px-3 py-1 text-sm no-underline transition-colors motion-reduce:transition-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )

// The row of views at the top of the dashboard: Activity, Map and, once the yearly review is open, the review.
// On the dashboard `onSelect` switches Activity and Map in place; without it (the review page) they are links back
// to the dashboard. The review is always a link: it has its own page.
export function DashboardTabs({
  current,
  onSelect,
  review,
}: {
  current: DashboardView
  onSelect?: (view: "calendar" | "map") => void
  /** The review's year and address, or null while the review is closed. */
  review: { year: number; href: string } | null
}) {
  const views = [
    ["calendar", "Activity", "/dashboard"],
    ["map", "Map", "/dashboard?view=map"],
  ] as const
  return (
    <nav aria-label="Dashboard views" className="mb-3 flex flex-wrap gap-1">
      {views.map(([view, label, href]) =>
        onSelect ? (
          <button key={view} type="button" aria-pressed={current === view} onClick={() => onSelect(view)} className={tabClass(current === view)}>
            {label}
          </button>
        ) : (
          <Link key={view} href={href} aria-current={current === view ? "page" : undefined} className={tabClass(current === view)}>
            {label}
          </Link>
        ),
      )}
      {review && (
        <Link href={review.href} aria-current={current === "review" ? "page" : undefined} className={tabClass(current === "review")}>
          {fill(copy.review.dashboardLink, { year: review.year })}
        </Link>
      )}
    </nav>
  )
}
