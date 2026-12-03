
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { parse } = require("csv-parse/sync");

// Resolve the CSV path relative to this file.
const DATA_FILE_PATH = path.resolve(
  __dirname,
  "../../data/data.csv"
);

/**
 * Reads and parses the bus data CSV file.
 * @returns {Promise<Array<Object>>}
 */
async function readBusData() {
  let csvContent;

  // Step 1: Read the CSV file.
  try {
    csvContent = await readFile(DATA_FILE_PATH, "utf8");
  } catch (error) {
    throw new Error(
      `Unable to read bus data file: ${error.message}`,
      { cause: error }
    );
  }

  // Step 2: Parse CSV content into JavaScript objects.
  try {
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_column_count: false
    });

    return records;
  } catch (error) {
    throw new Error(
      `Unable to parse bus data CSV: ${error.message}`,
      { cause: error }
    );
  }
}

module.exports = { readBusData };
