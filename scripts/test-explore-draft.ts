// Run with `pnpm test:explore-draft`. Plain asserts: the project has no test runner.
import assert from "node:assert/strict"
import { MAX_PICKS, addPick, isChanged, movePick, removePick, toPayload, type DraftPick } from "@/lib/explore-draft"

const pick = (planId: string, note = ""): DraftPick => ({ planId, note })
const ids = (list: DraftPick[]) => list.map((p) => p.planId).join("")

const saved = [pick("a"), pick("b", "hello"), pick("c")]

assert.equal(ids(movePick(saved, 1, -1)), "bac")
assert.equal(ids(movePick(saved, 1, 1)), "acb")
assert.equal(ids(movePick(saved, 0, -1)), "abc")
assert.equal(ids(movePick(saved, 2, 1)), "abc")
assert.equal(ids(saved), "abc", "the saved list is never mutated")
// Quick clicks apply one after the other.
assert.equal(ids(movePick(movePick(saved, 2, -1), 1, -1)), "cab")

assert.equal(ids(removePick(saved, "b")), "ac")
assert.equal(ids(addPick(saved, pick("d"))), "abcd")
assert.equal(ids(addPick(saved, pick("a"))), "abc", "no duplicate")
const full = Array.from({ length: MAX_PICKS }, (_, i) => pick(String(i)))
assert.equal(addPick(full, pick("x")).length, MAX_PICKS)

assert.equal(isChanged(saved, saved), false)
assert.equal(isChanged(movePick(movePick(saved, 0, 1), 1, -1), saved), false, "moved and moved back")
assert.equal(isChanged(movePick(saved, 0, 1), saved), true)
assert.equal(isChanged(removePick(saved, "c"), saved), true)
assert.equal(isChanged([pick("a"), pick("b", "bye"), pick("c")], saved), true)
assert.equal(isChanged([pick("a"), pick("b", " hello "), pick("c")], saved), false, "outer spaces are not saved")

assert.deepEqual(toPayload([pick("a", "  hi "), pick("b", "   ")]), [
  { planId: "a", note: "hi" },
  { planId: "b", note: "" },
])

console.log("explore draft: ok")
