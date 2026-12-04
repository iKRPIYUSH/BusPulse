
const { readBusData } = require("../utils/csvReader");
const { validateBusData } = require("../utils/validateBusData");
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
    const stops = record.stops.split("|").map(stop => stop.trim());
    const departureTimes = record.departure_times
      .split("|")
      .map(time => time.trim());

    const normalizedStops = stops.map(normalizeLocation);

    const originIndex = normalizedStops.indexOf(normalizedFrom);

    if (originIndex === -1) {
      continue;
    }

    const destinationIndex = normalizedStops.indexOf(
      normalizedTo,
      originIndex + 1
    );

    if (destinationIndex === -1) {
      continue;
    }

    const journeyStops = stops
      .slice(originIndex, destinationIndex + 1)
      .map((stop, index) => ({
        name: stop,
        departureTime: departureTimes[originIndex + index]
      }));

    results.push({
      recordId: record.record_id,
      operator_name: record.operator_name,
      routeName: record.route_name,
      origin: stops[originIndex],
      destination: stops[destinationIndex],
      departureTime: departureTimes[originIndex],
      stops: journeyStops,
      operatingDays: record.operating_days,
      departureTimeType: record.departure_time_type,
      sourceType: record.source_type,
      sourceDetails: record.source_details,
      recordedOn: record.recorded_on,
      ageInDays: getDaysSince(record.recorded_on, referenceDate),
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

  const records = await readBusData();
  const { validRecords, errors } = validateBusData(records);

  const results = findMatchingBuses(
    validRecords,
    from,
    to,
    referenceDate
  );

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
