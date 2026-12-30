import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { Shot } from "@/components/help/shot"
import { Step, Steps } from "@/components/help/steps"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/sketch")

export default function SketchHelpPage() {
  return (
    <HelpShell slug="sketch" intro="Route Sketch: draw a route on a blank map, then export it like any other plan.">
      <p>
        <strong>On a computer only.</strong> Drawing needs a mouse or a trackpad. On a phone or tablet, start from{" "}
        <Link href="/help/import">an imported flight</Link> instead.
      </p>

      <h2>Draw your route</h2>
      <Steps>
        <Step title="Open Sketch and enter the two airports">
          <p>
            It is in the menu at the top, or at <Link href="/sketch">infiniteplanner.gabyu.com/sketch</Link>.
          </p>
        </Step>
        <Step title="Draw straight legs with the Line tool">
          <p>Each click on the map adds a waypoint.</p>
        </Step>
        <Step title="Draw turns with the Pen tool">
          <p>
            Click for a corner point. Click and drag to pull a curve handle. Press Esc to cancel the point you are
            placing.
          </p>
        </Step>
        <Step title="Adjust with the Selection tool">
          <p>Drag a point, or a curve handle, to change the shape.</p>
        </Step>
      </Steps>

      <Shot
        src="/images/help/sketch/sketch.webp"
        alt="Route Sketch with the Line tool selected and a route drawn from Paris to London"
        width={1280}
        height={800}
      />
      <h2>Fix a mistake</h2>
      <ul>
        <li>
          <strong>Undo</strong> and <strong>Redo</strong> step back and forth.
        </li>
        <li>
          <strong>Delete selected waypoint</strong> removes one point.
        </li>
        <li>
          <strong>Clear drawing</strong> starts over. It asks first, and you can still undo it.
        </li>
      </ul>

      <h2>About curves</h2>
      <p>
        Infinite Flight flies from waypoint to waypoint, so a curve is turned into several waypoints. A plan holds 250
        at most.
      </p>

      <h2>Export</h2>
      <p>
        The waypoints are listed under the map, where you can rename them and set altitudes. With at least two points and
        both airports, choose <strong>Export FPL</strong>. See <Link href="/help/editor">Adjust and export</Link>.
      </p>
    </HelpShell>
  )
}
