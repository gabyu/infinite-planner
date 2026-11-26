import "server-only"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { parseKML } from "@/lib/kml-parser"
import { flightEnds, parseFlightName } from "@/lib/procedure-analysis"
import type { ReviewFlight } from "./summary"

// The real flight files kept on this machine (test-kml/, the committed fixtures and PROCEDURES_DIR), turned into plans
// exactly as an import does it. Development only: nothing is stored or sent anywhere.

function kmlFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith(".")) return []
    const full = join(dir, name)
    const info = statSync(full)
    if (info.isDirectory()) return kmlFiles(full)
    // A cloud drive's online-only file takes no space on disk: reading it would start a download, so leave it.
    return /\.kml$/i.test(name) && info.blocks > 0 ? [full] : []
  })
}

export function localFlights(): ReviewFlight[] {
  if (process.env.NODE_ENV !== "development") return []
  const folders = [join(process.cwd(), "test-kml"), join(process.cwd(), "scripts", "fixtures"), process.env.PROCEDURES_DIR].filter((dir): dir is string => Boolean(dir))
  return folders.flatMap(kmlFiles).flatMap((file) => {
    const kml = readFileSync(file, "utf8")
    const named = parseFlightName(file.split("/").pop()!)
    const found = named ?? flightEnds(kml)
    if (!found.origin || !found.destination) return []
    // No file name here on purpose: with one, the parser records the flight in the site's public statistics.
    const { waypoints } = parseKML(kml)
    if (waypoints.length < 2) return []
    return [{ origin: found.origin, destination: found.destination, path: waypoints.map((w) => [w.lat, w.lng, w.altitude] as [number, number, number]) }]
  })
}
