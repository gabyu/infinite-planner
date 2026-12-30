import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { OpenInInfiniteFlight } from "@/components/help/open-in-infinite-flight"
import { Shot, ShotRow } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { DeviceVideo } from "@/components/video-selector"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/devices/ios")

export default function IosGuidePage() {
  return (
    <HelpShell slug="devices/ios" intro="iPhone and iPad: everything happens on the device you fly on.">
      <h2>Get the KML</h2>
      <p>
        Open a flight that has landed and download its KML file from <strong>FlightAware</strong> (free for completed
        flights) or <strong>FlightRadar24</strong> (paid plan). Safari saves it in the <strong>Files</strong> app, under
        Downloads. Leave the file name as it is: the flight number is read from it.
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
          src="/images/help/devices/ios-convert.webp"
          alt="The Convert page on an iPhone, with the From and To fields and the Import KML file button"
          width={600}
          height={1299}
        />
        <Shot
          src="/images/help/devices/ios-editor.webp"
          alt="The editor on an iPhone: the route on the map and the Export FPL button at the bottom"
          width={600}
          height={1299}
        />
        <Shot
          src="/images/help/devices/ios-waypoints.webp"
          alt="The same screen with the panel dragged up, showing the waypoint list"
          width={600}
          height={1299}
        />
      </ShotRow>
      <h2>Export the FPL</h2>
      <Steps>
        <Step title="Choose Export FPL">
          <p>If the browser asks, accept the download.</p>
        </Step>
        <Step title="Find the file">
          <p>Open the Files app, then Downloads. The name must end in .fpl.</p>
        </Step>
      </Steps>

      <OpenInInfiniteFlight file="It is in Files, under Downloads." />

      <h2>If something goes wrong</h2>
      <ul>
        <li>
          <strong>Import KML file is greyed out:</strong> fill in both airports first.
        </li>
        <li>
          <strong>The file ends in .fpl.xml or similar:</strong> in the Files app, turn on &quot;Show All Filename
          Extensions&quot;, then rename the file so that it ends in .fpl.
        </li>
        <li>
          <strong>Something else:</strong> see the <Link href="/help/faq">FAQ</Link>.
        </li>
      </ul>

      <DeviceVideo id="ipad-flightradar" />
    </HelpShell>
  )
}
