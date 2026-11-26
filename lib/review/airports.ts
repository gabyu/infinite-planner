import "server-only"
import { getAirportInfo } from "@/lib/airports"
import { getRunwayData } from "@/lib/runways"
import type { ReviewAirport } from "./summary"

// "Paris (Roissy-en-France, Val-d'Oise)" and "Honolulu, Oahu" read as "Paris" and "Honolulu" on screen.
const shortCity = (city: string) => city.split(/[(,]/)[0].trim()

/** The airports of a member's flights, with what the review needs. Codes missing from the dataset are left out. */
export function reviewAirports(codes: Iterable<string>): Record<string, ReviewAirport> {
  const out: Record<string, ReviewAirport> = {}
  for (const code of codes) {
    const info = getAirportInfo(code)
    const data = getRunwayData(code)
    if (!info || !data) continue
    out[info.icao] = {
      icao: info.icao,
      code: info.iata || info.icao,
      city: shortCity(info.city) || info.name,
      country: info.country,
      lat: data.lat,
      lng: data.lng,
      elevationFt: data.elevationFt ?? 0,
      runways: data.runways.map((r) => [r[0], r[1], r[2], r[3]]),
    }
  }
  return out
}
