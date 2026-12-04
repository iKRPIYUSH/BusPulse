
const REQUIRED_FIELDS = [
  "record_id",
  "operator_name",
  "route_name",
  "stops",
  "departure_times",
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
 * Validates bus records and separates valid records from invalid ones.
 *
 * @param {Array<Object>} records - Parsed CSV records.
 * @returns {{ validRecords: Array<Object>, errors: Array<Object> }}
 */
function validateBusData(records) {
  if (!Array.isArray(records)) {
    throw new TypeError("Bus records must be provided as an array.");
  }

  const errors = [];
  const validRecords = [];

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
    const rowNumber = index + 2;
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

    // Validate the route's stops.
    const stops = String(record.stops ?? "")
      .split("|")
      .map(stop => stop.trim());

    if (stops.some(stop => !stop)) {
      issues.push("Stops contain an empty entry.");
    }

    // Validate departure times.
    const departureTimes = String(record.departure_times ?? "")
      .split("|")
      .map(time => time.trim());

    if (departureTimes.some(time => !isValidTime(time))) {
      issues.push("One or more departure times are invalid. Use HH:mm format.");
    }

    // Ensure every stop has a corresponding departure time.
    if (
      stops.length !== departureTimes.length ||
      stops.some(stop => !stop) ||
      departureTimes.some(time => !time)
    ) {
      issues.push("The number of stops and departure times must match.");
    }

    // Check chronological order when all times are valid.
    if (
      departureTimes.length > 1 &&
      departureTimes.every(isValidTime)
    ) {
      for (let i = 1; i < departureTimes.length; i++) {
        if (departureTimes[i] < departureTimes[i - 1]) {
          issues.push("Departure times must be in chronological order.");
          break;
        }
      }
    }

    // Validate operating days.
    if (
      String(record.operating_days ?? "").trim().toLowerCase() !== "daily"
    ) {
      issues.push("operating_days must be daily.");
    }

    // Validate departure time information.
    if (
      String(record.departure_time_type ?? "").trim() !==
      VALID_DEPARTURE_TIME_TYPE
    ) {
      issues.push(
        `departure_time_type must be ${VALID_DEPARTURE_TIME_TYPE}.`
      );
    }

    // Validate information source.
    if (
      !VALID_SOURCE_TYPES.includes(
        String(record.source_type ?? "").trim().toLowerCase()
      )
    ) {
      issues.push("source_type must be manager or coordinator.");
    }

    // Validate collection date.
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
    }
  });

  return { validRecords, errors };
}

module.exports = { validateBusData };
