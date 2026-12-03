
/**
 * Normalizes a location name for consistent comparison.
 *
 * - Removes leading and trailing whitespace.
 * - Converts multiple consecutive spaces into one.
 * - Converts the text to lowercase.
 *
 * @param {string} location
 * @returns {string}
 */
function normalizeLocation(location) {
  if (typeof location !== "string") {
    throw new TypeError("Location must be a string.");
  }

  return location
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

module.exports = { normalizeLocation };
