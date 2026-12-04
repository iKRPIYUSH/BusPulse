
const csvReader = require("../utils/csvReader");
const {
  validateBusData,
  parseStopDepartureTimes
} = require("../utils/validateBusData");
const { normalizeLocation } = require("../utils/normalizeLocation");
const {
  parseDate,
  isTodayOrFuture,
  getDaysSince
} = require("../utils/dateUtils");

/**
 * Finds matching services within an array of valid bus records.
 *
 * @param {Array<Object>} records
 * @param {string} from
 * @param {string} to
 * @param {Date} referenceDate
 * @returns {Array<Object>}
 */
function findMatchingBuses(records, from, to, referenceDate = new Date()) {
  const normalizedFrom = normalizeLocation(from);
  const normalizedTo = normalizeLocation(to);

  if (normalizedFrom === normalizedTo) {
    throw new TypeError("Origin and destination must be different.");
  }

  const results = [];

  for (const record of records) {
    if (typeof record.stops !== "string" || !record.stops.trim()) {
      continue;
    }

    const stops = record.stops.split("|").map(stop => stop.trim());

    if (!stops.some(Boolean)) {
      continue;
    }

    const departureTimes = parseStopDepartureTimes(
      record.departure_times,
      stops.length
    );

    const originIndex = stops.findIndex(
      stop => stop && normalizeLocation(stop) === normalizedFrom
    );

    if (originIndex === -1) {
      continue;
    }

    const destinationIndex = stops.findIndex(
      (stop, index) =>
        index > originIndex &&
        stop &&
        normalizeLocation(stop) === normalizedTo
    );

    if (destinationIndex === -1) {
      continue;
    }

    const journeyStops = stops
      .slice(originIndex, destinationIndex + 1)
      .map((stop, index) => {
        const departureTime =
          departureTimes[originIndex + index] ?? null;

        return {
          name: stop || null,
          departureTime,
          departureTimeStatus: departureTime === null
            ? "unavailable"
            : "available"
        };
      });

    const departureTime = departureTimes[originIndex] ?? null;

    results.push({
      recordId: record.record_id,
      operator_name: record.operator_name,
      routeName: record.route_name,
      origin: stops[originIndex],
      destination: stops[destinationIndex],
      departureTime,
      departureTimeStatus: departureTime === null
        ? "unavailable"
        : "available",
      stops: journeyStops,
      operatingDays: record.operating_days || null,
      departureTimeType: record.departure_time_type || null,
      sourceType: record.source_type || null,
      sourceDetails: record.source_details || null,
      recordedOn: record.recorded_on || null,
      ageInDays: record.recorded_on
        ? getDaysSince(record.recorded_on, referenceDate)
        : null,
      notes: record.notes
    });
  }

  return results;
}

/**
 * Searches for bus services between two locations.
 *
 * @param {Object} options
 * @param {string} options.from
 * @param {string} options.to
 * @param {string} options.travelDate
 * @param {Date} [options.referenceDate]
 * @returns {Promise<Object>}
 */
async function searchBuses({
  from,
  to,
  travelDate,
  referenceDate = new Date()
}) {
  if (
    typeof from !== "string" ||
    !from.trim() ||
    typeof to !== "string" ||
    !to.trim()
  ) {
    throw new TypeError("Origin and destination are required.");
  }

  if (typeof travelDate !== "string" || !parseDate(travelDate)) {
    throw new TypeError("Travel date must be a valid YYYY-MM-DD date.");
  }

  if (!isTodayOrFuture(travelDate, referenceDate)) {
    throw new RangeError("Travel date cannot be in the past.");
  }

  const records = await csvReader.readBusData();
  const { validRecords, errors, incompleteRecords } =
    validateBusData(records);

  const incompleteByRecordId = new Map(
    incompleteRecords.map(record => [record.recordId, record.issues])
  );
  const results = findMatchingBuses(
    validRecords,
    from,
    to,
    referenceDate
  ).map(result => {
    const incompleteWarnings =
      incompleteByRecordId.get(result.recordId) || [];

    return {
      ...result,
      isIncomplete: incompleteWarnings.length > 0,
      incompleteWarnings
    };
  });

  return {
    travelDate,
    from,
    to,
    results,
    dataWarnings: errors
  };
}

module.exports = {
  searchBuses,
  findMatchingBuses
};
