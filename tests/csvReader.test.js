const test = require("node:test");
const assert = require("node:assert/strict");
const { mkdtemp, rm, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const {
  readBusData,
  DataSourceUnavailableError
} = require("../src/utils/csvReader");
const { validateBusData } = require("../src/utils/validateBusData");

const REQUIRED_HEADER =
  "record_id,operator_name,route_name,stops,departure_times";

let fixtureDirectory;

test.before(async () => {
  fixtureDirectory = await mkdtemp(
    path.join(os.tmpdir(), "buspulse-csv-")
  );
});

test.after(async () => {
  await rm(fixtureDirectory, { recursive: true, force: true });
});

async function writeFixture(name, content) {
  const filePath = path.join(fixtureDirectory, name);
  await writeFile(filePath, content, "utf8");
  return filePath;
}

test("reports a missing CSV file as unavailable data", async () => {
  await assert.rejects(
    readBusData(path.join(fixtureDirectory, "missing.csv")),
    error =>
      error instanceof DataSourceUnavailableError &&
      error.code === "DATA_SOURCE_UNAVAILABLE"
  );
});

test("reports an empty CSV file as unavailable data", async () => {
  const filePath = await writeFixture("empty.csv", "");

  await assert.rejects(
    readBusData(filePath),
    error => error.code === "DATA_SOURCE_UNAVAILABLE"
  );
});

test("rejects CSV headers missing required columns", async () => {
  const filePath = await writeFixture(
    "missing-header.csv",
    "record_id,stops\n"
  );

  await assert.rejects(
    readBusData(filePath),
    error => error.code === "DATA_SOURCE_UNAVAILABLE"
  );
});

test("rejects CSV headers with empty or duplicate names", async () => {
  const filePath = await writeFixture(
    "invalid-header.csv",
    "record_id,operator_name,route_name,stops,departure_times,,\n"
  );

  await assert.rejects(
    readBusData(filePath),
    error => error.code === "DATA_SOURCE_UNAVAILABLE"
  );
});

test("reports malformed CSV structure as unavailable data", async () => {
  const filePath = await writeFixture(
    "malformed.csv",
    `${REQUIRED_HEADER}\nBP001,Operator,Route,Origin|Destination,"06:00`
  );

  await assert.rejects(
    readBusData(filePath),
    error => error.code === "DATA_SOURCE_UNAVAILABLE"
  );
});

test("reads CSV records and retains physical row numbers", async () => {
  const filePath = await writeFixture(
    "valid.csv",
    `${REQUIRED_HEADER}\n\nBP001,Operator,Route,Origin|Destination,06:00|08:00\n`
  );

  const records = await readBusData(filePath);

  assert.equal(records.length, 1);
  assert.equal(records[0].operator_name, "Operator");
  assert.equal(records[0].csvRowNumber, 3);
  assert.equal(Object.keys(records[0]).includes("csvRowNumber"), false);
});

test("allows operator_name and route_name columns to be absent", async () => {
  const filePath = await writeFixture(
    "optional-name-columns.csv",
    "record_id,stops,departure_times\nBP001,Origin|Destination,06:00|08:00\n"
  );

  const records = await readBusData(filePath);
  const result = validateBusData(records);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "operator_name is unavailable."
    )
  );
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "route_name is unavailable."
    )
  );
});

test("allows a missing stops column and retains its record", async () => {
  const filePath = await writeFixture(
    "missing-stops-column.csv",
    "record_id,departure_times\nBP001,06:00|08:00\n"
  );

  const records = await readBusData(filePath);
  const result = validateBusData(records);

  assert.equal(result.validRecords.length, 1);
  assert.equal(result.errors.length, 0);
  assert.ok(
    result.incompleteRecords[0].issues.includes(
      "Stops and route information not available."
    )
  );
});
