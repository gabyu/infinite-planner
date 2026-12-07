import type { ReviewAssets } from "./render"

// The fonts and the logo must be ready before the first frame: a canvas does not redraw when they arrive.
export async function loadReviewAssets(): Promise<ReviewAssets> {
  const style = getComputedStyle(document.body)
  const family = (name: string) => style.getPropertyValue(name).trim() || "sans-serif"
  const fonts = {
    display: family("--font-funnel-display"),
    body: family("--font-geist-sans"),
  }
  await Promise.all([`700 100px ${fonts.display}`, `600 100px ${fonts.display}`, `400 40px ${fonts.body}`].map((font) => document.fonts.load(font)))
  const logo = new Image()
  logo.src = "/ip_logo.svg"
  await logo.decode()
  return { logo, fonts }
}
