import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { HelpShell } from "@/components/help/help-shell"
import { Step, Steps } from "@/components/help/steps"
import { getLibraryLaunched } from "@/lib/library"
import { PAGES, buildMetadata, pageTitle } from "@/lib/seo"

// Exists only once the library is open, and is indexable from then on.
export async function generateMetadata(): Promise<Metadata> {
  const entry = PAGES["help/explore"]
  return buildMetadata({
    title: pageTitle(entry),
    description: entry.description,
    path: entry.path,
    indexable: await getLibraryLaunched().catch(() => false),
  })
}

export default async function ExploreHelpPage() {
  if (!(await getLibraryLaunched().catch(() => false))) notFound()

  return (
    <HelpShell slug="explore" intro="The community library of flight plans. You need to be signed in.">
      <h2>Find a flight plan</h2>
      <Steps>
        <Step title="Open Explore">
          <p>
            It is in the menu at the top, or at <Link href="/explore">infiniteplanner.gabyu.com/explore</Link>.
          </p>
        </Step>
        <Step title="Search">
          <p>By airport code, city or flight number, or by route, for example CDG to LAX.</p>
        </Step>
        <Step title="Sort">
          <p>Popular, Latest, Most imported, Most downloaded or Most liked.</p>
        </Step>
        <Step title="Open a plan">
          <p>Its page shows the route on a map, the altitude profile and the distance.</p>
        </Step>
      </Steps>

      <h2>Use a plan</h2>
      <ul>
        <li>
          <strong>Download</strong>: you get the .fpl file.
        </li>
        <li>
          <strong>Import to my flight plans</strong>: a copy lands in your dashboard as a draft. Adjust it and export it
          as your own. The original never changes.
        </li>
        <li>
          <strong>Like</strong>: find it again under Favorites in your dashboard.
        </li>
      </ul>

      <h2>Publish yours</h2>
      <p>
        Every plan is private until you switch <strong>Publish on Explore</strong> on in the editor, or <strong>Public</strong> in your
        dashboard.
        You are asked to confirm that you have the right to share it. Your name and avatar are shown with it, and you can
        make it private again at any time.
      </p>
      <p>
        Plans converted from FlightRadar24 or FlightAware files cannot be published. A copy of someone else&apos;s plan
        can be published once you have changed its route.
      </p>

      <h2>Report a problem</h2>
      <p>
        On a plan&apos;s page, choose <strong>Report</strong> and give a reason. Only the admins see your report.
      </p>
    </HelpShell>
  )
}
