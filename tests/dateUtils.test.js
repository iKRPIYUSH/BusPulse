
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseDate,
  getLocalDateString,
  isTodayOrFuture,
  getDaysSince
} = require("../src/utils/dateUtils");

const referenceDate = new Date(2026, 11, 4);

test("parseDate accepts a valid date", () => {
  assert.notEqual(parseDate("2026-12-04"), null);
});

test("parseDate rejects an invalid calendar date", () => {
  assert.equal(parseDate("2026-02-30"), null);
});

test("parseDate rejects an incorrectly formatted date", () => {
  assert.equal(parseDate("04-12-2026"), null);
});

test("parseDate rejects non-string input", () => {
  assert.equal(parseDate(20261204), null);
});

test("getLocalDateString returns the local date in YYYY-MM-DD format", () => {
  assert.equal(
    getLocalDateString(referenceDate),
    "2026-12-04"
  );
});

test("isTodayOrFuture accepts today's date", () => {
  assert.equal(
    isTodayOrFuture("2026-12-04", referenceDate),
    true
  );
});

test("isTodayOrFuture accepts a future date", () => {
  assert.equal(
    isTodayOrFuture("2026-12-10", referenceDate),
    true
  );
});

test("isTodayOrFuture rejects a past date", () => {
  assert.equal(
    isTodayOrFuture("2026-12-03", referenceDate),
    false
  );
});

test("isTodayOrFuture rejects an invalid date", () => {
  assert.equal(
    isTodayOrFuture("2026-02-30", referenceDate),
    false
  );
});

test("getDaysSince calculates the age of a record", () => {
  assert.equal(
    getDaysSince("2026-12-01", referenceDate),
    3
  );
});

test("getDaysSince rejects an invalid recorded date", () => {
  assert.throws(
    () => getDaysSince("2026-02-30", referenceDate),
    /valid YYYY-MM-DD date/
  );
});
