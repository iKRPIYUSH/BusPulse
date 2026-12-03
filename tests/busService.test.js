
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  searchBuses,
  findMatchingBuses
} = require("../src/services/busService");

const referenceDate = new Date(2026, 11, 4);

function createValidRecord(overrides = {}) {
  return {
    record_id: "BP001",
    route_name: "Hazaribag to Ranchi",
    stops: "Hazaribag|Ramgarh|Patratu|Ranchi",
    departure_times: "06:00|07:00|07:45|09:00",
    operating_days: "daily",
    departure_time_type: "verified_by_operator",
    source_type: "manager",
    source_details: "Bus service manager",
    recorded_on: "2026-12-01",
    notes: "",
    ...overrides
  };
}

test("finds a bus for the complete route", () => {
  const results = findMatchingBuses(
    [createValidRecord()],
    "Hazaribag",
    "Ranchi",
    referenceDate
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].departureTime, "06:00");
  assert.equal(results[0].stops.length, 4);
});

test("finds a bus when the passenger starts at an intermediate stop", () => {
  const results = findMatchingBuses(
    [createValidRecord()],
    "Ramgarh",
    "Ranchi",
    referenceDate
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].departureTime, "07:00");

  assert.deepEqual(
    results[0].stops.map(stop => stop.name),
    ["Ramgarh", "Patratu", "Ranchi"]
  );
});

test("does not match a journey in the reverse direction", () => {
  const results = findMatchingBuses(
    [createValidRecord()],
    "Ranchi",
    "Ramgarh",
    referenceDate
  );

  assert.equal(results.length, 0);
});

test("matches locations regardless of case and extra spaces", () => {
  const results = findMatchingBuses(
    [createValidRecord()],
    "  HAZARIBAG ",
    " ranchi  ",
    referenceDate
  );

  assert.equal(results.length, 1);
});

test("returns no results when a location is not on the route", () => {
  const results = findMatchingBuses(
    [createValidRecord()],
    "Patratu",
    "Bokaro",
    referenceDate
  );

  assert.equal(results.length, 0);
});

test("matches reverse travel when a separate reverse service exists", () => {
  const reverseRecord = createValidRecord({
    record_id: "BP002",
    route_name: "Ranchi to Hazaribag",
    stops: "Ranchi|Patratu|Ramgarh|Hazaribag",
    departure_times: "10:00|11:00|11:45|12:30"
  });

  const results = findMatchingBuses(
    [createValidRecord(), reverseRecord],
    "Ranchi",
    "Hazaribag",
    referenceDate
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].recordId, "BP002");
  assert.equal(results[0].departureTime, "10:00");
});

test("rejects identical origin and destination", () => {
  assert.throws(
    () => findMatchingBuses(
      [createValidRecord()],
      "Ramgarh",
      " ramgarh ",
      referenceDate
    ),
    /must be different/
  );
});

test("searchBuses rejects an invalid travel date", async () => {
  await assert.rejects(
    searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-02-30",
      referenceDate
    }),
    /valid YYYY-MM-DD date/
  );
});

test("searchBuses rejects a past travel date", async () => {
  await assert.rejects(
    searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-12-03",
      referenceDate
    }),
    /cannot be in the past/
  );
});

test("searchBuses rejects missing origin or destination", async () => {
  await assert.rejects(
    searchBuses({
      from: "",
      to: "Ranchi",
      travelDate: "2026-12-04",
      referenceDate
    }),
    /Origin and destination are required/
  );
});
