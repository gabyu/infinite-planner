import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { Step, Steps } from "@/components/help/steps"
import { getLibraryLaunched } from "@/lib/library"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/dashboard")

export default async function DashboardHelpPage() {
  const launched = await getLibraryLaunched().catch(() => false)

  return (
    <HelpShell slug="dashboard" intro="Your flight plans, in one place. You need to be signed in.">
      <p>
        Open <Link href="/dashboard">Dashboard</Link> in the menu. It shows your activity over the year, your routes on a
        map and, under <strong>My flights</strong>, your plans with the newest first.
      </p>

      <h2>Drafts and exported flights</h2>
      <ul>
        <li>
          <strong>Draft</strong>: saved by itself while you work, then every minute. Reopen it with{" "}
          <strong>Edit draft</strong>.
        </li>
        <li>
          <strong>Exported</strong>: final. You can view it, download it again, duplicate it or delete it.
        </li>
      </ul>

      <h2>What you can do</h2>
      <Steps>
        <Step title="Find a plan">
          <p>
            Filter with All, Drafts or Exported{launched ? ", or Published, Favorites and Imported" : ""}, or search an
            airport or a flight number.
          </p>
        </Step>
        <Step title="Download it again">
          <p>
            Use <strong>Download FPL</strong> on its line.
          </p>
        </Step>
        <Step title="Change an exported plan">
          <p>
            Open the line&apos;s menu and choose <strong>Duplicate</strong>: you get a new draft, and the original stays.
          </p>
        </Step>
        <Step title="Edit its details">
          <p>
            <strong>Edit details</strong> in the same menu: flight number, aircraft, runways and flight time. The route
            does not change.
          </p>
        </Step>
      </Steps>

      <h2>Your year in review</h2>
      <p>
        <Link href="/review">The review</Link> turns the plans you exported this year into a vertical video and images to
        share. They are made in your browser and never uploaded. Keep the tab open while the video is recorded.
      </p>
    </HelpShell>
  )
}
