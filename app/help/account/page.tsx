import type { Metadata } from "next"
import Link from "next/link"
import { HelpShell } from "@/components/help/help-shell"
import { Step, Steps } from "@/components/help/steps"
import { getLibraryLaunched } from "@/lib/library"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata("help/account")

export default async function AccountHelpPage() {
  const launched = await getLibraryLaunched().catch(() => false)
  const rows: [string, boolean, boolean][] = [
    ["Import a KML file and draw a route", true, true],
    ["Export the FPL file", true, true],
    ["Drafts saved to your account while you edit", false, true],
    ["A dashboard with your flight plans, to download again or duplicate", false, true],
    ["Flight number, aircraft and flight time kept with a plan", false, true],
    ["Your year in review, as a video and images", false, true],
  ]
  if (launched) rows.push(["Explore: download, copy, like and publish flight plans", false, true])

  return (
    <HelpShell slug="account" intro="An account is optional. It is what lets the site remember your work.">
      <table>
        <thead>
          <tr>
            <th scope="col">What you can do</th>
            <th scope="col">Signed out</th>
            <th scope="col">Signed in</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, out, signedIn]) => (
            <tr key={label}>
              <th scope="row" className="border-b py-2 pr-3 font-normal">{label}</th>
              <td>{out ? "Yes" : "No"}</td>
              <td>{signedIn ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Signed out, nothing you export is saved: keep the downloaded file. Route Sketch keeps the drawing you are working
        on in your browser.
      </p>

      <h2>Sign in</h2>
      <Steps>
        <Step title="Choose Sign in, at the top right">
          <p>Sign in before you start a plan: signing in reloads the page.</p>
        </Step>
        <Step title="Continue with Discord or with Infinite Flight">
          <p>
            You sign in on their own page. From Infinite Flight, only the link to your account is kept. Without Discord,
            you choose a public name on your dashboard.
          </p>
        </Step>
      </Steps>

      <h2>Use both sign-ins on one account</h2>
      <p>
        Open the account menu (your picture, top right) and choose <strong>Connect Infinite Flight</strong> or{" "}
        <strong>Connect Discord</strong>. Both buttons then open the same account.
      </p>
      <p>
        If you already used Discord and signing in with Infinite Flight created a new, empty account, choose{" "}
        <strong>I already use Discord</strong> in that menu.
      </p>

      <h2>Your data</h2>
      <p>
        See the <Link href="/privacy">Privacy Policy</Link> for what is stored and how to have it removed.
      </p>
    </HelpShell>
  )
}
