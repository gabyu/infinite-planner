import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { OpenInInfiniteFlight } from "@/components/help/open-in-infinite-flight"
import { Shot, ShotRow } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { DeviceVideo } from "@/components/video-selector"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/devices/android")

export default function AndroidGuidePage() {
  return (
    <HelpShell slug="devices/android" intro="Android phones and tablets: everything happens on the device you fly on.">
      <h2>Get the KML</h2>
      <p>
        Open a flight that has landed and download its KML file from <strong>FlightAware</strong> (free for completed
        flights) or <strong>FlightRadar24</strong> (paid plan). It goes to your <strong>Downloads</strong> folder. Leave
        the file name as it is: the flight number is read from it.
      </p>
      <p>Drawing your own route needs a computer: see the guide for a computer.</p>

      <h2>Create your plan</h2>
      <Steps>
        <Step title="Open Convert">
          <p>
            Go to <Link href="/convert">infiniteplanner.gabyu.com/convert</Link> in your browser.
          </p>
        </Step>
        <Step title="Enter the departure and arrival airports">
          <p>Type an ICAO code, an airport name or a city.</p>
        </Step>
        <Step title="Choose Import KML file">
          <p>Pick the file in Downloads.</p>
        </Step>
        <Step title="Adjust the route">
          <p>
            Drag the panel under the map up to see the waypoints: <Link href="/help/editor">Adjust and export</Link> shows how.
          </p>
        </Step>
      </Steps>

      <ShotRow>
        <Shot
          src="/images/help/devices/android-convert.webp"
          alt="The Convert page on an Android phone, with the From and To fields and the Import KML file button"
          width={600}
          height={1333}
        />
        <Shot
          src="/images/help/devices/android-editor.webp"
          alt="The editor on an Android phone: the route on the map and the Export FPL button at the bottom"
          width={600}
          height={1333}
        />
      </ShotRow>
      <h2>Export the FPL</h2>
      <Steps>
        <Step title="Choose Export FPL">
          <p>If the browser asks, accept the download.</p>
        </Step>
        <Step title="Find the file">
          <p>Open your file manager, often called Files, then Downloads. The name must end in .fpl.</p>
        </Step>
      </Steps>

      <OpenInInfiniteFlight file="It is in your Downloads folder." />

      <h2>If something goes wrong</h2>
      <ul>
        <li>
          <strong>Import KML file is greyed out:</strong> fill in both airports first.
        </li>
        <li>
          <strong>Infinite Flight does not see the file:</strong> check that its name ends in .fpl, and save it in a
          folder Infinite Flight is allowed to read.
        </li>
        <li>
          <strong>Something else:</strong> see the <Link href="/help/faq">FAQ</Link>.
        </li>
      </ul>

      <DeviceVideo id="android-flightradar" />
    </HelpShell>
  )
}
