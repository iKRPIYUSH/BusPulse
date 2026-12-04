const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

const csvReader = require("../src/utils/csvReader");
const app = require("../src/app");

const today = new Date().toISOString().slice(0, 10);
const originalReadBusData = csvReader.readBusData;
let server;
let baseUrl;

function createRecord(overrides = {}) {
  return {
    record_id: "BP001",
    operator_name: "Test Bus Operator",
    route_name: "Hazaribag to Ranchi",
    stops: "Hazaribag|Ramgarh|Ranchi",
    departure_times: "06:00|07:00|09:00",
    operating_days: "daily",
    departure_time_type: "verified_by_operator",
    source_type: "manager",
    source_details: "Test source details",
    recorded_on: today,
    notes: "",
    ...overrides
  };
}

async function search(from, to) {
  const query = new URLSearchParams({ from, to, date: today });
  return fetch(`${baseUrl}/api/buses/search?${query}`);
}

test.before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  csvReader.readBusData = originalReadBusData;
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

test("returns HTTP 200 with an empty result for a valid non-match", async () => {
  csvReader.readBusData = async () => [createRecord()];

  const response = await search("Bokaro", "Dhanbad");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body.results, []);
  assert.deepEqual(body.dataWarnings, []);
});

test("returns incomplete results and warnings for excluded rows", async () => {
  csvReader.readBusData = async () => [
    createRecord({
      departure_times: "|07:00|09:00",
      departure_time_type: "",
      operating_days: "",
      source_type: "",
      source_details: "",
      recorded_on: ""
    }),
    createRecord({
      record_id: "BP002",
      stops: []
    })
  ];

  const response = await search("Hazaribag", "Ranchi");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.results.length, 1);
  assert.equal(body.results[0].isIncomplete, true);
  assert.equal(body.results[0].departureTime, null);
  assert.equal(body.results[0].departureTimeStatus, "unavailable");
  assert.equal(body.results[0].departureTimeType, null);
  assert.equal(body.results[0].stops[1].departureTime, "07:00");
  assert.equal(body.dataWarnings.length, 1);
  assert.equal(body.dataWarnings[0].recordId, "BP002");
});

test("returns HTTP 400 for invalid passenger input", async () => {
  const query = new URLSearchParams({
    from: "Hazaribag",
    to: "Ranchi",
    date: "invalid"
  });
  const response = await fetch(
    `${baseUrl}/api/buses/search?${query}`
  );
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.error, /valid YYYY-MM-DD date/);
});

test("returns a safe HTTP 500 response when data is unavailable", async () => {
  csvReader.readBusData = async () => {
    throw new csvReader.DataSourceUnavailableError(
      new Error("C:\\private\\data.csv")
    );
  };

  const response = await search("Hazaribag", "Ranchi");
  const body = await response.json();

  assert.equal(response.status, 500);
  assert.equal(body.code, "DATA_SOURCE_UNAVAILABLE");
  assert.equal(body.error, "Bus data is currently unavailable.");
  assert.doesNotMatch(JSON.stringify(body), /private|data\.csv/);
});
