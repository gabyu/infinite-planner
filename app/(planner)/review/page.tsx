import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs"
import { PageShell } from "@/components/ds/page-shell"
import { ReviewExperience } from "@/components/review/review-experience"
import { SignInPrompt } from "@/components/dashboard/sign-in-prompt"
import { copy } from "@/lib/copy"
import { REVIEW_YEAR, reviewEnabled } from "@/lib/review/config"
import { fill } from "@/lib/review/text"
import { privatePageMetadata } from "@/lib/seo"
import { getServerSupabase } from "@/lib/supabase/server"

export const metadata: Metadata = privatePageMetadata(fill(copy.review.title, { year: REVIEW_YEAR }))

// Per-user and cookie-dependent: never cached.
export const dynamic = "force-dynamic"

// The Discord display name (global name), else the account name. Same order as the dashboard.
function displayNameOf(meta: Record<string, any> | undefined) {
  return (
    meta?.custom_claims?.global_name ??
    meta?.full_name ??
    meta?.user_name ??
    (typeof meta?.name === "string" ? meta.name.replace(/#0$/, "") : null) ??
    null
  )
}

export default async function ReviewPage() {
  if (!reviewEnabled()) notFound()

  const title = fill(copy.review.title, { year: REVIEW_YEAR })
  // A thank-you first, then what the page offers.
  const description = `${copy.review.thanks} ${copy.review.intro}`
  const supabase = getServerSupabase()
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } }

  if (!user)
    return (
      <PageShell noBack title={title} description={description}>
        <SignInPrompt message={copy.review.signIn} />
      </PageShell>
    )

  return (
    <PageShell noBack title={title} description={description}>
      <DashboardTabs current="review" review={{ year: REVIEW_YEAR, href: "/review" }} />
      <ReviewExperience pilot={displayNameOf(user.user_metadata)} />
    </PageShell>
  )
}
