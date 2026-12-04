
const searchForm = document.getElementById("search-form");
const fromInput = document.getElementById("from");
const toInput = document.getElementById("to");
const travelDateInput = document.getElementById("travel-date");
const searchButton = document.getElementById("search-button");
const searchMessage = document.getElementById("search-message");
const resultsContainer = document.getElementById("results-container");

// Set today's date as the minimum selectable travel date.
function setMinimumTravelDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  travelDateInput.min = `${year}-${month}-${day}`;
}

setMinimumTravelDate();

/**
 * Creates an HTML element with text content.
 * Using textContent avoids inserting untrusted data as HTML.
 */
function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

/**
 * Displays a message above the search results.
 */
function showMessage(message) {
  searchMessage.textContent = message;
}

/**
 * Displays a single matching bus service.
 */
function renderBusCard(bus) {
  const card = createElement("article", "bus-card");

  const operator = createElement("h3", "bus-card-operator", bus.operator_name);
  const heading = createElement("h3", "bus-card-title", bus.routeName);

  const journey = createElement(
    "p",
    "bus-card-journey",
    `${bus.origin} → ${bus.destination}`
  );

  const departure = createElement(
    "p",
    "bus-card-departure",
    `Departure from ${bus.origin}: ${bus.departureTime}`
  );

  const stopHeading = createElement("h4", "", "Stops and timings");

  const stopList = createElement("ol", "bus-stop-list");

  bus.stops.forEach(stop => {
    const item = createElement("li", "bus-stop");

    const stopName = createElement("span", "stop-name", stop.name);

    const stopTime = createElement(
      "span",
      "stop-time",
      stop.departureTime
    );

    item.append(stopName, stopTime);
    stopList.appendChild(item);
  });

  const source = createElement(
    "p",
    "bus-card-source",
    `Information verified by operator · Source: ${bus.sourceType} · Recorded on: ${bus.recordedOn}`
  );

  const age = createElement(
    "p",
    "bus-card-age",
    `Information recorded ${bus.ageInDays} days ago`
  );

  card.append(
    operator,
    heading,
    journey,
    departure,
    stopHeading,
    stopList,
    source,
    age
  );

  if (bus.notes) {
    card.appendChild(
      createElement("p", "bus-card-notes", `Note: ${bus.notes}`)
    );
  }

  return card;
}

/**
 * Displays all matching bus services.
 */
function renderResults(results) {
  resultsContainer.replaceChildren();

  if (results.length === 0) {
    showMessage(
      "No matching bus service was found in the collected dataset."
    );
    return;
  }

  showMessage(
    `${results.length} matching bus service(s) found.`
  );

  results.forEach(bus => {
    resultsContainer.appendChild(renderBusCard(bus));
  });
}

/**
 * Displays warnings about invalid CSV records.
 */
function renderDataWarnings(warnings) {
  if (!warnings || warnings.length === 0) {
    return;
  }

  const warning = createElement(
    "div",
    "data-warning",
    `${warnings.length} CSV record(s) were excluded because of data validation errors.`
  );

  warnings.forEach(item => {
    const details = createElement(
      "p",
      "",
      `Row ${item.rowNumber}: ${item.issues.join(" ")}`
    );

    warning.appendChild(details);
  });

  resultsContainer.prepend(warning);
}

/**
 * Handles passenger search submissions.
 */
searchForm.addEventListener("submit", async event => {
  event.preventDefault();

  const from = fromInput.value.trim();
  const to = toInput.value.trim();
  const date = travelDateInput.value;

  if (!from || !to || !date) {
    showMessage("Please enter all journey details.");
    return;
  }

  if (from.toLowerCase() === to.toLowerCase()) {
    showMessage("Origin and destination must be different.");
    return;
  }

  if (date < travelDateInput.min) {
    showMessage("Travel date cannot be in the past.");
    return;
  }

  resultsContainer.replaceChildren();
  showMessage("Searching for available bus services...");

  searchButton.disabled = true;
  searchButton.textContent = "Searching...";

  try {
    const params = new URLSearchParams({
      from,
      to,
      date
    });

    const response = await fetch(
      `/api/buses/search?${params.toString()}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to search for bus services.");
    }

    renderResults(data.results);
    renderDataWarnings(data.dataWarnings);

  } catch (error) {
    resultsContainer.replaceChildren();
    showMessage(error.message || "Something went wrong. Please try again.");

  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search buses";
  }
});
