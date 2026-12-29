import { redirect } from "next/navigation"
import { PageShell } from "@/components/ds/page-shell"
import { ProviderButtons } from "@/components/auth/provider-buttons"
import { copy } from "@/lib/copy"
import { safeNextPath } from "@/lib/safe-redirect"
import { privatePageMetadata } from "@/lib/seo"
import { getServerSupabase } from "@/lib/supabase/server"

export const metadata = privatePageMetadata(copy.auth.signIn)

export default async function SignInPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNextPath(searchParams.next, "/dashboard")

  // Already signed in (the header's button used on this page, a bookmark, Back): carry on to the destination.
  const supabase = getServerSupabase()
  const user = supabase ? (await supabase.auth.getUser()).data.user : null
  if (user) redirect(next)

  return (
    <PageShell noBack title={copy.auth.signInTitle}>
      <div className="max-w-sm">
        <ProviderButtons next={next} />
      </div>
    </PageShell>
  )
}
