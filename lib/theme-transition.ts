import { flushSync } from "react-dom"

let latest = 0

/** Switches theme with a cross-fade (duration in globals.css, under .theme-fade).
 *  Instant in browsers without View Transitions and for reduced motion. */
export function setThemeWithFade(theme: "light" | "dark", setTheme: (theme: string) => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTheme(theme)
    return
  }
  const root = document.documentElement
  const run = ++latest
  root.classList.add("theme-fade")
  const transition = document.startViewTransition(() => {
    flushSync(() => setTheme(theme))
    // next-themes sets the class in an effect: set it here so the new snapshot always has it.
    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme
  })
  transition.finished.finally(() => {
    if (run === latest) root.classList.remove("theme-fade")
  })
}
