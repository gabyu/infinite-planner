"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Upload, PencilRuler, LayoutDashboard } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { UserMenu } from "@/components/auth/user-menu"
import { useLibraryPreview } from "@/hooks/use-is-admin"
import { LIBRARY_NAV_LABEL, LIBRARY_PATH } from "@/lib/brand"

const navLinkClass =
  "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-100 px-3 py-2 rounded-md transition-colors no-underline text-sm font-normal h-10 items-center gap-1.5"
const activeNavLinkClass =
  "bg-primary/15 text-primary px-3 py-2 rounded-md text-sm font-medium h-10 items-center gap-1.5"

function NavLink({
  href,
  icon,
  children,
  hideOnMobile,
  matchPrefix,
  alwaysLink,
  noPrefetch,
}: {
  href: string
  icon?: React.ReactNode
  children: React.ReactNode
  hideOnMobile?: boolean
  // Active on every page under the link, not just on it (Explore and its plan pages).
  matchPrefix?: boolean
  // Stays a link on its own page too (Explore: the way back to the Explore home).
  alwaysLink?: boolean
  // Never prefetched: the page is per-user and must be fetched fresh when opened.
  noPrefetch?: boolean
}) {
  const pathname = usePathname()
  const isActive = matchPrefix ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href
  const responsiveClass = hideOnMobile ? "hidden sm:flex" : "flex"

  // Exactly on the page: nothing to click (unless it is meant to stay a link). Somewhere below it (Explore and its plan pages): still a link back.
  if (isActive && pathname === href && !alwaysLink) {
    return (
      <span className={`${activeNavLinkClass} ${responsiveClass}`}>
        {icon}
        {children}
      </span>
    )
  }

  return (
    <Link
      href={href}
      prefetch={noPrefetch ? false : undefined}
      aria-current={isActive ? "true" : undefined}
      className={`${isActive ? `${activeNavLinkClass} no-underline` : navLinkClass} ${responsiveClass}`}
    >
      {icon}
      {children}
    </Link>
  )
}

// Shared site-wide header: the same on every page, admin included. Nothing in it depends on the
// session (the Dashboard link is always there and the account slot has a fixed width), so
// links never jump while the sign-in state loads.
export function SiteHeaderClient({ showExplore }: { showExplore: boolean }) {
  // Before the launch the library has no nav item, except for admins and contributors, who are the only ones who can open it.
  const canPreview = useLibraryPreview(!showExplore)
  const explore = showExplore || canPreview
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="container mx-auto flex items-center justify-between px-4 py-2 sm:py-4">
        <BrandLogo href="/" />
        <nav className="flex items-center gap-1 sm:gap-2 md:gap-4">
          <NavLink href="/help" hideOnMobile matchPrefix alwaysLink>
            Help
          </NavLink>
          <NavLink href="/convert" icon={<Upload size={16} />} alwaysLink>
            <span className="hidden sm:inline">Convert</span>
          </NavLink>
          <NavLink href="/sketch" icon={<PencilRuler size={16} />}>
            <span className="hidden sm:inline">Sketch</span>
          </NavLink>
          {explore && (
            <NavLink href={LIBRARY_PATH} icon={<Compass size={16} />} matchPrefix alwaysLink>
              <span className="hidden sm:inline">{LIBRARY_NAV_LABEL}</span>
            </NavLink>
          )}
          <NavLink href="/dashboard" icon={<LayoutDashboard size={16} />} noPrefetch>
            <span className="hidden sm:inline">Dashboard</span>
          </NavLink>
          {/* Fixed width: the avatar and the "Sign in" button take the same room. */}
          <div className="flex h-10 w-10 items-center justify-end sm:w-[6.5rem]">
            <UserMenu />
          </div>
        </nav>
      </div>
    </header>
  )
}
