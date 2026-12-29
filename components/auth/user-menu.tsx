"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { setThemeWithFade } from "@/lib/theme-transition"
import { Infinity as InfinityIcon, LogOut, Moon, ShieldCheck, Sun, UserRound } from "lucide-react"
import type { User } from "@supabase/supabase-js"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DiscordIcon } from "@/components/discord-icon"
import { getBrowserSupabase } from "@/lib/supabase/client"
import { connectProvider, signInWith } from "@/hooks/use-auth-user"
import { AlreadyDiscordNotice } from "@/components/auth/already-discord-notice"
import { INFINITE_FLIGHT_LOGIN, ProviderButtons } from "@/components/auth/provider-buttons"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { copy } from "@/lib/copy"

// Sign in / account menu for the public site header. Display only: it reads
// the session from the cookie, and authorization is always enforced server-side (RLS).
export function UserMenu() {
  const [supabase] = useState(() => getBrowserSupabase())
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  // null = no error; "" = failed with no detail; otherwise the reason reported by Supabase.
  const [authError, setAuthError] = useState<string | null>(null)
  // The account's public name and avatar, and whether it gets the admin shortcut. Display only: the admin
  // dashboard is guarded on the server.
  const [profile, setProfile] = useState<{ name: string | null; avatar: string | null; isAdmin: boolean } | null>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted && resolvedTheme === "dark"

  useEffect(() => {
    if (!supabase) return

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    // The OAuth callback adds ?auth_error=<reason> (or =1 without detail) when the sign-in didn't complete.
    const url = new URL(window.location.href)
    if (url.searchParams.has("auth_error")) {
      const reason = url.searchParams.get("auth_error")
      setAuthError(reason && reason !== "1" ? reason : "")
      url.searchParams.delete("auth_error")
      window.history.replaceState(null, "", url.pathname + url.search + url.hash)
    }

    return () => subscription.subscription.unsubscribe()
  }, [supabase])

  useEffect(() => {
    setProfile(null)
    if (!supabase || !user) return
    let current = true
    supabase
      .from("profiles")
      .select("role, must_change_password, discord_username, avatar_url")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!current) return
        setProfile({
          name: data?.discord_username ?? null,
          avatar: data?.avatar_url ?? null,
          isAdmin: data?.role === "admin" && !data.must_change_password,
        })
      })
    return () => {
      current = false
    }
  }, [supabase, user?.id, user?.updated_at])

  // Which providers the account has. A new, empty Infinite Flight-only account is offered the way back to Discord:
  // once by itself, then from the menu for as long as it stays empty.
  const providers = user?.identities?.map((identity) => identity.provider) ?? []
  const onlyInfiniteFlight = providers.length === 1 && providers[0] === "custom:infinite-flight"
  const [canDiscard, setCanDiscard] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)

  useEffect(() => {
    setCanDiscard(false)
    setNoticeOpen(false)
    if (!INFINITE_FLIGHT_LOGIN || !user || !onlyInfiniteFlight) return
    let current = true
    fetch("/api/account/discard-duplicate", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (!current || !body?.eligible) return
        setCanDiscard(true)
        const seen = `ip.duplicate-notice.${user.id}`
        try {
          if (window.localStorage.getItem(seen)) return
          window.localStorage.setItem(seen, "1")
        } catch {
          // No storage (private mode): the menu item is still there.
          return
        }
        setNoticeOpen(true)
      })
      .catch(() => {})
    return () => {
      current = false
    }
  }, [user?.id, onlyInfiniteFlight])

  async function connect(provider: "discord" | "infinite-flight") {
    const reason = await connectProvider(provider)
    if (reason !== null) setAuthError(copy.auth.connectFailed)
  }

  // Not configured (e.g. missing env vars): the rest of the site works without accounts.
  if (!supabase || !ready) return null

  async function signOut() {
    await supabase!.auth.signOut()
    // The admin area is closed to signed-out visitors: land on its sign-in page instead of a redirect bounce.
    if (window.location.pathname.startsWith("/admin-dashboard")) window.location.assign("/admin-dashboard/login")
  }

  const name = profile?.name ?? (user?.email || "Signed in")
  const isAdmin = profile?.isAdmin ?? false

  return (
    <>
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label="Open account menu"
          >
            <Avatar className="h-8 w-8">
              {profile?.avatar && <AvatarImage src={profile.avatar} alt="" referrerPolicy="no-referrer" />}
              <AvatarFallback className="text-xs uppercase">{profile ? name.slice(0, 2) : ""}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="text-xs text-muted-foreground">Signed in as</p>
              <p className="truncate text-sm font-medium">{name}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {isAdmin && (
              <>
                <DropdownMenuItem asChild>
                  <Link href="/admin-dashboard" className="cursor-pointer no-underline">
                    <ShieldCheck /> Admin dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin-dashboard/profile" className="cursor-pointer no-underline">
                    <UserRound /> Profile
                  </Link>
                </DropdownMenuItem>
              </>
            )}
            {INFINITE_FLIGHT_LOGIN && !providers.includes("custom:infinite-flight") && (
              <DropdownMenuItem onSelect={() => connect("infinite-flight")}>
                <InfinityIcon /> {copy.auth.connectInfiniteFlight}
              </DropdownMenuItem>
            )}
            {INFINITE_FLIGHT_LOGIN && !providers.includes("discord") && !canDiscard && (
              <DropdownMenuItem onSelect={() => connect("discord")}>
                <DiscordIcon /> {copy.auth.connectDiscord}
              </DropdownMenuItem>
            )}
            {canDiscard && (
              <DropdownMenuItem onSelect={() => setNoticeOpen(true)}>
                <DiscordIcon /> {copy.auth.alreadyDiscord}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setThemeWithFade(isDark ? "light" : "dark", setTheme)}>
              {isDark ? <Sun /> : <Moon />}
              {isDark ? "Light mode" : "Dark mode"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : INFINITE_FLIGHT_LOGIN ? (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="h-10 gap-2 px-2 sm:px-4 bg-transparent" aria-label={copy.auth.signIn}>
              <UserRound className="h-4 w-4" />
              <span className="hidden sm:inline">{copy.auth.signIn}</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>{copy.auth.signInTitle}</DialogTitle>
            </DialogHeader>
            <ProviderButtons buttonClassName="w-full" />
          </DialogContent>
        </Dialog>
      ) : (
        <Button
          onClick={() => signInWith("discord")}
          variant="outline"
          className="h-10 gap-2 px-2 sm:px-4 bg-transparent"
          aria-label="Sign in with Discord"
        >
          <DiscordIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Sign in</span>
        </Button>
      )}

      <AlreadyDiscordNotice open={noticeOpen} onOpenChange={setNoticeOpen} />

      {authError !== null && (
        <div
          role="alert"
          className="fixed right-4 top-16 z-50 flex max-w-xs items-start gap-3 rounded-md border bg-background p-3 text-sm shadow-lg"
        >
          <p>
            Sign-in didn't complete. Please try again.
            {authError && <span className="mt-1 block break-words text-muted-foreground">{authError}</span>}
          </p>
          <button type="button" onClick={() => setAuthError(null)} className="link text-muted-foreground hover:text-foreground">
            Dismiss
          </button>
        </div>
      )}
    </>
  )
}
