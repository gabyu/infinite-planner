import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { getLibraryLaunched } from "@/lib/library"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/getting-started")

export default async function GettingStartedPage() {
  const launched = await getLibraryLaunched().catch(() => false)

  return (
    <HelpShell slug="getting-started" intro="Infinite Planner makes flight plans for Infinite Flight, the mobile flight simulator.">
      <p>
        The result is always the same thing: an <strong>FPL file</strong> that you open in Infinite Flight. There are two
        ways to get there.
      </p>

      <h2>Import a real flight</h2>
      <p>
        You found a flight on FlightRadar24 or FlightAware and want to fly it. Download its KML file, give it to
        Infinite Planner and adjust the result. This works on computers, iPhone, iPad and Android.
      </p>
      <p>
        <Link href="/help/import">How to import a flight</Link>
      </p>

      <h2>Draw your own route</h2>
      <p>
        No real flight needed: draw the route on a map with Route Sketch. Drawing needs a computer with a mouse or a
        trackpad.
      </p>
      <p>
        <Link href="/help/sketch">How to draw a route</Link>
      </p>

      <h2>Then: adjust and export</h2>
      <p>
        Both ways end with the same waypoints: delete, rename, check the route and export.{" "}
        <Link href="/help/editor">Adjust and export</Link> covers it.
      </p>

      <h2>Do you need an account?</h2>
      <p>
        No. Importing, drawing and exporting work without one. An account keeps your plans
        {launched ? " and opens the community library" : ""}: see <Link href="/help/account">Your account</Link>.
      </p>

      <p>
        <strong>Flight plans are for simulation only.</strong> Never use them for real-world navigation.
      </p>
    </HelpShell>
  )
}
