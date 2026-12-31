// Run with "node --test verify.mjs" beside evaluation.json. No downloads or services.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

const data = JSON.parse(readFileSync(new URL("./evaluation.json", import.meta.url), "utf8"))
const tools = ["campaigns", "editorial", "venues", "recruitment"]
function sum(rows, property) {
  return tools.reduce((n, tool) => n + rows[tool][property], 0)
}

test("the retest and new cases are counted separately", () => {
  assert.equal(data.schema, "vision.portfolio.v1")
  assert.notEqual(data.retest.suite, data.challenge.suite)
  for (const [group, n, matches] of [
    [data.retest, 48, 42],
    [data.challenge, 16, 13],
  ]) {
    for (const tool of tools) {
      const rule = group.rules[tool],
        model = group.model[tool]
      assert.equal(rule.n, n / 4)
      assert.equal(model.n, rule.n)
      assert.equal(rule.matches, rule.n)
      assert.equal(model.matches + model.withheld + model.incorrectReleased, model.n)
    }
    assert.equal(sum(group.model, "matches"), matches)
    assert.equal(sum(group.model, "withheld"), n - matches)
    assert.equal(sum(group.model, "incorrectReleased"), 0)
  }
})

test("a hold is different from assigning the right reason", () => {
  const m = data.retest.model.campaigns
  assert.equal(m.truePositives + m.falsePositives, m.holdsProposed)
  assert.equal(m.truePositives + m.falseNegatives, m.holdsRequired)
  assert.deepEqual([m.truePositives, m.falsePositives, m.falseNegatives, m.trueNegatives], [7, 2, 0, 3])
  assert.equal(m.trueNegatives + m.truePositives - m.matches, 3)
  const e = data.challenge.model.editorial
  assert.equal(e.falseSupport, 1)
  assert.equal(e.withheld, 2)
  assert.equal(e.incorrectReleased, 0)
})

function times(ms) {
  const ordered = [...ms].sort((a, b) => a - b)
  const n = ordered.length
  return {
    median: (ordered[Math.floor((n - 1) / 2)] + ordered[Math.floor(n / 2)]) / 2,
    p95: ordered[Math.ceil(0.95 * n) - 1],
  }
}
test("recompute model and browser latency from the paired timings", () => {
  const { samples, modelMs, submitToReviewMs } = data.warmBrowser
  assert.equal(samples.length, 16)
  assert.deepEqual(times(samples.map((s) => s.specialistMs + s.reviewerMs)), modelMs)
  assert.deepEqual(times(samples.map((s) => s.submitToReviewMs)), submitToReviewMs)
  assert.ok(samples.every((s) => s.submitToReviewMs >= s.specialistMs + s.reviewerMs))
})

test("the 2026 row totals count profiles, not distinct people", () => {
  const { basketball: a, football: b } = data.publicData
  assert.equal(a.tables + b.tables, 212)
  assert.equal(a.rows + b.rows, 10118015)
  assert.equal(a.playerRows2026 + b.playerRows2026, 5504)
})

// Small, standalone version of the half-hour staffing calculation.
function staffMinutes(slots, rate) {
  if (!Number.isFinite(rate) || rate <= 0) throw new RangeError("Invalid service rate")
  return slots.reduce(
    (minutes, { arrivals, staff }) => minutes + 30 * Math.max(0, Math.ceil(arrivals / rate) - staff),
    0,
  )
}
test("spare staff in one slot cannot erase a later shortage", () => {
  const slots = [26, 33, 33, 19].map((arrivals) => ({ arrivals, staff: 3 }))
  assert.equal(staffMinutes(slots, 9), 60)
  assert.equal(staffMinutes(slots, 11), 0)
  assert.throws(() => staffMinutes(slots, 0), RangeError)
})

// Teaching example. Production also rediscovers the claim and checks scope,
// entity, edition, metric, unit, source field, date and forecast type.
function compare(draft, citation, lookup) {
  const trusted = lookup(citation.key)
  if (
    !trusted ||
    !Number.isFinite(trusted.value) ||
    citation.unit !== trusted.unit ||
    citation.value !== trusted.value
  )
    return "review"
  return draft === trusted.value ? "matches" : "conflict"
}
test("agreement between two editable fields does not establish truth", () => {
  const records = new Map([["game-a", { value: 40, unit: "points" }]])
  const lookup = (key) => records.get(key)
  const citation = { key: "game-a", value: 40, unit: "points" }
  assert.equal(compare(40, citation, lookup), "matches")
  assert.equal(compare(99, citation, lookup), "conflict")
  assert.equal(compare(999, { ...citation, value: 999 }, lookup), "review")
  assert.equal(compare(40, { ...citation, value: 999 }, lookup), "review")
  assert.equal(compare(40, { ...citation, unit: "assists" }, lookup), "review")
  assert.equal(compare(40, { ...citation, key: "missing" }, lookup), "review")
})
