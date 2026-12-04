
const REQUIRED_FIELDS = ["record_id"];

const OPTIONAL_METADATA_FIELDS = [
  "operator_name",
  "route_name",
  "operating_days",
  "departure_time_type",
  "source_type",
  "source_details",
  "recorded_on"
];

const VALID_SOURCE_TYPES = ["manager", "coordinator"];

const VALID_DEPARTURE_TIME_TYPE = "verified_by_operator";

/**
 * Checks whether a value is a valid calendar date in YYYY-MM-DD format.
 */
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

/**
 * Checks whether a time follows the 24-hour HH:mm format.
 */
function isValidTime(value) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/**
 * Preserves each stop's timing position and represents missing times as null.
 */
function parseStopDepartureTimes(value, stopCount) {
  if (typeof value !== "string" || !value.trim()) {
    return Array.from({ length: stopCount }, () => null);
  }

  return value.split("|").map(time => time.trim() || null);
}

/**
 * Validates bus records and separates valid records from invalid ones.
 *
 * @param {Array<Object>} records - Parsed CSV records.
 * @returns {{
 *   validRecords: Array<Object>,
 *   errors: Array<Object>,
 *   incompleteRecords: Array<Object>
 * }}
 */
function validateBusData(records) {
  if (!Array.isArray(records)) {
    throw new TypeError("Bus records must be provided as an array.");
  }

  const errors = [];
  const validRecords = [];
  const incompleteRecords = [];

  // Identify duplicate record IDs before validating individual records.
  const recordIdCounts = new Map();

  for (const record of records) {
    const recordId = String(record?.record_id ?? "").trim();

    if (recordId) {
      const normalizedId = recordId.toLowerCase();

      recordIdCounts.set(
        normalizedId,
        (recordIdCounts.get(normalizedId) || 0) + 1
      );
    }
  }

  records.forEach((record, index) => {
    const rowNumber = Number.isInteger(record?.csvRowNumber)
      ? record.csvRowNumber
      : index + 2;
    const issues = [];

    if (!record || typeof record !== "object" || Array.isArray(record)) {
      errors.push({
        rowNumber,
        recordId: null,
        issues: ["Invalid record format."]
      });
      return;
    }

    // Check required fields.
    for (const field of REQUIRED_FIELDS) {
      if (
        !Object.hasOwn(record, field) ||
        typeof record[field] !== "string" ||
        !record[field].trim()
      ) {
        issues.push(`Missing or empty required field: ${field}`);
      }
    }

    // Validate record ID uniqueness.
    const recordId = String(record.record_id ?? "").trim();

    if (
      recordId &&
      recordIdCounts.get(recordId.toLowerCase()) > 1
    ) {
      issues.push(`Duplicate record_id: ${recordId}`);
    }

    // Keep empty stop positions as unknowns so timings remain aligned.
    let stops = [];

    if (record.stops != null && typeof record.stops !== "string") {
      issues.push("stops must be a pipe-delimited string.");
    } else if (typeof record.stops === "string" && record.stops.trim()) {
      const stopEntries = record.stops
        .split("|")
        .map(stop => stop.trim());

      if (stopEntries.some(Boolean)) {
        stops = stopEntries;
      }
    }

    const departureTimeValue =
      typeof record.departure_times === "string"
        ? record.departure_times
        : "";
    const departureTimes = parseStopDepartureTimes(
      departureTimeValue,
      stops.length
    );

    if (
      departureTimes.some(
        time => time !== null && !isValidTime(time)
      )
    ) {
      issues.push("One or more departure times are invalid. Use HH:mm format.");
    }

    if (
      stops.length > 0 &&
      departureTimeValue.trim() &&
      stops.length !== departureTimes.length
    ) {
      issues.push("The number of stops and departure times must match.");
    }

    const availableDepartureTimes = departureTimes.filter(
      time => time !== null && isValidTime(time)
    );

    for (let i = 1; i < availableDepartureTimes.length; i++) {
      if (availableDepartureTimes[i] < availableDepartureTimes[i - 1]) {
        issues.push("Departure times must be in chronological order.");
        break;
      }
    }

    const completenessIssues = [];

    if (stops.length === 0) {
      completenessIssues.push(
        "Stops and route information not available."
      );
    } else if (stops.some(stop => !stop)) {
      completenessIssues.push("One or more stop names are unavailable.");
    }

    for (const field of OPTIONAL_METADATA_FIELDS) {
      const value = typeof record[field] === "string"
        ? record[field].trim()
        : "";

      if (!value) {
        completenessIssues.push(`${field} is unavailable.`);
      }
    }

    departureTimes.forEach((time, stopIndex) => {
      if (time === null && stops[stopIndex]) {
        completenessIssues.push(
          `Departure time is unavailable for stop: ${stops[stopIndex]}.`
        );
      }
    });

    const operatingDays = String(record.operating_days ?? "").trim();

    if (
      operatingDays &&
      operatingDays.toLowerCase() !== "daily"
    ) {
      issues.push("operating_days must be daily.");
    }

    const departureTimeType = String(
      record.departure_time_type ?? ""
    ).trim();

    if (
      departureTimeType &&
      departureTimeType !== VALID_DEPARTURE_TIME_TYPE
    ) {
      issues.push(
        `departure_time_type must be ${VALID_DEPARTURE_TIME_TYPE}.`
      );
    }

    const sourceType = String(record.source_type ?? "")
      .trim()
      .toLowerCase();

    if (sourceType && !VALID_SOURCE_TYPES.includes(sourceType)) {
      issues.push("source_type must be manager or coordinator.");
    }

    const recordedOn = String(record.recorded_on ?? "").trim();

    if (recordedOn && !isValidDate(recordedOn)) {
      issues.push("recorded_on must be a valid YYYY-MM-DD date.");
    }

    // Separate valid records from invalid records.
    if (issues.length > 0) {
      errors.push({
        rowNumber,
        recordId: recordId || null,
        issues
      });
    } else {
      validRecords.push(record);

      if (completenessIssues.length > 0) {
        incompleteRecords.push({
          rowNumber,
          recordId: recordId || null,
          issues: completenessIssues
        });
      }
    }
  });

  return { validRecords, errors, incompleteRecords };
}

module.exports = {
  validateBusData,
  parseStopDepartureTimes
};
