// Run with `pnpm test:plan-save`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { findSamePlan, nextAutosave, sendWithRetry, settleWithin } from "@/lib/flight-plan-save"

const columns = {
  status: "exported",
  flight_number: "AA1826",
  origin_airport: "KPHL",
  destination_airport: "KSFO",
  includes_branding: false,
  flight_time_minutes: 330,
  waypoints: [
    { name: "KPHL", lat: 39.87, lng: -75.24, altitude: 0 },
    { name: "KSFO", lat: 37.62, lng: -122.37, altitude: 0 },
  ],
}
// jsonb gives object keys back in its own order.
const stored = {
  id: "a",
  ...columns,
  waypoints: columns.waypoints.map(({ name, lat, lng, altitude }) => ({ lat, lng, name, altitude })),
}

async function main() {
  // What the autosave has to do.
  const page = { current: "v2", saved: "v1", exported: null, savedStatus: "draft" as const }
  assert.equal(nextAutosave(page), "draft")
  assert.equal(nextAutosave({ ...page, saved: "v2" }), null)
  // Downloaded, but the save was never confirmed: finish the export, never write a draft next to it.
  assert.equal(nextAutosave({ ...page, exported: "v2" }), "exported")
  assert.equal(nextAutosave({ ...page, saved: null, savedStatus: null, exported: "v2" }), "exported")
  // Even when a draft already holds the same content.
  assert.equal(nextAutosave({ ...page, saved: "v2", exported: "v2" }), "exported")
  // Confirmed: nothing left to do.
  assert.equal(nextAutosave({ current: "v2", saved: "v2", exported: "v2", savedStatus: "exported" }), null)
  // Edited after the export: a new draft.
  assert.equal(nextAutosave({ current: "v3", saved: "v1", exported: "v2", savedStatus: "draft" }), "draft")

  // A retried save finds the row the first attempt wrote.
  assert.equal(findSamePlan([stored], columns)?.id, "a")
  // Anything different is another plan.
  assert.equal(findSamePlan([{ ...stored, status: "draft" }], columns), null)
  assert.equal(findSamePlan([{ ...stored, flight_number: "AA1" }], columns), null)
  assert.equal(findSamePlan([{ ...stored, waypoints: stored.waypoints.slice(1) }], columns), null)
  assert.equal(
    findSamePlan([{ ...stored, waypoints: [stored.waypoints[0], { ...stored.waypoints[1], altitude: 100 }] }], columns),
    null,
  )
  assert.equal(findSamePlan([], columns), null)

  // A request that gets an answer is sent once, whatever the answer says.
  {
    const calls: boolean[] = []
    const result = await sendWithRetry(async (retry) => (calls.push(retry), "500"), 0)
    assert.equal(result, "500")
    assert.deepEqual(calls, [false])
  }
  // A request that dies is sent once more, marked as a retry.
  {
    const calls: boolean[] = []
    const result = await sendWithRetry(async (retry) => {
      calls.push(retry)
      if (!retry) throw new TypeError("Load failed")
      return "ok"
    }, 0)
    assert.equal(result, "ok")
    assert.deepEqual(calls, [false, true])
  }
  // Dying twice is reported to the caller, with no third attempt.
  {
    let calls = 0
    await assert.rejects(
      sendWithRetry(async () => {
        calls++
        throw new TypeError("Load failed")
      }, 0),
    )
    assert.equal(calls, 2)
  }

  // The download waits for the save, but not forever, and a failed save doesn't stop it.
  {
    let saved = false
    await settleWithin(new Promise<void>((resolve) => setTimeout(() => ((saved = true), resolve()), 5)), 1000)
    assert.equal(saved, true)
    const started = Date.now()
    await settleWithin(new Promise(() => {}), 20)
    assert.ok(Date.now() - started >= 15)
    await settleWithin(Promise.reject(new Error("no")), 1000)
  }

  console.log("plan-save: all tests passed")
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
