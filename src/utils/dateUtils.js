
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parses a date in YYYY-MM-DD format.
 * Returns a UTC Date object or null if invalid.
 *
 * @param {string} value
 * @returns {Date|null}
 */
function parseDate(value) {
  if (typeof value !== "string") {
    return null;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Converts a local Date object into YYYY-MM-DD format.
 *
 * @param {Date} date
 * @returns {string}
 */
function getLocalDateString(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("A valid Date object is required.");
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a travel date is today or in the future.
 *
 * @param {string} travelDate
 * @param {Date} referenceDate
 * @returns {boolean}
 */
function isTodayOrFuture(travelDate, referenceDate = new Date()) {
  if (!parseDate(travelDate)) {
    return false;
  }

  const today = getLocalDateString(referenceDate);

  return travelDate >= today;
}

/**
 * Calculates the number of calendar days since a record was collected.
 *
 * @param {string} recordedOn
 * @param {Date} referenceDate
 * @returns {number}
 */
function getDaysSince(recordedOn, referenceDate = new Date()) {
  const recordedDate = parseDate(recordedOn);

  if (!recordedDate) {
    throw new TypeError("recordedOn must be a valid YYYY-MM-DD date.");
  }

  const referenceDateString = getLocalDateString(referenceDate);
  const reference = parseDate(referenceDateString);

  return Math.floor(
    (reference.getTime() - recordedDate.getTime()) /
    MILLISECONDS_PER_DAY
  );
}

module.exports = {
  parseDate,
  getLocalDateString,
  isTodayOrFuture,
  getDaysSince
};
