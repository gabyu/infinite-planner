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
        <strong>Options</strong> tab. A route drawn with Route Sketch has its waypoints in a table under the map instead: see{" "}
        <a href="#route-sketch">With Route Sketch</a>.
      </p>

      <Shot
        src="/images/help/editor/editor.webp"
        alt="The editor: the route from Paris to London on the map, with the list of departure waypoints and the Export FPL button"
        width={1280}
        height={800}
      />
      <h2>After an import: change the route</h2>
      <Steps>
        <Step title="Choose Edit waypoints on the map">
          <p>
            Drag a point to move it: its altitude is cleared, so set it again in the list. To add a point, point at the
            route and click the marker that appears.
          </p>
        </Step>
        <Step title="Remove several points at once">
          <p>
            Choose <strong>Select points</strong>, drag a box around them, then choose <strong>Delete</strong>. Hold
            Shift to add to the selection.
          </p>
        </Step>
        <Step title="Choose Done editing">
          <p>The waypoints are numbered again: 001, 002 and so on.</p>
        </Step>
        <Step title="Then work in the list">
          <p>
            Change an altitude or a name, tick points to delete them or to clear their altitudes. Name your points last:
            <strong> Done editing</strong> and the taxi switches number them again.
          </p>
        </Step>
      </Steps>

      <h2>After an import: options</h2>
      <ul>
        <li>
          <strong>Departure taxi</strong> and <strong>Arrival taxi</strong>: turn one off to preview the removal of
          the points on the ground before take-off or after landing, then choose <strong>Apply</strong>.
        </li>
        <li>
          <strong>Waypoint prefix</strong>: type the start of the names, for example WP, then
          choose <strong>Apply prefix</strong>.
        </li>
        <li>
          <strong>Import TXT to waypoints</strong>: a text file with one name per line, one line for each
          waypoint. The first line stands for the departure airport and the last for the destination: the airports keep
          their codes.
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
      <h2 id="route-sketch">With Route Sketch</h2>
      <p>
        In the table under the map, change names and altitudes, or delete points. Below it you find{" "}
        <strong>Made with</strong>, <strong>Without arrival</strong> and <strong>Export FPL</strong> and, signed in, the
        flight numbers, aircraft and flight time. The taxi, prefix and TXT tools are for imported flights only.
      </p>

      <h2>Without arrival</h2>
      <p>
        Infinite Flight's automatic ATC does not support custom flight plans. If you fly with it, we strongly recommend
        applying an approach in Infinite Flight itself, from the flight plan menu.
      </p>
      <p>
        To prepare for that, switch on <strong>Without arrival</strong> above the export button. The downloaded file stops
        before the arrival, so you can add the STAR and approach in Infinite Flight. You can move the cut point. Your
        saved plan keeps the whole route.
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
