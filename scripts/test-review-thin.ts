// pnpm test:review-thin
import assert from "node:assert/strict"
import { thinForReview } from "@/lib/review/thin"
import { distanceNm, type LatLngAlt } from "@/lib/review/summary"

// A flight along the equator: a point about every 2 NM, 6000 NM long.
const long: LatLngAlt[] = Array.from({ length: 3000 }, (_, i) => [0, i / 30, 30000])
const thinned = thinForReview(long, 80, 40)
assert.deepEqual(thinned[0], long[0])
assert.deepEqual(thinned[thinned.length - 1], [0, Math.round(long[long.length - 1][1] * 1e4) / 1e4, 30000])
assert.ok(thinned.length < 400, `kept ${thinned.length}`)

// Everything within 80 NM of either end is kept, point for point.
const near = (from: LatLngAlt) => long.filter((p) => distanceNm(from, p) <= 80)
for (const end of [long[0], long[long.length - 1]]) for (const p of near(end)) assert.ok(thinned.some((q) => q[0] === p[0] && q[1] === Math.round(p[1] * 1e4) / 1e4), "a point near an airport was lost")

// In between, no gap is longer than the step (plus one source point).
for (let i = 1; i < thinned.length; i++) assert.ok(distanceNm(thinned[i - 1], thinned[i]) <= 40 + 3, "a gap is too long")

// Coordinates are rounded to 4 decimals and altitudes to whole feet.
const rounded = thinForReview([[48.123456789, 2.987654321, 1234.6], [49, 3, 0]], 80, 40)
assert.deepEqual(rounded, [[48.1235, 2.9877, 1235], [49, 3, 0]])

// Short paths come back whole, and a lone point is not a path.
assert.equal(thinForReview([[0, 0, 0], [0, 1, 0]], 80, 40).length, 2)
assert.deepEqual(thinForReview([[0, 0, 0]], 80, 40), [])

console.log("review thinning: all checks passed.")
