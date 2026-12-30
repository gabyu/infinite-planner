import type { Metadata } from "next"
import Link from "next/link"
import FAQSelector from "@/components/faq-selector"
import { HelpShell } from "@/components/help/help-shell"
import { JsonLd } from "@/components/seo/json-ld"
import { faqIds } from "@/lib/help"
import { getLibraryLaunched } from "@/lib/library"
import { pageJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/faq")

export default async function FaqPage() {
  const launched = await getLibraryLaunched().catch(() => false)

  return (
    <HelpShell slug="faq" intro="Quick answers, then what to check when something does not work." wide>
      <JsonLd data={pageJsonLd("help/faq", launched)} />
      <FAQSelector ids={faqIds(launched)} />

      <section className="mt-12 max-w-3xl space-y-3" aria-labelledby="troubleshooting">
        <h2 id="troubleshooting" className="font-display text-2xl font-semibold tracking-[-0.02em]">
          Troubleshooting
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-gray-700 dark:text-gray-300">
          <li>
            <strong>Import KML file is greyed out:</strong> choose both airports first.
          </li>
          <li>
            <strong>No drawing tools on your phone or tablet:</strong> Route Sketch works on computers only.
          </li>
          <li>
            <strong>An exported plan is not in your dashboard:</strong> sign in before you start. Plans made signed out
            are not saved.
          </li>
          <li>
            <strong>An exported plan cannot be edited:</strong>{" "}
            <Link href="/help/dashboard" className="link text-primary">
              duplicate it
            </Link>
            .
          </li>
          <li>
            <strong>Sign-in did not complete:</strong> try again, and check that your browser accepts cookies.
          </li>
        </ul>
      </section>
    </HelpShell>
  )
}
