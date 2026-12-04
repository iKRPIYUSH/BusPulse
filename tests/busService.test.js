
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  searchBuses,
  findMatchingBuses
} = require("../src/services/busService");
const csvReader = require("../src/utils/csvReader");

const referenceDate = new Date(2026, 11, 4);

function createValidRecord(overrides = {}) {
  return {
    record_id: "BP001",
    operator_name: "Test Bus Operator",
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

test("keeps missing timings aligned with their stops", () => {
  const record = createValidRecord({
    departure_times: "06:00|07:05||09:00"
  });
  const [result] = findMatchingBuses(
    [record],
    "Hazaribag",
    "Ranchi",
    referenceDate
  );

  assert.equal(result.departureTime, "06:00");
  assert.equal(result.departureTimeStatus, "available");
  assert.deepEqual(
    result.stops.map(stop => [stop.name, stop.departureTime]),
    [
      ["Hazaribag", "06:00"],
      ["Ramgarh", "07:05"],
      ["Patratu", null],
      ["Ranchi", "09:00"]
    ]
  );
});

test("matches partial routes using known stops and preserves timing positions", async () => {
  const originalReadBusData = csvReader.readBusData;
  const record = createValidRecord({
    stops: "Hazaribag||Patratu|Ranchi",
    departure_times: "06:00|07:05||09:00"
  });

  csvReader.readBusData = async () => [record];

  try {
    const response = await searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-12-04",
      referenceDate
    });

    assert.deepEqual(
      response.results[0].stops.map(stop => [stop.name, stop.departureTime]),
      [
        ["Hazaribag", "06:00"],
        [null, "07:05"],
        ["Patratu", null],
        ["Ranchi", "09:00"]
      ]
    );
    assert.equal(response.results[0].isIncomplete, true);
    assert.deepEqual(response.dataWarnings, []);
    assert.equal(
      findMatchingBuses([record], "Ramgarh", "Ranchi", referenceDate).length,
      0
    );
  } finally {
    csvReader.readBusData = originalReadBusData;
  }
});

test("retains records without stops but never returns them as route matches", async () => {
  const originalReadBusData = csvReader.readBusData;
  const noStopsRecord = createValidRecord({
    record_id: "BP002",
    stops: ""
  });
  const missingStopsRecord = createValidRecord({
    record_id: "BP003",
    departure_times: "06:00|09:00"
  });
  delete missingStopsRecord.stops;
  csvReader.readBusData = async () => [
    noStopsRecord,
    missingStopsRecord
  ];

  try {
    const response = await searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-12-04",
      referenceDate
    });

    assert.deepEqual(response.results, []);
    assert.deepEqual(response.dataWarnings, []);
  } finally {
    csvReader.readBusData = originalReadBusData;
  }
});

test("returns incomplete matches and excludes invalid records", async () => {
  const originalReadBusData = csvReader.readBusData;
  const incompleteRecord = createValidRecord({
    departure_times: "|07:05|07:45|09:00",
    operating_days: "",
    departure_time_type: "",
    source_type: "",
    source_details: "",
    recorded_on: ""
  });
  const invalidRecord = createValidRecord({
    record_id: "BP002",
    stops: []
  });

  csvReader.readBusData = async () => [
    incompleteRecord,
    invalidRecord
  ];

  try {
    const response = await searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-12-04",
      referenceDate
    });

    assert.equal(response.results.length, 1);
    assert.equal(response.results[0].isIncomplete, true);
    assert.equal(response.results[0].departureTime, null);
    assert.equal(response.results[0].departureTimeType, null);
    assert.equal(response.results[0].sourceType, null);
    assert.equal(response.results[0].recordedOn, null);
    assert.equal(response.results[0].ageInDays, null);
    assert.equal(response.dataWarnings.length, 1);
    assert.equal(response.dataWarnings[0].rowNumber, 3);
    assert.equal(response.dataWarnings[0].recordId, "BP002");
  } finally {
    csvReader.readBusData = originalReadBusData;
  }
});

test("matches a service when operator_name and route_name are absent", async () => {
  const originalReadBusData = csvReader.readBusData;
  const record = createValidRecord();
  delete record.operator_name;
  delete record.route_name;
  csvReader.readBusData = async () => [record];

  try {
    const response = await searchBuses({
      from: "Hazaribag",
      to: "Ranchi",
      travelDate: "2026-12-04",
      referenceDate
    });

    assert.equal(response.results.length, 1);
    assert.equal(response.results[0].recordId, "BP001");
    assert.equal(response.results[0].operator_name, undefined);
    assert.equal(response.results[0].routeName, undefined);
    assert.equal(response.results[0].isIncomplete, true);
    assert.equal(response.dataWarnings.length, 0);
  } finally {
    csvReader.readBusData = originalReadBusData;
  }
});

test("returns no matches without treating valid data as unavailable", async () => {
  const originalReadBusData = csvReader.readBusData;
  csvReader.readBusData = async () => [createValidRecord()];

  try {
    const response = await searchBuses({
      from: "Bokaro",
      to: "Dhanbad",
      travelDate: "2026-12-04",
      referenceDate
    });

    assert.deepEqual(response.results, []);
    assert.deepEqual(response.dataWarnings, []);
  } finally {
    csvReader.readBusData = originalReadBusData;
  }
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
