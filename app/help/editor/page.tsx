import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { Shot } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { getLibraryLaunched } from "@/lib/library"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/editor")

export default async function EditorHelpPage() {
  const launched = await getLibraryLaunched().catch(() => false)

  return (
    <HelpShell slug="editor" intro="Check the route, tidy the waypoints and download the file for Infinite Flight.">
      <p>
        After an import, the map fills the screen. The panel beside it (at the bottom on a phone: drag it up) has the
        waypoints by part of the flight, <strong>Departure</strong>, <strong>Cruise</strong> and <strong>Arrival</strong>, and an{" "}
        <strong>Options</strong> tab. A route drawn with Route Sketch shows the same waypoints in a table under the map.
      </p>

      <Shot
        src="/images/help/editor/editor.webp"
        alt="The editor: the route from Paris to London on the map, with the list of departure waypoints and the Export FPL button"
        width={1280}
        height={800}
      />
      <h2>Change the route</h2>
      <Steps>
        <Step title="Choose Edit waypoints on the map">
          <p>Drag a point to move it. To add one, point at the route and click the marker that appears.</p>
        </Step>
        <Step title="Remove several points at once">
          <p>
            Choose <strong>Select points</strong>, drag a box around them, then choose <strong>Delete</strong>. Hold
            Shift to add to the selection.
          </p>
        </Step>
        <Step title="Or work in the list">
          <p>Change a name or an altitude directly, tick points to delete them or to clear their altitudes.</p>
        </Step>
      </Steps>

      <h2>Options</h2>
      <ul>
        <li>
          <strong>Departure taxi</strong> and <strong>Arrival taxi</strong>: turn one off to remove the points on the
          ground before take-off or after landing.
        </li>
        <li>
          <strong>Waypoint prefix</strong>: the same start for every name, for example WP.
        </li>
        <li>
          <strong>Import TXT to waypoints</strong>: a text file with one name per line, applied in order.
        </li>
        <li>
          <strong>Made with Infinite Planner</strong>: ticked by default, it names the last four waypoints before the
          destination MADE, WITH, INFINITE and PLANNER. Untick it to leave them out.
        </li>
        <li>
          Signed in: <strong>flight numbers</strong>, <strong>aircraft</strong> and <strong>flight time</strong> are kept
          with your plan. They are not written into the FPL file.
        </li>
      </ul>

      <Shot
        src="/images/help/editor/options.webp"
        alt="The Options tab: departure and arrival taxi, TXT import, waypoint prefix and Made with Infinite Planner"
        width={1280}
        height={800}
      />
      <h2>Without arrival</h2>
      <p>
        When ATC in Infinite Flight wants a published approach, switch on <strong>Without arrival</strong> above the
        export button. The downloaded file stops before the arrival, so you can add the STAR and approach in Infinite
        Flight. You can move the cut point. Your saved plan keeps the whole route.
      </p>

      <h2>Export</h2>
      <Steps>
        <Step title="Check the count">
          <p>Infinite Flight accepts 250 waypoints at most, and a plan needs both airports.</p>
        </Step>
        <Step title="Choose Export FPL">
          <p>The .fpl file is downloaded to your device.</p>
        </Step>
      </Steps>
      <p>
        Signed in, an exported plan is saved and locked. To change it, duplicate it from your{" "}
        <Link href="/help/dashboard">dashboard</Link>.
      </p>
      {launched && (
        <p>
          You can publish a plan you designed yourself on <Link href="/help/explore">Explore</Link>. Plans converted from
          FlightRadar24 or FlightAware files cannot be published.
        </p>
      )}
      <p>
        Next, open the file in Infinite Flight: see the guide for <Link href="/help/devices/desktop">a computer</Link>,{" "}
        <Link href="/help/devices/ios">iPhone and iPad</Link> or <Link href="/help/devices/android">Android</Link>.
      </p>
    </HelpShell>
  )
}
