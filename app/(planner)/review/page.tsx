import type { Metadata } from "next"
import { greetingName } from "@/lib/auth/names"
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

  const { data: profile } = await supabase!.from("profiles").select("discord_username").eq("id", user.id).maybeSingle()

  return (
    <PageShell noBack title={title} description={description}>
      <DashboardTabs current="review" review={{ year: REVIEW_YEAR, href: "/review" }} />
      <ReviewExperience pilot={greetingName(user.identities, profile?.discord_username ?? null)} />
    </PageShell>
  )
}
