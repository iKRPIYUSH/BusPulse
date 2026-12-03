# BusPulse --- Project Requirements Document

**Project:** BusPulse
**Project Type:** Local Bus Route and Departure Information Tool
**Location:** Hazaribag, Jharkhand, India
**Version:** 1.0
**Purpose:** SDE 1 Take-Home Assignment

------------------------------------------------------------------------

## 1. Project Overview

### 1.1 Project Description

BusPulse is a lightweight web application designed to help passengers
access locally collected information about bus routes, intermediate
stops and departure timings.

The application will use a locally maintained CSV dataset containing
real bus service information collected through personal fieldwork.

Passengers will be able to search for buses using their origin and
destination. BusPulse will identify matching services based on the
recorded route and the order of intermediate stops, then display the
available departure information along with its source and verification
date.

The application will also communicate when information is outdated or
unavailable, helping passengers make better-informed travel decisions.

### 1.2 Problem Statement

Passengers using certain local and regional bus services around
Hazaribag may have difficulty accessing consolidated information about
routes, intermediate stops and departure timings.

Existing platforms may not adequately cover every local service or
provide the particular information a passenger needs.

BusPulse aims to address this gap through a simple, locally collected
and verified bus information system.

### 1.3 Intended User

-   **Name:** 
-   **Role:** Passenger
-   **Location:** District Bus Stand, Hazaribag, Jharkhand -- 825301

The application is intended to help this passenger and other passengers
with similar information needs.

Identifiable information and photographs should only be published with
appropriate permission.

------------------------------------------------------------------------

## 2. Project Objectives

The primary objectives are:

1.  Build a working web application that reads locally collected bus
    information from `data.csv`.
2.  Allow passengers to search for buses using origin and destination.
3.  Identify matching services using ordered intermediate stops.
4.  Display reported and observed departure timings separately.
5.  Display the source and verification date of the information.
6.  Identify invalid data records and prevent them from producing
    misleading results.
7.  Warn passengers when available information is outdated.
8.  Provide a simple, responsive interface suitable for mobile devices.
9.  Demonstrate correctness through basic automated tests.
10. Deliver a working application with documentation and genuine
    fieldwork evidence.

------------------------------------------------------------------------

## 3. Functional Requirements

### FR-01: Read Bus Information from CSV

**Priority:** Essential

The application must read its bus information from a locally stored
`data.csv` file using Node.js.

Requirements:

-   Use the `csv-parse` package to parse CSV records.
-   Read the file from the project's `data/` directory.
-   Convert valid CSV records into structured JavaScript objects.
-   Handle missing files and CSV parsing errors.
-   Do not depend on downloaded, generated or third-party datasets.

**Expected outcome:** The backend can successfully read and process the
actual field-collected bus information.

### FR-02: Search by Origin and Destination

**Priority:** Essential

Passengers must be able to search for bus services by specifying:

-   Origin
-   Destination

Requirements:

-   Provide separate origin and destination input fields.
-   Validate that both fields have been entered.
-   Normalise location names before comparing them.
-   Match locations without being affected by unnecessary whitespace or
    differences in capitalisation.
-   Return all valid matching services from the available dataset.

The application must not depend on exact capitalisation or accidental
spacing in user input.

### FR-03: Match Intermediate Stops

**Priority:** Essential

The application must support searches where the passenger's origin or
destination is an intermediate stop rather than the first or final stop
of a route.

Requirements:

-   Store intermediate stops in their actual travel order.
-   Check whether both the requested origin and destination exist in the
    route.
-   Confirm that the origin occurs before the destination.
-   Reject reverse-direction matches unless a separately recorded
    reverse service exists.
-   Support searches between intermediate stops.

**Example:**

Recorded route:

Hazaribag → Charhi → Ramgarh → Patratu → Ranchi

Expected matching behaviour:

  Search               Expected result
  -------------------- -------------------------------------
  Hazaribag → Ranchi   Match
  Charhi → Ranchi      Match
  Ramgarh → Patratu    Match
  Ranchi → Hazaribag   No match unless separately recorded
  Ranchi → Charhi      No match unless separately recorded

### FR-04: Display Bus Departure Timings

**Priority:** Essential

The application must display the available departure information for
matching services.

Requirements:

-   Display reported departure time separately from observed departure
    time.
-   Do not treat a reported departure time as an actual departure.
-   Display observed departure time only when it has genuinely been
    recorded.
-   Do not invent or calculate unavailable timings.
-   Clearly distinguish missing information from a confirmed value.

### FR-05: Display Information Source and Verification Date

**Priority:** Essential

Every displayed bus record must provide information about its source and
freshness.

Requirements:

-   Display the source of the information.
-   Display the date on which the information was last verified.
-   Identify whether the information came from a passenger, conductor,
    agent or direct observation, as applicable.
-   Retain sufficient source details to explain how an entry was
    collected.
-   Avoid presenting unverified information as confirmed.

### FR-06: Handle Invalid CSV Records

**Priority:** Essential

The application must validate records before using them for route
searches.

Validation must cover:

-   Missing required fields.
-   Empty origin or destination.
-   Invalid departure time formats.
-   Invalid observation or verification dates.
-   Missing source information.
-   Unusable stop sequences.
-   Malformed CSV records.

Requirements:

-   Invalid records must not produce misleading search results.
-   Validation failures should identify the affected row and reason.
-   Invalid records must not be silently discarded without an indication
    that an error occurred.
-   A missing or unreadable CSV file must produce a clear error rather
    than an application crash.

### FR-07: Display No-Results Messages

**Priority:** Essential

When no matching bus service is found, the application must display a
clear message.

Requirements:

-   Inform the passenger that no matching service was found in the
    available records.
-   Do not imply that no bus actually operates on the requested route.
-   Allow the passenger to modify the search and try again.

### FR-08: Display Stale-Information Warnings

**Priority:** Essential

The application must identify records whose verification date is older
than the defined freshness threshold.

Requirements:

-   Compare the verification date against the current date.
-   Identify records that exceed the configured threshold.
-   Display a visible warning for outdated information.
-   Continue to distinguish stale information from invalid information.
-   Do not present outdated information as recently verified.

**Configuration note:** The exact freshness threshold must be
established before implementation. Seven days is a possible starting
point, not a finalized business rule.

### FR-09: Responsive User Interface

**Priority:** Essential

The application must provide a simple and usable interface across
desktop and mobile screen sizes.

Requirements:

-   Provide clearly labelled origin and destination inputs.
-   Provide an easily identifiable search button.
-   Display search results in an organised format.
-   Make route stops easy to understand.
-   Clearly distinguish origin, intermediate stops and destination.
-   Display timings, source details and warnings without clutter.
-   Support mobile, tablet and desktop screen sizes.
-   Provide readable messages for empty results and application errors.

### FR-10: Linear Route Visualisation

**Priority:** Essential

BusPulse will represent routes using a linear sequence of bus stops.

Requirements:

-   Display the origin, intermediate stops and destination in travel
    order.
-   Use connecting lines or arrows to represent the route sequence.
-   Visually distinguish the passenger's selected origin and
    destination.
-   Ensure that the displayed sequence reflects the actual recorded
    route order.

**Important:** This is a logical representation of stop order, not a
geographical map. It must not imply actual road distances, geographical
positions or navigation directions.

------------------------------------------------------------------------

## 4. Data Requirements

### 4.1 Data Collection

The application must operate using genuine, personally collected
information.

Requirements:

-   Collect at least 20 real entries.
-   Do not use downloaded, generated or Kaggle datasets.
-   Record information using actual observations and conversations.
-   Maintain a note explaining the collection method.
-   Preserve the original collected information in `data.csv`.

### 4.2 Proposed CSV Structure

The following fields support the agreed application functionality.

  -----------------------------------------------------------------------
  Field                               Description
  ----------------------------------- -----------------------------------
  `service_id`                        Identifier for a recorded service
                                      entry

  `route_name`                        Name or identifier of the route

  `origin`                            Starting point of the recorded
                                      route

  `destination`                       Final point of the recorded route

  `stops`                             Intermediate stops in travel order

  `reported_departure`                Departure time reported by the
                                      information source

  `observed_departure`                Actual departure time observed, if
                                      available

  `observation_date`                  Date of field observation

  `source_type`                       Type of source

  `source_details`                    Additional information about the
                                      source

  `verified_on`                       Last verification date

  `notes`                             Additional observations or relevant
                                      details
  -----------------------------------------------------------------------

The exact row definition and final CSV schema should be checked against
the actual fieldwork before the dataset is finalised.

### 4.3 Data Integrity

-   Preserve genuine values.
-   Do not fabricate missing timings or stops.
-   Do not substitute reported timings for observed timings.
-   Maintain consistent date and time formats.
-   Keep the sequence of intermediate stops intact.
-   Retain the source and verification information for every usable
    record.

------------------------------------------------------------------------

## 5. Technical Requirements

### 5.1 Technology Stack

  Component              Technology
  ---------------------- ------------------------------
  Programming language   JavaScript
  Runtime                Node.js
  Backend framework      Express.js
  CSV processing         csv-parse
  Frontend               HTML5
  Styling                CSS3
  Frontend scripting     Vanilla JavaScript
  HTTP communication     Fetch API
  Testing                Node.js built-in test runner
  Version control        Git
  Repository hosting     GitHub

### 5.2 Backend Requirements

The backend must:

-   Read the local CSV dataset.
-   Validate records before processing.
-   Normalise location names.
-   Match origin, destination and intermediate stops.
-   Check the freshness of information.
-   Expose search functionality through an HTTP API.
-   Return structured responses to the frontend.
-   Handle invalid inputs and application errors.

### 5.3 Frontend Requirements

The frontend must:

-   Accept passenger search inputs.
-   Validate the search form.
-   Communicate with the backend API.
-   Display matching services.
-   Display route sequences.
-   Show reported and observed timings separately.
-   Display source and verification dates.
-   Show stale-information warnings.
-   Handle no-results and error states.

### 5.4 API Requirements

The application will expose the following endpoint:

  ---------------------------------------------------------------------------------
  Method                  Endpoint                          Purpose
  ----------------------- --------------------------------- -----------------------
  GET                     `/api/buses/search?from=A&to=B`   Search for services
                                                            between two locations

  ---------------------------------------------------------------------------------

The endpoint must:

-   Accept origin and destination query parameters.
-   Validate the provided inputs.
-   Return matching records.
-   Return an empty result set when no match exists.
-   Handle invalid input and internal errors with appropriate responses.

------------------------------------------------------------------------

## 6. Application Structure

The project will follow a modular structure that separates data
handling, business logic, API routes, frontend code and tests.

``` text
BusPulse/
│
├── data/
│   └── data.csv
│
├── public/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── assets/
│
├── src/
│   ├── config/
│   │   └── constants.js
│   │
│   ├── routes/
│   │   └── busRoutes.js
│   │
│   ├── services/
│   │   └── busService.js
│   │
│   ├── utils/
│   │   ├── csvReader.js
│   │   ├── validateBusData.js
│   │   ├── normalizeLocation.js
│   │   └── dateUtils.js
│   │
│   └── app.js
│
├── tests/
│   ├── busService.test.js
│   ├── validateBusData.test.js
│   └── dateUtils.test.js
│
├── fieldwork/
│   └── photos/
│
├── ai-chats/
│
├── research.md
├── fieldwork.md
├── reflection.md
├── README.md
├── server.js
├── package.json
├── package-lock.json
└── .gitignore
```

### 6.1 Module Responsibilities

  Module                   Responsibility
  ------------------------ ------------------------------------------------------
  `server.js`              Start the application server
  `src/app.js`             Configure Express and register middleware and routes
  `busRoutes.js`           Define API endpoints
  `busService.js`          Implement search and route-matching logic
  `csvReader.js`           Read and parse CSV data
  `validateBusData.js`     Validate CSV records
  `normalizeLocation.js`   Standardise location names
  `dateUtils.js`           Handle verification dates and freshness checks
  `constants.js`           Store reusable configuration values
  `public/index.html`      Define the user interface
  `public/css/style.css`   Style the application
  `public/js/app.js`       Handle browser interactions and API responses

------------------------------------------------------------------------

## 7. Testing Requirements

The application must include basic automated tests.

### 7.1 Route-Matching Tests

Test the following:

-   Valid origin and destination.
-   Matching through intermediate stops.
-   Reverse-direction searches.
-   Unknown origin.
-   Unknown destination.
-   Empty search inputs.
-   Case and whitespace normalisation.

### 7.2 Data-Validation Tests

Test the following:

-   Missing required fields.
-   Empty origin or destination.
-   Invalid time formats.
-   Invalid dates.
-   Missing source information.
-   Malformed records.
-   Empty CSV files.

### 7.3 Freshness Tests

Test the following:

-   Recently verified information.
-   Information exceeding the configured threshold.
-   Invalid verification dates.
-   Missing verification dates.

### 7.4 General Error Handling

Verify that:

-   A missing CSV file does not crash the application without a
    meaningful error.
-   Invalid records do not appear as valid search results.
-   An unsuccessful search produces an appropriate response.
-   The frontend handles API errors.

------------------------------------------------------------------------

## 8. Explicitly Excluded Scope

The following features are not part of the current BusPulse assignment.

  -----------------------------------------------------------------------
  Feature                 Scope decision          Reason
  ----------------------- ----------------------- -----------------------
  Google Maps integration Excluded                Geographical mapping is
                                                  not required for the
                                                  current problem

  Other map APIs          Excluded                Linear stop
                                                  visualisation is
                                                  sufficient

  Live GPS tracking       Excluded                Requires location
                                                  tracking and additional
                                                  infrastructure

  Real-time bus tracking  Excluded                Not part of the
                                                  identified information
                                                  requirement

  Online ticket booking   Excluded                Outside the assignment
                                                  scope

  Payment integration     Excluded                Not required

  User authentication     Excluded                No user accounts are
                                                  required

  Admin dashboard         Excluded                Data will be maintained
                                                  locally in CSV

  Database integration    Excluded                CSV is the agreed data
                                                  source

  AI-based predictions    Excluded                No prediction
                                                  functionality is
                                                  required

  Route optimisation      Excluded                The application will
                                                  match recorded routes,
                                                  not calculate optimal
                                                  journeys

  Multi-route transfers   Excluded                Only direct matches
                                                  within a recorded route
                                                  are required

  Automated external data Excluded                Data must be personally
  collection                                      collected
  -----------------------------------------------------------------------

These exclusions are intentional. The objective is to deliver a focused,
working application rather than an unnecessarily large transport
platform.

------------------------------------------------------------------------

## 9. Assignment-Specific Deliverables

In addition to the working application, the following deliverables are
mandatory.

### 9.1 Research

**File:** `research.md`

Must contain:

-   The identified problem in five lines.
-   Two existing solutions.
-   Explanation of why those solutions do not fully meet the intended
    user's needs.
-   Two sources actually read.
-   A three-line note for each source.

### 9.2 Fieldwork

**File:** `fieldwork.md`

Must contain:

-   At least 20 minutes spent at the identified location.
-   Two timestamped photographs.
-   One genuine conversation with the intended user.
-   The person's name and role.
-   Three things the person said.
-   One surprising thing learned during the conversation.
-   A note explaining how the raw data was collected.

**Data file:** `data/data.csv`

Must contain at least 20 genuine entries collected personally.

Fieldwork and the conversation must be completed personally. AI must not
fabricate or perform these activities.

### 9.3 Working Application

The application must:

-   Read `data.csv`.
-   Process and validate its records.
-   Provide at least one useful output.
-   Demonstrate the agreed BusPulse functionality.
-   Run locally using documented instructions.

### 9.4 README

**File:** `README.md`

Must explain:

-   What the project does.
-   The problem being addressed.
-   The intended user.
-   How to install dependencies.
-   How to run the application.
-   The actual output produced by the application.
-   What the application gets wrong or cannot guarantee.
-   A link to the three-minute screen recording.

### 9.5 Reflection

**File:** `reflection.md`

Must be approximately half a page and written entirely without AI
assistance.

It must cover:

-   What was misunderstood at the beginning.
-   What would be removed or cut from the project.
-   Where AI helped.
-   Where AI wasted time.

### 9.6 AI Conversation Records

**Directory:** `ai-chats/`

Export the AI conversations used during the assignment and include them
in the repository.

------------------------------------------------------------------------

## 10. Git and Submission Requirements

The repository must be public on GitHub.

Requirements:

1.  The first commit must contain `research.md` with the selected
    problem and intended person.
2.  The first commit must be made within the first hour of the
    assignment.
3.  Maintain at least five commits distributed across the working day.
4.  Use meaningful commit messages written in your own words.
5.  Include the exported AI conversations in `ai-chats/`.
6.  Ensure that the repository contains the required project files and
    genuine data.
7.  Email the public repository link within 24 hours.

### 10.1 Git Hygiene

-   Include a `.gitignore` file.
-   Do not commit `node_modules/`.
-   Do not commit environment secrets.
-   Keep `package.json` and `package-lock.json` in the repository.
-   Do not exclude the actual field-collected CSV dataset.
-   Preserve the assignment documentation and evidence.

------------------------------------------------------------------------

## 11. Demonstration and Evaluation Readiness

The project must be prepared for a ten-minute evaluation call.

The developer must be able to:

1.  Open an actual row from `data.csv` and explain where and when the
    information was recorded.
2.  Explain what the intended user said that influenced the project.
3.  Feed the application a bad data row and demonstrate how it handles
    it.
4.  Change one value or threshold in the code live.
5.  Explain what the tool should not be trusted for.

The three-minute screen recording must show the application running and
demonstrate its actual functionality.

------------------------------------------------------------------------

## 12. Acceptance Criteria

BusPulse will be considered functionally complete when the following
conditions are met.

  -----------------------------------------------------------------------
  ID                                  Acceptance criterion
  ----------------------------------- -----------------------------------
  AC-01                               The application successfully reads
                                      the locally collected CSV file.

  AC-02                               At least 20 genuine entries are
                                      available in the dataset.

  AC-03                               Passengers can search using origin
                                      and destination.

  AC-04                               Intermediate stops are correctly
                                      matched in travel order.

  AC-05                               Reverse-direction searches do not
                                      produce incorrect matches.

  AC-06                               Reported and observed departure
                                      timings are displayed separately.

  AC-07                               Information source and verification
                                      date are displayed.

  AC-08                               Invalid records are identified and
                                      do not produce misleading results.

  AC-09                               No-results messages are displayed
                                      when no matching record exists.

  AC-10                               Stale records are identified using
                                      a configurable threshold.

  AC-11                               Routes are displayed using a linear
                                      sequence of stops.

  AC-12                               The interface works on mobile and
                                      desktop screen sizes.

  AC-13                               Basic automated tests cover route
                                      matching, validation and freshness.

  AC-14                               The application runs locally using
                                      the README instructions.

  AC-15                               The README includes actual output,
                                      limitations and the demonstration
                                      link.

  AC-16                               Research, fieldwork, reflection and
                                      AI conversation records are
                                      included.

  AC-17                               The public GitHub repository
                                      satisfies the assignment's
                                      submission requirements.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Scope and Implementation Principles

The following principles will guide implementation:

1.  **Accuracy over complexity:** Display only information supported by
    the collected data.
2.  **Transparency:** Show where information came from and when it was
    verified.
3.  **No fabricated information:** Missing or unverified values must
    remain missing or clearly identified.
4.  **Simple architecture:** Use Node.js, Express, CSV and Vanilla
    JavaScript without unnecessary infrastructure.
5.  **Separation of concerns:** Keep data reading, validation, business
    logic, API routes and frontend interactions separate.
6.  **Testability:** Keep core route-matching and validation functions
    independently testable.
7.  **Clear limitations:** Do not imply live tracking, guaranteed
    departures or geographical navigation.
8.  **Assignment compliance:** Prioritise genuine fieldwork, real data,
    personal reflection and demonstrable understanding.

------------------------------------------------------------------------

**End of Requirements Document**
