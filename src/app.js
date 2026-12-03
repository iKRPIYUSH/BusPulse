
const express = require("express");
const path = require("node:path");

const busRoutes = require("./routes/busRoutes");

const app = express();

// Parse incoming JSON requests.
app.use(express.json());

// Serve frontend files from the public directory.
app.use(express.static(path.join(__dirname, "../public")));

// Register bus search API routes.
app.use("/api/buses", busRoutes);

// Handle unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({
    error: "API endpoint not found."
  });
});

module.exports = app;
