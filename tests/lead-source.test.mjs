import test from "node:test";
import assert from "node:assert/strict";
import { isLeadSource, LEAD_SOURCE_OPTIONS } from "../src/lib/opportunities/lead-source.js";

test("only the two manually selected lead sources are accepted", () => {
  assert.deepEqual(LEAD_SOURCE_OPTIONS.map(({ value }) => value), ["SELF_GENERATED", "COMPANY"]);
  assert.equal(isLeadSource("SELF_GENERATED"), true);
  assert.equal(isLeadSource("COMPANY"), true);
  for (const value of ["", null, "SERVICETITAN", "COMPANY_GENERATED"]) {
    assert.equal(isLeadSource(value), false);
  }
});
