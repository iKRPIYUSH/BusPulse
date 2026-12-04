
const express = require("express");
const router = express.Router();

const { searchBuses } = require("../services/busService");

/**
 * GET /api/buses/search
 *
 * Query parameters:
 * from - Origin
 * to   - Destination
 * date - Travel date (YYYY-MM-DD)
 */
router.get("/search", async (req, res) => {
  const { from, to, date } = req.query;

  // Check that all query parameters are provided as single strings.
  if (
    typeof from !== "string" ||
    typeof to !== "string" ||
    typeof date !== "string"
  ) {
    return res.status(400).json({
      error: "Please provide origin, destination and travel date."
    });
  }

  try {
    const result = await searchBuses({
      from,
      to,
      travelDate: date
    });

    return res.status(200).json(result);
  } catch (error) {
    if (error.code === "DATA_SOURCE_UNAVAILABLE") {
      console.error("Bus data source unavailable.");

      return res.status(500).json({
        error: "Bus data is currently unavailable.",
        code: "DATA_SOURCE_UNAVAILABLE"
      });
    }

    // Invalid user input.
    if (error instanceof TypeError || error instanceof RangeError) {
      return res.status(400).json({
        error: error.message
      });
    }

    // Unexpected server-side error.
    console.error("Bus search failed:", error);

    return res.status(500).json({
      error: "Unable to search bus services right now."
    });
  }
});

module.exports = router;
