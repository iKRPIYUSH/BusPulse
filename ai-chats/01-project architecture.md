## 1. Objective

BusPulse is a lightweight bus route and departure information tool built around locally collected bus-service information. Passengers can enter an origin and destination to find matching bus services, intermediate stops, and available departure timings.

The project is intentionally small and suitable for a one-day software engineering assignment. It uses a local CSV file as its data source and does not require a database, external transport API, live GPS tracking, or a separate frontend and backend deployment.

## 2. Architecture Planning

> Help me plan the project architecture. Recommend a suitable technology stack, folder structure, responsibilities of each module, and the flow of data from the CSV file to the frontend.
>
> Keep the architecture simple and appropriate for a one-day assignment. Avoid unnecessary complexity.

## 3. Recommended Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Backend runtime | Node.js | Runs the application |
| Backend framework | Express.js | Serves the frontend and exposes API endpoints |
| Data source | CSV (`data/data.csv`) | Stores locally collected bus-service records |
| CSV parser | `csv-parse` | Reads and parses CSV records |
| Frontend | HTML, CSS, vanilla JavaScript | Provides the passenger-facing interface |
| Testing | Node.js built-in test runner (`node:test`) | Tests application logic and API behaviour |

### Why this stack?

- It is small and quick to set up.
- It avoids unnecessary infrastructure for a limited dataset.
- The CSV file keeps the collected information transparent and easy to inspect.
- Separating backend responsibilities makes the application easier to test and maintain.
- A single Express server can serve both the frontend and API.

## 4. Project Folder Structure

```text
BusPulse/
├── data/
│   └── data.csv
├── public/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── src/
│   ├── app.js
│   ├── config/
│   │   └── constants.js
│   ├── routes/
│   │   └── busRoutes.js
│   ├── services/
│   │   └── busService.js
│   └── utils/
│       ├── csvReader.js
│       ├── dateUtils.js
│       ├── normalizeLocation.js
│       └── validateBusData.js
├── tests/
│   ├── busService.test.js
│   ├── dateUtils.test.js
│   ├── validateBusData.test.js
│   ├── csvReader.test.js
│   └── busRoutes.test.js
├── ai-chats/
├── fieldwork/
├── research.md
├── fieldwork.md
├── reflection.md
├── README.md
├── requirements.md
├── package.json
├── package-lock.json
├── .gitignore
└── server.js
```

## 5. Responsibilities of the Main Modules

| File or directory | Responsibility |
|---|---|
| `server.js` | Starts the Express server |
| `src/app.js` | Configures the Express application and middleware |
| `src/config/constants.js` | Holds shared application constants |
| `src/routes/busRoutes.js` | Defines the bus-search API endpoint and handles requests |
| `src/services/busService.js` | Implements route matching and bus-search logic |
| `src/utils/csvReader.js` | Reads and parses the CSV file |
| `src/utils/validateBusData.js` | Validates records and identifies unusable data |
| `src/utils/normalizeLocation.js` | Normalizes location names for comparison |
| `src/utils/dateUtils.js` | Handles date-related and schedule-related checks |
| `public/index.html` | Defines the page structure |
| `public/css/style.css` | Contains the interface styling |
| `public/js/app.js` | Handles passenger input, API calls, and result rendering |
| `tests/` | Contains automated tests for utilities, services, and API routes |
| `data/data.csv` | Stores the locally collected bus-service records |

## 6. Application Architecture

The application uses a single Express server. The same server serves the static frontend files from `public/` and provides the backend API.

The frontend and backend are logically separated in the project structure, but they do not run as two independent applications.

### Request and Data Flow

```text
Passenger enters origin and destination
                 |
                 v
        Frontend input validation
                 |
                 v
      GET /api/buses/search
                 |
                 v
          Express route
                 |
                 v
       CSV read and parsing
                 |
                 v
         Record validation
                 |
                 v
       Location normalization
                 |
                 v
       Ordered-stop matching
                 |
                 v
        Search response (JSON)
                 |
                 v
       Results displayed in UI
```

This separation keeps the interface, request handling, data processing, and route-matching logic in their respective modules.


## 7. Backend Architecture 
>
> I want the backend to read the CSV file, validate the records, process passenger searches, and return matching bus services.
>
> Should I keep the frontend and backend separate? Should the CSV be read every time a passenger searches, or loaded once when the server starts?
>
> Explain the recommended approach and the reasoning behind it.

## 8. Backend Design Decisions

### 8.1 Single Express Application

Use one Express application to serve both:
- Static frontend assets from the `public/` directory.
- Backend API endpoints used by the frontend.

This avoids running separate frontend and backend development servers and keeps deployment straightforward.

### 8.2 CSV Reading Strategy

The recommended approach for the assignment was to read and parse the CSV file once when the server starts, rather than reading it again for every passenger search.

**Reasoning:**
- Avoids repeated file-system operations for each search.
- Keeps the search operation simpler.
- Is sufficient for a small, static assignment dataset.

This approach assumes the CSV is not expected to change while the server is running. If live CSV updates are later required, a reload mechanism would need to be introduced.

### 8.3 Separation of Responsibilities

The backend responsibilities are divided into separate modules:

1. **CSV reading:** Load and parse the source file.
2. **Validation:** Check records and identify records that cannot safely be used.
3. **Normalization:** Normalize location names before comparing them.
4. **Search logic:** Match the passenger's requested journey against the ordered stops.
5. **API handling:** Receive the request and return a JSON response.

This makes individual parts easier to test and change without putting all application logic into one file.

## 9. API Design

The passenger-facing search is exposed through:

```http
GET /api/buses/search?from=Hazaribag&to=Ranchi
```

The frontend sends the origin and destination as query parameters. The backend processes the request and returns the matching results as JSON for the frontend to display.

## 10. Running the Application

### Prerequisites

- Node.js
- npm

### Installation and startup

```bash
npm install
npm start
```

Open the application at:

```text
http://localhost:3000
```

### Development mode

```bash
npm run dev
```

### Run automated tests

```bash
npm test
```

## 11. Architecture Scope and Constraints

The architecture was deliberately kept minimal for the assignment.

- Data is read from the local CSV file.
- No database is required.
- No external bus-data API is used.
- No live GPS tracking is implemented.
- No separate frontend and backend deployment is required.
- The application focuses on searching locally collected route and departure information.

The design prioritizes a working, testable application over adding infrastructure or features that are not necessary for the assignment.
