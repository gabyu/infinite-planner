import type { MetadataRoute } from "next"
import { LIBRARY_PATH } from "@/lib/brand"
import { getLibraryLaunched } from "@/lib/library"
import { PAGES, absoluteUrl } from "@/lib/seo"

// The site's own indexable pages. The library (Explore, plans, pilots) is for signed-in members only and is never
// listed here, launched or not.
// The Explore chapter of the help is a public page, listed only once the library is open.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const launched = await getLibraryLaunched().catch(() => false)
  const paths = Object.values(PAGES)
    .filter((page) => page.indexable && !page.path.startsWith(LIBRARY_PATH))
    .map((page) => page.path as string)
  if (launched) paths.push(PAGES["help/explore"].path)
  return paths.map((path) => ({ url: absoluteUrl(path) }))
}
