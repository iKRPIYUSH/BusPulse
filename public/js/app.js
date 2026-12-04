
const searchForm = document.getElementById("search-form");
const fromInput = document.getElementById("from");
const toInput = document.getElementById("to");
const travelDateInput = document.getElementById("travel-date");
const searchButton = document.getElementById("search-button");
const searchMessage = document.getElementById("search-message");
const resultsContainer = document.getElementById("results-container");
const fromError = document.getElementById("from-error");
const toError = document.getElementById("to-error");
const travelDateError = document.getElementById("travel-date-error");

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
function showMessage(message, className = "") {
  searchMessage.textContent = message;
  searchMessage.className = className;
}

function setFieldError(input, errorElement, message) {
  errorElement.textContent = message;
  errorElement.hidden = !message;

  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function clearFieldErrors() {
  setFieldError(fromInput, fromError, "");
  setFieldError(toInput, toError, "");
  setFieldError(travelDateInput, travelDateError, "");
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Displays a single matching bus service.
 */
function renderBusCard(bus) {
  const card = createElement("article", "bus-card");

  const operatorName = hasText(bus.operator_name)
      ? bus.operator_name
      : "Operator name not available";
  const stopRecords = Array.isArray(bus.stops) ? bus.stops : [];
  const hasKnownStops = stopRecords.some(
    stop => stop && hasText(stop.name)
  );
  const routeName = !hasKnownStops
      ? "Stops and route information not available"
      : hasText(bus.routeName)
      ? bus.routeName
      : "Route name not available";
  const operator = createElement("h3", "bus-card-operator", operatorName);
  const heading = createElement("h3", "bus-card-title", routeName);
  const incompleteMessages = new Set();

  const missingBoardingTime =
    bus.departureTimeStatus === "unavailable" ||
    !hasText(bus.departureTime);

  if (bus.departureTimeType !== "verified_by_operator") {
    incompleteMessages.add("Departure-time verification unavailable");
  }

  if (!hasText(bus.sourceType)) {
    incompleteMessages.add("Source type not specified");
  }

  if (!hasText(bus.sourceDetails)) {
    incompleteMessages.add("Source details not available");
  }

  if (!hasText(bus.operatingDays)) {
    incompleteMessages.add("Operating days not specified");
  }

  if (!hasText(bus.recordedOn)) {
    incompleteMessages.add("Collection date not available");
  }

  if (hasKnownStops && missingBoardingTime) {
    incompleteMessages.add(
      "A timing for your boarding stop has not been provided."
    );
  }

  const departureTimeText =
    missingBoardingTime
      ? "unavailable"
      : bus.departureTime;

  let journey;
  let departure;
  let stopHeading;
  let stopList;

  if (hasKnownStops) {
    journey = createElement(
      "p",
      "bus-card-journey",
      `${bus.origin} → ${bus.destination}`
    );

    departure = createElement(
      "p",
      "bus-card-departure",
      `Departure from ${bus.origin}: ${departureTimeText}`
    );

    stopHeading = createElement("h4", "", "Stops and timings");
    stopList = createElement("ol", "bus-stop-list");

    stopRecords.forEach(stop => {
      const item = createElement("li", "bus-stop");
      const stopName = createElement(
        "span",
        "stop-name",
        stop && hasText(stop.name)
          ? stop.name
          : "Stop information not available"
      );
      const stopTimeText =
        !stop ||
        stop.departureTimeStatus === "unavailable" ||
        !hasText(stop.departureTime)
          ? "Timing unavailable"
          : stop.departureTime;
      const stopTime = createElement(
        "span",
        "stop-time",
        stopTimeText
      );

      item.append(stopName, stopTime);
      stopList.appendChild(item);
    });
  }

  const sourceDetails = [];

  if (
    bus.departureTimeType === "verified_by_operator" &&
    !missingBoardingTime
  ) {
    sourceDetails.push("Departure time verified by operator");
  }

  if (hasText(bus.sourceType)) {
    sourceDetails.push(`Source: ${bus.sourceType}`);
  }

  if (hasText(bus.sourceDetails)) {
    sourceDetails.push(`Source details: ${bus.sourceDetails}`);
  }

  if (hasText(bus.operatingDays)) {
    sourceDetails.push(`Operating days: ${bus.operatingDays}`);
  }

  if (hasText(bus.recordedOn)) {
    sourceDetails.push(`Recorded on: ${bus.recordedOn}`);
  }

  card.append(operator, heading);

  if (incompleteMessages.size > 0) {
    const incompleteDetails = createElement(
      "div",
      "bus-card-incomplete"
    );

    for (const message of incompleteMessages) {
      incompleteDetails.appendChild(createElement("p", "", message));
    }

    card.appendChild(incompleteDetails);
  }

  if (hasKnownStops) {
    card.append(journey, departure, stopHeading, stopList);
  }

  if (sourceDetails.length > 0) {
    card.appendChild(
      createElement(
        "p",
        "bus-card-source",
        sourceDetails.join(" · ")
      )
    );
  }

  if (bus.ageInDays != null) {
    card.appendChild(
      createElement(
        "p",
        "bus-card-age",
        `Information recorded ${bus.ageInDays} days ago`
      )
    );
  }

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
function renderNoResults(search) {
  const emptyState = createElement("section", "empty-state");
  const heading = createElement("h3", "", "No buses found");
  const description = createElement(
    "p",
    "",
    "We couldn't find any bus services matching your selected route."
  );
  const route = createElement(
    "p",
    "empty-state-route",
    `${search.from} → ${search.to}`
  );
  const suggestion = createElement(
    "p",
    "",
    "Try changing the origin or destination and search again."
  );
  const action = createElement(
    "button",
    "state-action",
    "Try another route"
  );

  emptyState.setAttribute("role", "status");
  action.type = "button";
  action.addEventListener("click", () => {
    fromInput.focus();
    fromInput.select();
  });
  emptyState.append(heading, description, route, suggestion, action);
  resultsContainer.appendChild(emptyState);
}

function renderResults(results, search) {
  resultsContainer.replaceChildren();

  if (results.length === 0) {
    showMessage("");
    renderNoResults(search);
    return;
  }

  showMessage(
    `${results.length} matching bus service(s) found.`
  );

  results.forEach(bus => {
    resultsContainer.appendChild(renderBusCard(bus));
  });
}

function renderDataUnavailable(search) {
  resultsContainer.replaceChildren();
  showMessage("");

  const panel = createElement("section", "data-unavailable-state");
  const heading = createElement(
    "h3",
    "",
    "Bus schedules temporarily unavailable"
  );
  const description = createElement(
    "p",
    "",
    "We're unable to retrieve bus schedules right now. Please try again shortly."
  );
  const retry = createElement("button", "state-action", "Try again");

  panel.setAttribute("role", "alert");
  retry.type = "button";
  retry.addEventListener("click", () => performSearch(search));
  panel.append(heading, description, retry);
  resultsContainer.appendChild(panel);
}

/**
 * Displays warnings about invalid CSV records.
 */
function renderDataWarnings(warnings) {
  if (!warnings || warnings.length === 0) {
    return;
  }

  const warning = createElement("div", "data-warning");
  const message = createElement(
    "p",
    "",
    "Some information could not be displayed."
  );
  const count = createElement(
    "p",
    "data-warning-count",
    `${warnings.length} service record(s) excluded.`
  );

  warning.setAttribute("role", "status");
  warning.append(message, count);
  resultsContainer.prepend(warning);
}

async function performSearch(search) {
  resultsContainer.replaceChildren();
  showMessage("Searching for available bus services...");

  searchButton.disabled = true;
  searchButton.textContent = "Searching...";

  try {
    const params = new URLSearchParams({
      from: search.from,
      to: search.to,
      date: search.date
    });

    const response = await fetch(
      `/api/buses/search?${params.toString()}`
    );
    const data = await response.json();

    if (data.code === "DATA_SOURCE_UNAVAILABLE") {
      renderDataUnavailable(search);
      return;
    }

    if (!response.ok) {
      throw new Error(data.error || "Unable to search for bus services.");
    }

    renderResults(data.results, search);
    renderDataWarnings(data.dataWarnings);

  } catch (error) {
    resultsContainer.replaceChildren();
    showMessage(
      error.message || "Something went wrong. Please try again.",
      "search-error"
    );

  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search buses";
  }
}

/**
 * Handles passenger search submissions.
 */
searchForm.addEventListener("submit", async event => {
  event.preventDefault();

  clearFieldErrors();

  const from = fromInput.value.trim();
  const to = toInput.value.trim();
  const date = travelDateInput.value;

  if (!from) {
    setFieldError(fromInput, fromError, "Enter a starting point.");
  }

  if (!to) {
    setFieldError(toInput, toError, "Enter a destination.");
  }

  if (!date) {
    setFieldError(travelDateInput, travelDateError, "Choose a travel date.");
  } else if (date < travelDateInput.min) {
    setFieldError(
      travelDateInput,
      travelDateError,
      "Travel date cannot be in the past."
    );
  }

  if (
    from &&
    to &&
    from.toLowerCase() === to.toLowerCase()
  ) {
    setFieldError(
      fromInput,
      fromError,
      "Origin and destination must be different."
    );
    setFieldError(
      toInput,
      toError,
      "Origin and destination must be different."
    );
  }

  if (fromError.textContent || toError.textContent || travelDateError.textContent) {
    return;
  }

  await performSearch({ from, to, date });
});

fromInput.addEventListener("input", () => {
  setFieldError(fromInput, fromError, "");
  setFieldError(toInput, toError, "");
});

toInput.addEventListener("input", () => {
  setFieldError(fromInput, fromError, "");
  setFieldError(toInput, toError, "");
});

travelDateInput.addEventListener("input", () => {
  setFieldError(travelDateInput, travelDateError, "");
});
