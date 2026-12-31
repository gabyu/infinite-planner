import { ChevronDown } from "lucide-react"
import { FAQ_TEXT, type FaqId } from "@/lib/faq"

// One column of native disclosures, rendered on the server: every answer is in the page for search engines and
// find-in-page, and #id in the address opens that question.
const faqData = [
  {
    id: "file-formats",
    question: FAQ_TEXT["file-formats"].question,
    answer: (
      <div className="space-y-4">
        <p>Infinite Planner currently supports KML files from two major flight tracking services:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>FlightRadar24 KML files</strong> - The recorded track of one flight
          </li>
          <li>
            <strong>FlightAware KML files</strong> - The recorded track of one flight
          </li>
        </ul>
        <p>
          We automatically detect the source of your KML file and parse it accordingly. The exported file format is FPL
          (Flight Plan), which is compatible with Infinite Flight.
        </p>
      </div>
    ),
  },
  {
    id: "waypoint-limit",
    question: FAQ_TEXT["waypoint-limit"].question,
    answer: (
      <div className="space-y-4">
        <p>
          Infinite Flight has a technical limitation of 250 waypoints per flight plan. This is a constraint of the
          simulator itself, not our tool.
        </p>
        <p>When your imported KML file contains more than 250 waypoints, our intelligent simplification algorithm:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Preserves critical waypoints like turns and altitude changes</li>
          <li>Maintains 20% of waypoints for departure operations</li>
          <li>Keeps 60% for en-route navigation</li>
          <li>Reserves 20% for arrival procedures</li>
        </ul>
        <p>This ensures your flight plan remains accurate while staying within Infinite Flight's limits.</p>
      </div>
    ),
  },
  {
    id: "accuracy",
    question: FAQ_TEXT["accuracy"].question,
    answer: (
      <div className="space-y-4">
        <p>
          Our flight plans are highly accurate and based on real-world flight data from FlightRadar24 and FlightAware.
          However, there are some considerations:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Coordinate Accuracy:</strong> We preserve the original GPS coordinates from the source data
          </li>
          <li>
            <strong>Altitude Data:</strong> Converted from meters to feet for Infinite Flight compatibility
          </li>
          <li>
            <strong>Route Optimization:</strong> Our algorithm removes redundant waypoints while preserving the flight
            path shape
          </li>
        </ul>
        <p>
          The resulting flight plan will closely match the real-world flight while being optimized for the Infinite
          Flight simulator.
        </p>
      </div>
    ),
  },
  {
    id: "import-issue",
    question: FAQ_TEXT["import-issue"].question,
    answer: (
      <div className="space-y-4">
        <p>If you're having trouble importing your KML file, try these troubleshooting steps:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>Check file format:</strong> Ensure your file has a .kml extension
          </li>
          <li>
            <strong>Verify file source:</strong> We support FlightRadar24 and FlightAware KML files
          </li>
          <li>
            <strong>File size:</strong> Very large files (&gt;10MB) may take longer to process
          </li>
          <li>
            <strong>File corruption:</strong> Try re-downloading the KML file from the original source
          </li>
          <li>
            <strong>Browser issues:</strong> Try refreshing the page or using a different browser
          </li>
        </ol>
        <p>
          If you continue to experience issues, please join our Discord community for support. Include the filename and
          source of your KML file when asking for help.
        </p>
      </div>
    ),
  },
  {
    id: "export-usage",
    question: FAQ_TEXT["export-usage"].question,
    answer: (
      <div className="space-y-4">
        <p>Once you've exported your flight plan as an FPL file, follow these steps to use it in Infinite Flight:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>Save the FPL file:</strong> Download the .fpl file to your device
          </li>
          <li>
            <strong>Import to Infinite Flight:</strong>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Open Infinite Flight</li>
              <li>Go to the Flight Plan section</li>
              <li>Tap "Import" or the folder icon</li>
              <li>Select your downloaded .fpl file</li>
            </ul>
          </li>
          <li>
            <strong>Review the plan:</strong> Check waypoints, altitudes, and route
          </li>
          <li>
            <strong>Start your flight:</strong> Select your aircraft and begin flying!
          </li>
        </ol>
        <p>
          The flight plan will appear in Infinite Flight with all waypoints properly named and positioned. You can edit
          individual waypoints within Infinite Flight if needed.
        </p>
      </div>
    ),
  },
  {
    id: "subscription",
    question: FAQ_TEXT["subscription"].question,
    answer: (
      <div className="space-y-4">
        <p>
          <strong>No, you don't need to purchase any subscription to use Infinite Planner!</strong> While FlightRadar24
          requires a paid subscription to download KML files, you can use{" "}
          <strong>FlightAware as a free alternative</strong>.
        </p>

        <div>
          <h3 className="font-semibold mb-2">
            <strong>Using FlightAware (Free Option):</strong>
          </h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Go to{" "}
              <a
                href="https://www.flightaware.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-quiet text-primary hover:text-primary"
              >
                FlightAware.com
              </a>
            </li>
            <li>Use the flight finder with origin and destination airports</li>
            <li>Choose a flight that has already ended (completed flights only)</li>
            <li>Download the KML file for free</li>
          </ol>
        </div>

        <div>
          <h3 className="font-semibold mb-2">
            <strong>Example - Amsterdam to San Francisco flights:</strong>
          </h3>
          <p>
            Visit:{" "}
            <a
              href="https://www.flightaware.com/live/findflight?origin=EHAM&destination=KSFO"
              target="_blank"
              rel="noopener noreferrer"
              className="link-quiet text-primary hover:text-primary break-all"
            >
              https://www.flightaware.com/live/findflight?origin=EHAM&destination=KSFO
            </a>
          </p>
        </div>

        <p>
          <strong>Important:</strong> Make sure to select flights that have already completed their journey, as only
          finished flights have complete KML data available for download.
        </p>

        <p>
          FlightAware provides excellent flight data and works perfectly with Infinite Planner, often with even more
          detailed information than FlightRadar24!
        </p>
      </div>
    ),
  },
  {
    id: "fpl-import",
    question: FAQ_TEXT["fpl-import"].question,
    answer: (
      <div className="space-y-4">
        <p>
          The issue is usually the file extension. The file must end with <strong>.fpl</strong> (without .xml or .kml).
        </p>

        <div>
          <h3 className="font-semibold mb-2">
            <strong>On iOS / iPadOS:</strong>
          </h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Open the Files app</li>
            <li>In settings, turn "Show All Filename Extensions" ON</li>
            <li>Rename the file and remove ".xml" so it ends only with .fpl</li>
          </ol>
        </div>

        <div>
          <h3 className="font-semibold mb-2">
            <strong>On Android:</strong>
          </h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Save the file in a folder where Infinite Flight has permission to read</li>
            <li>Using a file manager, make sure the filename ends with .fpl</li>
          </ol>
        </div>

        <p>Once the extension is correct, Infinite Flight will recognize and import the plan.</p>
      </div>
    ),
  },
  {
    id: "atc-compatible",
    question: FAQ_TEXT["atc-compatible"].question,
    answer: (
      <div className="space-y-4">
        <p>
          <strong>Infinite Flight's automatic ATC does not support custom flight plans.</strong> If you fly with it, we
          strongly recommend applying an approach in Infinite Flight itself, from the flight plan menu. Export{" "}
          <strong>Without arrival</strong> so your file stops before the arrival, then add the approach in the game.
        </p>
        <p>
          With human ATC, your plan is fine to fly. It is{" "}
          <strong>always your responsibility to follow ATC instructions and ATIS information</strong>, especially on the
          Expert and Training servers.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            If you import a plan from a <strong>recent real-world flight</strong>, there's a very good chance it will
            remain valid when you fly it.
          </li>
          <li>
            At airports with GTS or GT configurations, your plan will usually be valid for landing, especially if the
            runway setup hasn't changed.
          </li>
          <li>
            If <strong>approach frequency is active</strong>, ATC may require you to follow the published ATIS and the
            preferred arrival route. In this case, you'll need to amend your flight plan:
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Remove waypoints</strong> that don't match the arrival route
              </li>
              <li>
                <strong>Add the arrival route waypoints</strong> up to the final approach
              </li>
              <li>
                For the last waypoints before landing, you can still keep those from your original plan, as long as the
                runway assignment matches
              </li>
            </ul>
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "explore",
    question: FAQ_TEXT["explore"].question,
    answer: (
      <div className="space-y-4">
        <p>
          Explore is the library of flight plans published by the community. A flight plan converted from
          a FlightRadar24 or FlightAware file stays private. Every flight plan you export is <strong>private</strong> until you
          switch its <strong>visibility</strong> to <strong>public</strong>. A public flight plan is listed in Explore for
          signed-in users, and your name and avatar are shown with it.
        </p>
        <p>
          You can switch it back to private at any time and its page stops working.
        </p>
      </div>
    ),
  },
  {
    id: "download-import",
    question: FAQ_TEXT["download-import"].question,
    answer: (
      <div className="space-y-4">
        <p>
          Yes, once you are signed in. <strong>Download</strong> gives you the .fpl file for Infinite
          Flight. <strong>Import</strong> puts a copy in your dashboard as a draft that you can open in the flight plan
          editor, adjust and export as your own: the original is never changed, and your copy stays yours even if its
          author later makes theirs private. You can also like a flight plan to find it again under Favorites.
        </p>
        <p>A copy can only be published once you have changed its route.</p>
      </div>
    ),
  },
  {
    id: "report",
    question: FAQ_TEXT["report"].question,
    answer: (
      <div className="space-y-4">
        <p>
          Open the flight plan's page while signed in and use <strong>Report</strong>. Choose a reason
          and, if you like, add a few words. Admins review reports and can hide a flight plan. To ask for the removal of
          something you believe infringes your rights, write to the address in our{" "}
          <a href="/terms">Terms of Service</a>.
        </p>
      </div>
    ),
  },
]

const GROUPS: { title: string; ids: FaqId[] }[] = [
  { title: "Files and import", ids: ["file-formats", "waypoint-limit", "accuracy", "import-issue", "subscription"] },
  { title: "In Infinite Flight", ids: ["export-usage", "fpl-import", "atc-compatible"] },
  { title: "Explore", ids: ["explore", "download-import", "report"] },
]

// `ids` is the list of questions to show (faqIds() in lib/help.ts leaves out Explore before it opens).
export function FaqList({ ids }: { ids: FaqId[] }) {
  return (
    <div className="max-w-3xl space-y-10">
      {GROUPS.map((group) => {
        const faqs = faqData.filter((faq) => (group.ids as string[]).includes(faq.id) && (ids as string[]).includes(faq.id))
        if (faqs.length === 0) return null
        return (
          <section key={group.title}>
            <h2 className="font-display mb-2 text-2xl font-semibold tracking-[-0.02em]">{group.title}</h2>
            <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {faqs.map((faq) => (
                <details key={faq.id} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 py-4 font-medium hover:text-primary [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-gray-500 group-open:rotate-180" />
                  </summary>
                  <div id={faq.id} className="scroll-mt-24 pb-5 text-gray-700 dark:text-gray-300">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
