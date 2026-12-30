import Link from "next/link"
import { CookiePreferencesButton } from "./cookie-preferences-button"

const linkClass = "link-quiet text-gray-500 dark:text-gray-500"
const dividerClass = "text-gray-300 dark:text-gray-700"

// Terms / Privacy / Cookie Policy links shown in the footer of every page.
export function LegalLinks({ showHelp = false, showCookiePreferences = false }: { showHelp?: boolean; showCookiePreferences?: boolean }) {
  return (
    <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
      {showHelp && (
        <>
          <Link href="/help" className={linkClass}>
            Help
          </Link>
          <span className={dividerClass}>·</span>
        </>
      )}
      <Link href="/terms" className={linkClass}>
        Terms of Service
      </Link>
      <span className={dividerClass}>·</span>
      <Link href="/privacy" className={linkClass}>
        Privacy Policy
      </Link>
      <span className={dividerClass}>·</span>
      <Link href="/cookies" className={linkClass}>
        Cookie Policy
      </Link>
      {showCookiePreferences && (
        <>
          <span className={dividerClass}>·</span>
          <CookiePreferencesButton variant="link" />
        </>
      )}
    </nav>
  )
}
