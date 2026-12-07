import { distanceNm, type LatLngAlt } from "./summary"

/**
 * What the review needs of a saved plan: every point near both airports (the close-ups follow the real departure and
 * arrival), one point every `cruiseStepNm` in between (a world map cannot tell more), coordinates to 4 decimals (about
 * 10 m) and whole feet. Keeps what a member's browser downloads small.
 */
export function thinForReview(path: LatLngAlt[], nearNm = 80, cruiseStepNm = 40): LatLngAlt[] {
  if (path.length < 2) return []
  const along = [0]
  for (let i = 1; i < path.length; i++) along.push(along[i - 1] + distanceNm(path[i - 1], path[i]))
  const total = along[along.length - 1]

  const out: LatLngAlt[] = []
  let lastKept = -Infinity
  path.forEach((point, i) => {
    const isEnd = i === 0 || i === path.length - 1
    const nearAirport = along[i] <= nearNm || total - along[i] <= nearNm
    if (isEnd || nearAirport || along[i] - lastKept >= cruiseStepNm) {
      out.push([Math.round(point[0] * 1e4) / 1e4, Math.round(point[1] * 1e4) / 1e4, Math.round(point[2])])
      lastKept = along[i]
    }
  })
  return out
}
