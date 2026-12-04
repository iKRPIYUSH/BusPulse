const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { parse } = require("csv-parse/sync");

const DATA_FILE_PATH = path.resolve(
  __dirname,
  "../../data/data.csv"
);

const REQUIRED_CSV_COLUMNS = [
  "record_id",
  "departure_times"
];

class DataSourceUnavailableError extends Error {
  constructor(cause) {
    super("Bus data is currently unavailable.");
    this.name = "DataSourceUnavailableError";
    this.code = "DATA_SOURCE_UNAVAILABLE";

    if (cause) {
      this.cause = cause;
    }
  }
}

/**
 * Reads and parses the bus data CSV file.
 * @param {string} filePath - CSV path, defaulting to the project dataset.
 * @returns {Promise<Array<Object>>}
 */
async function readBusData(filePath = DATA_FILE_PATH) {
  let csvContent;

  try {
    csvContent = await readFile(filePath, "utf8");
  } catch (error) {
    throw new DataSourceUnavailableError(error);
  }

  if (!csvContent.trim()) {
    throw new DataSourceUnavailableError();
  }

  let parsedRows;

  try {
    parsedRows = parse(csvContent, {
      info: true,
      columns: false,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_column_count: false
    });
  } catch (error) {
    throw new DataSourceUnavailableError(error);
  }

  if (parsedRows.length === 0) {
    throw new DataSourceUnavailableError();
  }

  const headers = parsedRows[0].record;
  const uniqueHeaders = new Set(headers);

  if (
    headers.length === 0 ||
    headers.some(header => !header) ||
    uniqueHeaders.size !== headers.length ||
    REQUIRED_CSV_COLUMNS.some(column => !uniqueHeaders.has(column))
  ) {
    throw new DataSourceUnavailableError();
  }

  let previousLine = parsedRows[0].info.lines;
  let previousEmptyLines = parsedRows[0].info.empty_lines;

  return parsedRows.slice(1).map(({ record: values, info }) => {
    const blankLinesBeforeRecord =
      info.empty_lines - previousEmptyLines;
    const rowNumber = previousLine + blankLinesBeforeRecord + 1;
    previousLine = info.lines;
    previousEmptyLines = info.empty_lines;

    const record = Object.fromEntries(
      headers.map((header, index) => [header, values[index]])
    );

    Object.defineProperty(record, "csvRowNumber", {
      value: rowNumber,
      enumerable: false
    });

    return record;
  });
}

module.exports = {
  readBusData,
  DataSourceUnavailableError
};
