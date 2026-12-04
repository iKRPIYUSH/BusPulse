# BusPulse

**A locally sourced bus route and departure information tool covering Hazaribag and its surrounding areas.**

BusPulse helps passengers find bus services, intermediate stops and departure timings using locally collected information. It matches a passenger's selected origin and destination against the recorded sequence of stops for each service.

## The Problem

Passengers looking for local and regional bus services around Hazaribag find it difficult to access route details, intermediate stops and departure timings in one place. While platforms such as redBus provide information and booking facilities for major and intercity routes, smaller local routes may have limited visibility on these platforms. As a result, passengers travelling between smaller towns and nearby areas can face challenges in finding reliable information about the services available to them.

## Who This Tool Helps

**Intended user:** Mr. Ravikant Yadav — Passenger  
**Location:** District Bus Stand, Near New Forest Colony, Hazaribag, Jharkhand

BusPulse is intended to help passengers identify bus services operating between their selected stops without having to depend entirely on online booking platforms.

## What BusPulse Does

- Searches for bus services using origin and destination.
- Matches locations against the ordered stops recorded for each service.
- Displays available intermediate stops and departure timings.
- Communicates missing or incomplete information instead of inventing values.
- Distinguishes between unavailable data, unmatched routes and invalid individual records.

## Architecture Overview

BusPulse follows a simple client-server architecture.

- **Frontend:** HTML, CSS and JavaScript provide the passenger-facing interface.
- **Backend:** Node.js and Express.js handle search requests and application logic.
- **Data Source:** A locally collected CSV file stores bus-service information.
- **Search Logic:** The backend matches the requested origin and destination against the ordered stops of each service.

The backend separates CSV processing, data validation, route matching and API request handling into individual modules.

## Technology Stack

- HTML, CSS and JavaScript
- Node.js
- Express.js
- `csv-parse`
- CSV-based local data storage
- Node.js built-in test runner

## Data Collection

The dataset contains 20 locally collected bus-service records from Hazaribag, Jharkhand.

Information was collected from bus service managers and coordinators, including available route details, intermediate stops and departure timings.

Each CSV record represents a bus service in a particular direction. Stops and their corresponding departure timings are recorded in sequence.

No downloaded or generated transport dataset is used.

## Dataset Limitations

The dataset covers a limited selection of bus services and operators around Hazaribag; it is not a complete list of all available services.

Departure timings reflect information collected at the time of collection and may change due to traffic, weather, road conditions or operational delays. Some service details or intermediate-stop timings may be unavailable.

The dataset should therefore not be treated as a real-time or exhaustive source of bus schedules.

## How to Run

**Prerequisites:** Node.js and npm.

1. Clone the repository:

```bash
git clone https://github.com/iKRPIYUSH/BusPulse.git
```

2. Enter the project directory:

```bash
cd BusPulse
```

3. Install dependencies:

```bash
npm install
```

4. Start the application:

```bash
npm start
```

5. Open the application:

```text
http://localhost:3000
```

To run the automated tests:

```bash
npm test
```

## Example Output

**Example search:** [Hazaribag New Bus Stand] → [Koderma town]

![BusPulse Snapshot](public/assets/BusPulse-Snapshot.png)

The displayed services, intermediate stops and departure timings come from the locally collected dataset.

## Limitations: What BusPulse Gets Wrong

- It does not provide live bus locations or real-time arrival tracking.
- Departure timings may differ from actual operating conditions.
- Missing or incorrect source information can result in incomplete service details.
- A service not appearing in search results does not necessarily mean that no bus operates on that route.
- The application cannot reliably match a passenger's journey when the required stop information is unavailable.
- It does not provide ticket booking, seat availability or payment functionality.

Passengers should confirm departure timings with the bus operator before travelling.

## Three-Minute Demo

**[Watch the 3-minute BusPulse demonstration](https://drive.google.com/file/d/1VgpiASqvTHGD8cYDQKDM-vVXtHzXvv9n/view?usp=sharing)**

The recording demonstrates the application running, searching for a route and displaying its results.

## Project Information

- **Project:** BusPulse
- **Location:** Hazaribag, Jharkhand, India
- **Fieldwork date:** 03 December 2026
- **Intended user:** Mr. Ravikant Yadav — Passenger (with consent)
- **Repository:** [iKRPIYUSH/BusPulse](https://github.com/iKRPIYUSH/BusPulse)