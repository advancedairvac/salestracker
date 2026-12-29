import test from "node:test";
import assert from "node:assert/strict";
import { getFollowUpDateTime, isValidFollowUpTime } from "../src/lib/date/follow-up-time.js";
import { getStandardFollowUps } from "../src/lib/opportunities/follow-up-schedule.js";
import { parseManualFollowUpDate } from "../src/lib/opportunities/date-helpers.js";

test("manual time uses Pacific daylight and standard offsets", () => {
  assert.equal(parseManualFollowUpDate("2026-12-30", "09:00").toISOString(), "2026-12-30T17:00:00.000Z");
  assert.equal(parseManualFollowUpDate("2027-07-01", "09:00").toISOString(), "2027-07-01T16:00:00.000Z");
  assert.equal(parseManualFollowUpDate("2026-12-30").toISOString(), "2026-12-30T15:30:00.000Z");
});
test("invalid times, dates and DST gaps are rejected", () => {
  for (const time of ["25:00", "9:00", "12:60", "", null]) assert.equal(isValidFollowUpTime(time), false);
  assert.equal(getFollowUpDateTime("2027-03-14", "02:30"), null);
  assert.equal(getFollowUpDateTime("2027-02-30", "09:00"), null);
});
test("standard schedules apply the selected time to all five dates", () => {
  const items = getStandardFollowUps(new Date("2027-01-31T00:00:00Z"), "09:00");
  assert.equal(items.length, 5);
  assert.deepEqual(items.map(x => x.dueAt.toISOString()), [
    "2027-02-01T17:00:00.000Z", "2027-02-01T17:00:00.000Z",
    "2027-02-07T17:00:00.000Z", "2027-02-14T17:00:00.000Z",
    "2027-02-28T17:00:00.000Z",
  ]);
});
