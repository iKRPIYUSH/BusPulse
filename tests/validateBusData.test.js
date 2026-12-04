
const test = require("node:test");
const assert = require("node:assert/strict");

const { validateBusData } = require("../src/utils/validateBusData");

// A reusable valid record for testing.
function createValidRecord(overrides = {}) {
  return {
    record_id: "BP001",
    operator_name: "Test Bus Operator",
    route_name: "Hazaribag to Ranchi",
    stops: "Hazaribag|Ramgarh|Ranchi",
    departure_times: "06:00|07:00|09:00",
    operating_days: "daily",
    departure_time_type: "verified_by_operator",
    source_type: "manager",
    source_details: "Bus service manager",
    recorded_on: "2026-12-01",
    notes: "",
    ...overrides
  };
}

test("accepts a valid bus record", () => {
  const result = validateBusData([createValidRecord()]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with a non-empty operator_name", () => {
  const result = validateBusData([
    createValidRecord({ operator_name: "Test Bus Operator" })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("keeps a record with unavailable optional information", () => {
  const record = createValidRecord({
    departure_times: "06:00||09:00",
    operating_days: "",
    departure_time_type: "",
    source_type: "",
    source_details: "",
    recorded_on: ""
  });
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Departure time is unavailable for stop: Ramgarh."
    )
  );
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "departure_time_type is unavailable."
    )
  );
});

test("keeps a record when optional fields are absent", () => {
  const record = createValidRecord({ departure_times: "" });

  for (const field of [
    "operating_days",
    "departure_time_type",
    "source_type",
    "source_details",
    "recorded_on"
  ]) {
    delete record[field];
  }

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Departure time is unavailable for stop: Hazaribag."
    )
  );
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "recorded_on is unavailable."
    )
  );
});

test("accepts a record with a missing operator_name", () => {
  const record = createValidRecord();
  delete record.operator_name;
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with an empty operator_name", () => {
  const result = validateBusData([
    createValidRecord({ operator_name: "" })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with a whitespace-only operator_name", () => {
  const result = validateBusData([
    createValidRecord({ operator_name: "   " })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with a missing route_name", () => {
  const record = createValidRecord();
  delete record.route_name;
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with an empty route_name", () => {
  const result = validateBusData([
    createValidRecord({ route_name: "" })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record with a whitespace-only route_name", () => {
  const result = validateBusData([
    createValidRecord({ route_name: "   " })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("accepts a record missing both operator_name and route_name", () => {
  const record = createValidRecord();
  delete record.operator_name;
  delete record.route_name;
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
});

test("rejects a record with a missing required field", () => {
  const record = createValidRecord({ record_id: "" });
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.some(issue =>
      issue.includes("record_id")
    )
  );
});

test("retains a record with completely missing stops as incomplete", () => {
  const record = createValidRecord({
    departure_times: "06:00|07:00|09:00"
  });
  delete record.stops;

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Stops and route information not available."
    )
  );
});

test("retains a record with an empty stops value as incomplete", () => {
  const result = validateBusData([
    createValidRecord({ stops: "" })
  ]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Stops and route information not available."
    )
  );
});

test("retains partial stops and preserves their timing positions", () => {
  const record = createValidRecord({
    stops: "Hazaribag||Patratu|Ranchi",
    departure_times: "06:00|07:05||09:00"
  });
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "One or more stop names are unavailable."
    )
  );
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Departure time is unavailable for stop: Patratu."
    )
  );
});

test("rejects a non-string stops value as structurally invalid", () => {
  const result = validateBusData([
    createValidRecord({ stops: ["Hazaribag", "Ranchi"] })
  ]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.includes(
      "stops must be a pipe-delimited string."
    )
  );
});

test("rejects duplicate record IDs", () => {
  const records = [
    createValidRecord(),
    createValidRecord({ route_name: "Another route" })
  ];

  const result = validateBusData(records);

  assert.equal(result.validRecords.length, 0);
  assert.equal(result.errors.length, 2);
  assert.ok(
    result.errors.every(error =>
      error.issues.some(issue => issue.includes("Duplicate record_id"))
    )
  );
});

test("rejects invalid departure times", () => {
  const record = createValidRecord({
    departure_times: "06:00|25:70|09:00"
  });

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.some(issue =>
      issue.includes("departure times are invalid")
    )
  );
});

test("rejects mismatched stop and departure time counts", () => {
  const record = createValidRecord({
    stops: "Hazaribag|Ramgarh|Ranchi",
    departure_times: "06:00|07:00"
  });

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.some(issue =>
      issue.includes("number of stops and departure times must match")
    )
  );
});

test("checks chronological order among available departure times", () => {
  const record = createValidRecord({
    departure_times: "06:00||05:00"
  });
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.includes(
      "Departure times must be in chronological order."
    )
  );
});

test("treats a stop sequence with no known names as unavailable", () => {
  const record = createValidRecord({
    stops: "||",
    departure_times: "06:00||09:00"
  });
  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Stops and route information not available."
    )
  );
});

test("rejects invalid collection dates", () => {
  const record = createValidRecord({
    recorded_on: "2026-02-30"
  });

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.some(issue =>
      issue.includes("valid YYYY-MM-DD date")
    )
  );
});

test("rejects an unsupported source type", () => {
  const record = createValidRecord({
    source_type: "passenger"
  });

  const result = validateBusData([record]);

  assert.equal(result.validRecords.length, 0);
  assert.ok(
    result.errors[0].issues.some(issue =>
      issue.includes("source_type must be manager or coordinator")
    )
  );
});

test("keeps valid records when another record is invalid", () => {
  const records = [
    createValidRecord(),
    createValidRecord({
      record_id: "BP002",
      departure_times: "invalid"
    })
  ];

  const result = validateBusData(records);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].rowNumber, 3);
});

test("returns empty arrays for an empty dataset", () => {
  const result = validateBusData([]);

  assert.deepEqual(result, {
    validRecords: [],
    errors: [],
    incompleteRecords: []
  });
});

test("rejects non-array input", () => {
  assert.throws(
    () => validateBusData(null),
    /must be provided as an array/
  );
});
