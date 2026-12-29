import { PageShell } from "@/components/ds/page-shell"
import { ProviderButtons } from "@/components/auth/provider-buttons"
import { copy } from "@/lib/copy"
import { safeNextPath } from "@/lib/safe-redirect"
import { privatePageMetadata } from "@/lib/seo"

export const metadata = privatePageMetadata(copy.auth.signIn)

export default function SignInPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <PageShell noBack title={copy.auth.signInTitle}>
      <div className="max-w-sm">
        <ProviderButtons next={safeNextPath(searchParams.next, "/dashboard")} />
      </div>
    </PageShell>
  )
}
