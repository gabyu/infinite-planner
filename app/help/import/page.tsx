import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { Shot } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/import")

export default function ImportHelpPage() {
  return (
    <HelpShell slug="import" intro="From a flight you watched to a plan you can fly.">
      <h2>1. Get the KML file</h2>
      <p>A KML file is the recorded track of one flight. Choose a flight that has already landed, so the track is complete.</p>
      <ul>
        <li>
          <strong>FlightAware</strong>: open the flight and download its KML file. This is free for completed flights.
        </li>
        <li>
          <strong>FlightRadar24</strong>: open the flight in its history and download the KML file. This needs a paid
          FlightRadar24 plan.
        </li>
      </ul>
      <p>
        <strong>Keep the file name as it is.</strong> The flight number is read from it, and it is never guessed from a
        renamed file.
      </p>

      <h2>2. Import it</h2>
      <Steps>
        <Step title="Open Convert">
          <p>
            It is in the menu at the top, or at <Link href="/convert">infiniteplanner.gabyu.com/convert</Link>.
          </p>
        </Step>
        <Step title="Choose the two airports">
          <p>
            Fill in <strong>From</strong> and <strong>To</strong>. Type an ICAO code, an airport name or a city.
          </p>
        </Step>
        <Step title="Choose Import KML file">
          <p>
            The button wakes up once both airports are valid. The site recognises by itself whether the file comes from
            FlightRadar24 or FlightAware.
          </p>
        </Step>
        <Step title="Check the route on the map">
          <p>
            The flight opens in the editor. Continue with <Link href="/help/editor">Adjust and export</Link>.
          </p>
        </Step>
      </Steps>

      <Shot
        src="/images/help/import/convert.webp"
        alt="The Convert page with LFPG and EGLL filled in and the Import KML file button active"
        width={1280}
        height={800}
      />
      <h2>Long flights</h2>
      <p>
        Infinite Flight accepts 250 waypoints at most. A longer track is reduced to 250 automatically: the site keeps the
        shape of the route, with extra care for the departure and the arrival, and tells you how many points it started
        with.
      </p>
    </HelpShell>
  )
}
