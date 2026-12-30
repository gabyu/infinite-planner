import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { OpenInInfiniteFlight } from "@/components/help/open-in-infinite-flight"
import { Shot } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { DeviceVideo } from "@/components/video-selector"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/devices/desktop")

export default function DesktopGuidePage() {
  return (
    <HelpShell
      slug="devices/desktop"
      intro="Windows, macOS and Linux: prepare the plan on your computer, then send the file to the device you fly on."
    >
      <h2>Get the KML</h2>
      <p>
        To fly a real flight, open it once it has landed and download its KML file from <strong>FlightAware</strong>{" "}
        (free for completed flights) or <strong>FlightRadar24</strong> (paid plan). Leave the file name as it is: the
        flight number is read from it.
      </p>
      <p>
        To draw your own route instead, skip this and use <Link href="/help/sketch">Route Sketch</Link>.
      </p>

      <h2>Create your plan</h2>
      <Steps>
        <Step title="Open Convert or Sketch">
          <p>
            <Link href="/convert">Convert</Link> for a KML file, <Link href="/sketch">Sketch</Link> to draw.
          </p>
        </Step>
        <Step title="Enter the departure and arrival airports">
          <p>With Convert, then choose Import KML file.</p>
        </Step>
        <Step title="Adjust the route">
          <p>
            Move, add or delete waypoints: <Link href="/help/editor">Adjust and export</Link> shows how.
          </p>
        </Step>
      </Steps>

      <Shot
        src="/images/help/editor/editor.webp"
        alt="The editor on a computer, with the route on the map and the Export FPL button"
        width={1280}
        height={800}
      />
      <h2>Export the FPL</h2>
      <Steps>
        <Step title="Choose Export FPL">
          <p>The file lands in your Downloads folder, unless your browser saves files elsewhere.</p>
        </Step>
        <Step title="Send it to your phone or tablet">
          <p>
            Use whatever you already use: AirDrop from a Mac to an iPhone or iPad, a cable, a cloud drive such as iCloud
            Drive, Google Drive or OneDrive, or an email to yourself. Keep the name ending in <strong>.fpl</strong>.
          </p>
        </Step>
      </Steps>

      <OpenInInfiniteFlight file="Pick it from where you saved it on the phone or tablet." />

      <h2>If something goes wrong</h2>
      <ul>
        <li>
          <strong>Import KML file is greyed out:</strong> fill in both airports first.
        </li>
        <li>
          <strong>Infinite Flight does not accept the file:</strong> its name must end in .fpl. Remove anything added
          after it, such as .xml or .txt.
        </li>
        <li>
          <strong>Something else:</strong> see the <Link href="/help/faq">FAQ</Link>.
        </li>
      </ul>

      <DeviceVideo id="desktop-flightaware" />
    </HelpShell>
  )
}
