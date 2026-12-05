# Earthquake Monitor: Project Plan

> **How to read this document**
> Sections 1 to 10 are the **original plan**, written on 2026-12-04 before any code existed. They are kept as written, even where the finished app turns out differently.
> Section 11 is an **append-only log**: when something changes, add a dated entry with the decision and the reason. Do not go back and edit sections 1 to 10 to match the finished app.
> Section 12 is filled in at the end with screenshots and a comparison of plan versus result.

---

## 1. Initial idea

### The problem

The USGS publishes near-real-time earthquake data as GeoJSON feeds. The data is open and reliable, but the raw feed is hard to read for a non-specialist:

- timestamps are epoch milliseconds in UTC
- coordinates are ordered `[longitude, latitude, depth]`, which is the opposite of what most people expect
- magnitude can be `null`, and `place` text is inconsistent
- the feed contains hundreds of events with no way to narrow them down

Most existing tools are either map-heavy or styled like alarms. There is room for a calm, readable table-based dashboard that helps people understand *where*, *when*, *how deep*, and *how large* recent earthquakes were.

### Intended users

| User | What they want |
|---|---|
| Curious general reader | See what has happened recently and find events in a place they care about |
| Student or learner | Understand magnitude and depth, and compare events |
| Course reviewer | See clear, explainable React code that meets the technical requirements |

### Goals

1. Load recent earthquake data and clearly show when the feed was last updated.
2. Let users filter by magnitude, depth, date range, and place text, and sort the results.
3. Let users open an event for details and save events they want to come back to.
4. Remember filter preferences and saved events between visits, using `localStorage` only.
5. Communicate responsibly: show the data source, explain that data can be revised, and make clear this is **not** an emergency-warning service.
6. Demonstrate core React skills: routing, reusable components, controlled forms with validation, custom Hooks, `useReducer` with Context, and a responsive, accessible Material UI interface.

### Why this idea was selected

- **One bounded API.** The USGS feed needs no authentication, no API key, and allows cross-origin requests, so no backend is needed.
- **Real data transformation.** GeoJSON to a flat model, epoch times to readable dates, and filtering and sorting give meaningful logic to write and test.
- **Natural fit for the requirements.** Filters give a controlled form with validation. Saved events give a shared-state feature. Filters and saves both need persistence.
- **Map is optional.** Leaving the map out keeps effort on React fundamentals rather than mapping configuration.
- **Responsible communication matters.** Earthquake data is sensitive, so the project has a real reason to practise careful wording and honest framing.

### What this project is not

It is not an alerting, forecasting, or safety tool. It must never be presented as one.

---

## 2. Scope

### Must-have features

- Load the USGS "past 7 days, M2.5+" GeoJSON feed and transform it into a flat data model.
- Show the **feed update time** (from `metadata.generated`) and the time the app last fetched it.
- Sortable, paginated table with time, magnitude, depth, place.
- Filters: magnitude range, depth range, date range, and search text, with validation.
- Event detail page.
- Save and unsave events; a Saved page.
- Persist filters and saved events in `localStorage`.
- Five routes, including a useful not-found page.
- Loading, empty, success, and error states wherever relevant.
- Disclaimer and data-source information on every page, plus an About page.
- Responsive Material UI interface with a custom theme.
- At least one custom Hook (`useFetch` and `useLocalStorage`).
- `useReducer` with Context for saved events.

### Optional features (only if must-haves are done and tested)

- "Largest event in current view" highlight.
- Small summary strip above the table (event count, strongest event, average depth).
- Quick filter chips for depth categories (shallow, intermediate, deep).

### Deliberately left out

| Left out | Reason |
|---|---|
| Map (Leaflet, OpenStreetMap tiles) | Tile servers would be a second external service, and configuration would consume the project |
| Charts and dashboards | Beyond the main user journey |
| CSV or JSON export | Not needed for the core journey |
| Authentication, accounts, sync across devices | Out of scope; `localStorage` only |
| Custom backend or proxy | Not necessary; the USGS feed allows direct browser requests |
| Push notifications, alerts, "danger" scoring | Would turn the project into a warning service, which it must not be |
| Multiple feeds and a feed selector | One fixed feed keeps the app focused; configurable screens are out of scope |
| Time zone or unit toggles, dark mode | Same reason; local time is shown with a visible zone label, and UTC is shown on the detail page |
| Auto-refresh, offline cache, virtualized lists | Extra complexity; manual refresh is enough |
| URL-synced filters | Filters persist in `localStorage`, which covers the need |
| Notes or comments on saved events | Not required; saved events store a read-only snapshot |

---

## 3. User journey

### Main tasks

| # | Task | Steps |
|---|---|---|
| T1 | Understand what's on screen | Open the app, read the feed status (source, update time, count) and the disclaimer |
| T2 | Find earthquakes of interest | Set filters (for example magnitude 4+, search "Japan"), see the count update, see an empty state if nothing matches |
| T3 | Reorder results | Click a column header to sort, click again to reverse, change page |
| T4 | Inspect one event | Click a row, read details on the event page, follow the link to the official USGS page, go back with filters intact |
| T5 | Save events | Star an event from the table or detail page |
| T6 | Review saved events | Open the Saved page, view saved events, remove one, or clear all |
| T7 | Return later | Revisit; filters and saved events are still there |
| T8 | Learn the terms | Open the About page for plain-language explanations and data limitations |
| T9 | Recover from problems | Retry after a network error, or follow the not-found page back to the dashboard |

### Primary path (start to finish)

```
Open app -> read feed status + disclaimer -> set a filter -> sort the table
-> open an event -> save it -> open Saved page -> close browser
-> reopen -> filters and saved event still there
```

### Error and edge paths

- Network failure on first load: error message with Retry button.
- Opening `/event/:id` for an event that has dropped out of the feed: friendly message, saved snapshot shown if one exists.
- Typing an invalid filter: inline validation message, table keeps showing the last valid results.
- Visiting a URL that does not exist: not-found page with links back.

---

## 4. Application structure

### Routes (5)

| Path | Page | Purpose |
|---|---|---|
| `/` | `DashboardPage` | Feed status, filters, sortable table |
| `/event/:id` | `EventDetailPage` | Full details for one event |
| `/saved` | `SavedPage` | Events the user saved |
| `/about` | `AboutPage` | Glossary, data source, limitations |
| `*` | `NotFoundPage` | Helpful not-found screen |

### Page responsibilities

| Page | Responsibilities |
|---|---|
| `DashboardPage` | Owns filter state (persisted), sort and pagination state; computes filtered and sorted events; composes `FeedStatus`, `FilterBar`, `EarthquakeTable` |
| `EventDetailPage` | Reads `:id`; looks up the event in the shared feed, falls back to the saved snapshot; renders loading, not-found, and success states |
| `SavedPage` | Reads saved events from context; renders the table or an empty state; offers clear-all with confirmation |
| `AboutPage` | Renders glossary from bundled JSON and data limitations |
| `NotFoundPage` | Explains the page doesn't exist and links to the dashboard and About page |

### Reusable components

| Component | Props (main) | Responsibility |
|---|---|---|
| `AppLayout` | none (uses `Outlet`) | App bar, navigation, footer, disclaimer; calls `useFetch` once and shares the feed via `Outlet` context |
| `FeedStatus` | `generated`, `fetchedAt`, `count`, `loading`, `onRefresh` | Source, update time, count, refresh button |
| `FilterBar` | `filters`, `errors`, `onChange`, `onReset` | Controlled filter inputs with validation messages |
| `EarthquakeTable` | `events`, `sort`, `onSortChange`, `page`, `rowsPerPage`, handlers | Sortable, paginated table |
| `SaveButton` | `event` | Star toggle using saved-events context |
| `MagnitudeChip` | `magnitude` | Neutral-coloured magnitude label |
| `StateMessage` | `variant`, `title`, `action` | Consistent loading, empty, and error messages |
| `Disclaimer` | none | The "not an emergency service" notice |

### Custom Hooks

| Hook | Responsibility |
|---|---|
| `useFetch(fetcher)` | Runs an async function with `AbortController`; returns `status` (`loading`, `error`, `success`), data or error, and `refetch` |
| `useLocalStorage(key, initial)` | `useState` that reads from and writes to `localStorage`, with safe fallback on bad or blocked storage |
| `useSavedEvents()` | Convenience hook over the saved-events context |

### Shared state

| State | Where it lives | Why |
|---|---|---|
| Feed data and fetch status | `AppLayout`, passed through `Outlet` context | Needed by Dashboard and Event detail; fetched once |
| Saved events | `SavedEventsContext` with `useReducer` (`add`, `remove`, `clear`), persisted to `localStorage` | Genuinely shared across table, detail page, and Saved page |
| Filters | `DashboardPage` via `useLocalStorage` | Local to one page but persisted |
| Sort, page, rows per page | `DashboardPage` `useState` (also used locally on `SavedPage`) | Transient view state |

### Planned folder structure

```
src/
  api/        fetchFeed.ts
  domain/     types.ts, transform.ts, filters.ts, sort.ts, format.ts
  hooks/      useFetch.ts, useLocalStorage.ts
  context/    SavedEventsContext.tsx
  components/ AppLayout, FeedStatus, FilterBar, EarthquakeTable, SaveButton,
              MagnitudeChip, StateMessage, Disclaimer
  pages/      DashboardPage, EventDetailPage, SavedPage, AboutPage, NotFoundPage
  content/    glossary.json
  fixtures/   sample-feed.json
  theme.ts
docs/
  plan.md
  screenshots/
```

---

## 5. Data model

### Main objects

**`Earthquake`** (normalized from one GeoJSON feature)

| Field | Type | Source in GeoJSON | Notes |
|---|---|---|---|
| `id` | string | `feature.id` | Unique, used in the route |
| `magnitude` | number or null | `properties.mag` | Can be null |
| `magType` | string or null | `properties.magType` | For example `ml`, `mb`, `mw` |
| `place` | string | `properties.place` | Fallback `"Unknown location"` |
| `time` | number | `properties.time` | Epoch ms, UTC |
| `updated` | number | `properties.updated` | Epoch ms, UTC |
| `depthKm` | number | `geometry.coordinates[2]` | Can be 0 or negative |
| `lat` | number | `geometry.coordinates[1]` | |
| `lon` | number | `geometry.coordinates[0]` | |
| `url` | string | `properties.url` | Official USGS event page |
| `status` | string | `properties.status` | `automatic` or `reviewed` |
| `tsunami` | boolean | `properties.tsunami === 1` | Informational flag only |
| `felt` | number or null | `properties.felt` | Number of felt reports |

**`Feed`**: `{ generated: number, events: Earthquake[] }`, where `generated` comes from `metadata.generated`.

**`Filters`**: all values held as strings so controlled inputs behave naturally.

```ts
interface Filters {
  minMag: string;  maxMag: string;
  minDepth: string; maxDepth: string;
  from: string;    to: string;      // yyyy-mm-dd
  search: string;
}
```

**`SortState`**: `{ key: "time" | "magnitude" | "depthKm" | "place"; direction: "asc" | "desc" }`

**`SavedMap`**: `Record<string, Earthquake>`, where the key is the event `id` and the value is a snapshot taken at save time.

**`GlossaryEntry`** (bundled JSON): `{ term: string, definition: string }`

### Example data (illustrative, not a real event)

```json
{
  "id": "us0000example",
  "magnitude": 4.6,
  "magType": "mb",
  "place": "112 km SW of Example Town, Chile",
  "time": 1764849600000,
  "updated": 1764850800000,
  "depthKm": 35.2,
  "lat": -33.12,
  "lon": -72.45,
  "url": "https://earthquake.usgs.gov/earthquakes/eventpage/us0000example",
  "status": "reviewed",
  "tsunami": false,
  "felt": 12
}
```

### Relationships

- `Feed` contains many `Earthquake` objects.
- `SavedMap` stores copies of `Earthquake` objects keyed by `id`. A saved event may no longer exist in the current `Feed`, which is why a snapshot is kept.
- `Filters` and `SortState` are applied to `Feed.events` to produce the visible list; they never modify the feed.

### Validation rules

| Field | Rule | Message (planned) |
|---|---|---|
| `minMag`, `maxMag` | Empty, or a number from 0 to 10 | "Enter a magnitude between 0 and 10." |
| Magnitude pair | If both set, min is less than or equal to max | "Minimum can't be higher than maximum." |
| `minDepth`, `maxDepth` | Empty, or a number from -10 to 800 (km) | "Enter a depth between -10 and 800 km." |
| Depth pair | If both set, min is less than or equal to max | "Minimum can't be higher than maximum." |
| `from`, `to` | Empty, or a valid `yyyy-mm-dd` date | "Enter a valid date." |
| Date pair | If both set, `from` is on or before `to` | "Start date must be on or before end date." |
| Date window | If a date falls outside the loaded 7-day feed, show a hint (not an error) | "This feed only covers the past 7 days." |
| `search` | Trimmed, case-insensitive, maximum 100 characters | "Search is limited to 100 characters." |
| Stored data | Invalid JSON or wrong shape in `localStorage` falls back to defaults, and missing fields merge with defaults | (silent fallback) |

Null magnitudes are treated as 0 when filtering and are sorted last.

---

## 6. Data source

### Primary API

**USGS Earthquake Hazards Program GeoJSON summary feed:** past 7 days:
`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson`

This is the **only** external API. It needs no key and allows cross-origin requests. The feed is regenerated roughly every minute, but the app only fetches on load and on manual refresh.

### Bundled JSON (read-only)

- `content/glossary.json`: plain-language definitions for the About page.
- `fixtures/sample-feed.json`: a saved copy of the feed used for tests and development. It is not shown to users as live data.

### `localStorage` (user-created data)

| Key | Contents |
|---|---|
| `eqm:filters:v1` | Current `Filters` object |
| `eqm:saved:v1` | `SavedMap` of saved events |

Keys are versioned so the stored shape can change later without breaking old data.

### Expected states

| Screen | Loading | Empty | Success | Error |
|---|---|---|---|---|
| Dashboard | Skeleton rows and "Loading feed..." | "No earthquakes match these filters" with Reset button | Table and feed status | "Couldn't load the USGS feed" with Retry |
| Event detail | Skeleton card | "No longer in the current feed" with USGS link and back link | Detail card | Same as Dashboard when the feed fails |
| Saved | Not applicable (local data) | "You haven't saved any events yet" with link to Dashboard | Table of saved events | Not applicable; storage read failures fall back to empty |
| About | Not applicable | Not applicable | Glossary and limitations | Not applicable (bundled data) |

### Known data caveats (to communicate in the UI)

- Automatic values can be revised; `status` shows whether an event is `automatic` or `reviewed`.
- Events can be removed or merged in later feed versions.
- The feed is a rolling 7-day, M2.5+ window, so counts are not a measure of long-term activity.
- Magnitude is logarithmic; depth is in kilometres.

---

## 7. Interface plan

### Wireframes

**Dashboard (desktop)**

```
+------------------------------------------------------------------+
| Earthquake Monitor            Dashboard   Saved   About          |
+------------------------------------------------------------------+
| Source: USGS, past 7 days, M2.5+                                 |
| Feed updated: 4 Dec 2026, 10:42 EET (3 min ago)   412 events [R] |
+------------------------------------------------------------------+
| Magnitude [min][max]  Depth km [min][max]  From [date] To [date] |
| Search place [____________]                      [Reset filters] |
+------------------------------------------------------------------+
| Showing 87 of 412 events                                         |
| Time v        Mag    Depth    Place                        Save  |
| 2h ago        4.6    35 km    112 km SW of ...              [*]  |
| 5h ago        3.1    10 km    ...                           [ ]  |
|                                        Rows 25  < 1-25 of 87 >   |
+------------------------------------------------------------------+
| Informational use only. Not an emergency alert service.          |
+------------------------------------------------------------------+
```

**Dashboard (mobile)**

```
+----------------------+
| Earthquake Monitor [=]|
+----------------------+
| USGS, past 7 days    |
| Updated 3 min ago [R]|
+----------------------+
| [Filters v]          |
|  (collapsible form,  |
|   fields stacked)    |
+----------------------+
| 87 of 412 events     |
| Time    Mag   Place  |
| 2h ago  4.6   112 .. |
| 5h ago  3.1   ...    |
| (depth hidden)       |
+----------------------+
| Not an emergency     |
| alert service.       |
+----------------------+
```

**Event detail**

```
+------------------------------------------+
| [< Back]                                 |
| M 4.6   112 km SW of Example Town, Chile |
| ---------------------------------------- |
| Time (local)   4 Dec 2026, 09:20 EET     |
| Time (UTC)     4 Dec 2026, 07:20 UTC     |
| Depth          35.2 km (shallow)         |
| Coordinates    -33.12, -72.45            |
| Status         Reviewed                  |
| Felt reports   12                        |
| [* Save]   [View on USGS (new tab)]      |
| What do magnitude and depth mean? ...    |
+------------------------------------------+
```

### Responsive layout decisions

- **Breakpoints:** MUI defaults (`xs` under 600px, `sm`, `md`, and up).
- **Filters:** a grid on `sm` and up; stacked fields on `xs`, inside a collapsible panel.
- **Table:** wrapped in `TableContainer` so it can scroll horizontally if needed; the depth column is hidden on `xs`; row text stays readable at 360px width.
- **Navigation:** top bar with compact links on small screens.
- **Touch targets:** buttons and icon buttons at least 40px.

### Planned Material UI components

| Need | Components |
|---|---|
| App shell | `ThemeProvider`, `CssBaseline`, `AppBar`, `Toolbar`, `Container`, `Box` |
| Navigation | `Button` with `NavLink`, optionally `Menu` on small screens |
| Feed status | `Typography`, `IconButton` with a refresh icon, `LinearProgress` |
| Filters | `TextField`, `Grid`, `Accordion` or `Collapse` for mobile, `Button` |
| Table | `Table`, `TableContainer`, `TableHead`, `TableBody`, `TableSortLabel`, `TablePagination` |
| Values | `Chip` (magnitude, status), `Tooltip` |
| States | `Skeleton`, `Alert`, `CircularProgress` |
| Detail | `Card`, `CardContent`, `Divider`, `Link` |
| Saving | `IconButton` with star icons |
| Confirmation | `Dialog` for "Clear all saved events" |
| About | `Accordion` for the glossary |

### Theme decisions

- Calm, neutral palette (blues and greys); **no alarm red** for magnitude or status.
- Magnitude shown as a chip with a number, never by colour alone.
- Typography scale with clear heading hierarchy.
- Default `size="small"` for form fields and tables, with roomy tap targets on mobile.

---

## 8. Accessibility plan

| Area | Plan |
|---|---|
| **Keyboard use** | Every control is reachable with Tab; sort headers, save buttons, pagination, filters, and the confirmation dialog all work with keyboard alone; focus is visible; dialogs trap and return focus |
| **Labels** | Every input has a visible `label`; icon-only buttons have `aria-label` (for example "Refresh feed", "Save event", "Remove saved event"); the save button uses `aria-pressed` |
| **Headings** | One `h1` per page, headings in order, with landmarks (`header`, `nav`, `main`, `footer`) |
| **Tables** | Real `<table>` semantics, `scope` on header cells, `aria-sort` on the sorted column, a caption or accessible name |
| **Rows and links** | Place text is a real link to the detail page, so row navigation works without a mouse |
| **Colour contrast** | Check the theme against WCAG AA (4.5:1 for text); never use colour alone for magnitude, depth, or status |
| **Alternative text** | The app uses icons rather than images; decorative icons are `aria-hidden`, meaningful ones are labelled; any image added later gets alt text |
| **Validation feedback** | Errors appear next to the field via `helperText`, linked with `aria-describedby`, and are not colour-only; invalid fields use `aria-invalid` |
| **Live updates** | Result count and loading/error messages sit in an `aria-live="polite"` region |
| **Time and units** | Always show a time zone label and units (km) in text |
| **Motion** | No flashing or auto-moving content |
| **Zoom and reflow** | Usable at 200% zoom and at 360px width without horizontal page scroll |
| **Testing** | Lighthouse was used for the accessibility check; its results are recorded in `screenshots/` |

---

## 9. Testing plan

### Logic that must be tested (unit tests, Node test runner)

| Area | Cases |
|---|---|
| `transformFeed` | Event count matches; coordinates map to the correct fields; null magnitude and missing place handled; `tsunami` converted to boolean |
| `applyFilters` | Each filter alone; all filters combined; empty filters return everything; null magnitude behaviour; search is case-insensitive and trimmed; date range includes the whole end day |
| `validateFilters` | Non-numeric input; out-of-range values; min greater than max (magnitude, depth, dates); valid input returns no errors |
| `sortEvents` | Ascending and descending for each key; nulls last; the original array is not mutated |
| `format` helpers | Magnitude `null` shows "N/A"; negative magnitude formatting; depth and coordinate formatting |
| Saved events reducer | `add`, `remove`, `clear`; adding twice does not duplicate; the previous state object is never mutated |
| `useLocalStorage` | Reads the initial value; writes on change; survives invalid JSON; survives storage throwing |
| `useFetch` | Moves from loading to success; moves to error on failure or non-OK response; `refetch` runs again; abort on unmount causes no state update |

### Component and journey tests (React Testing Library)

- Dashboard renders the table from fixture data, and the feed update time is visible.
- Typing an invalid filter shows an error message and does not crash.
- Clicking a column header changes the order.
- Saving an event adds it to the Saved page.
- Unknown route renders the not-found page; unknown event ID renders the event-not-found state.

### Manual test checklist

1. First visit with cleared `localStorage`.
2. Set filters, refresh the browser, and confirm filters persist.
3. Save an event, reload, and confirm it is still saved.
4. Turn the network off, reload, and confirm the error state and Retry work.
5. Open the detail page directly from a URL.
6. Test at 360px, 768px, and desktop widths.
7. Keyboard-only run through the full main journey.
8. Check that nothing in the wording suggests safety advice or alerts.

### Edge cases to check

- Zero results after filtering; 1 result; all results.
- Events with null magnitude, depth 0, or negative depth.
- Very long place names (truncation or wrapping).
- Saved event no longer present in the feed.
- `localStorage` unavailable (private mode) or containing corrupted data.
- Feed with zero events.
- Rapid typing in search (debounce).
- Date filter outside the 7-day window.

---

## 10. Task breakdown

| # | Session | Tasks | Done when |
|---|---|---|---|
| 1 | Foundation | Create Vite + React + TypeScript project; install dependencies; save `sample-feed.json`; write types, `transformFeed`, and its tests; write `fetchFeed` and `useFetch` | Real data is logged or rendered as a basic list; transform tests pass |
| 2 | Shell and routing | Theme; `AppLayout`; five routes; `NotFoundPage`; `Disclaimer`; `format` helpers with tests; `FeedStatus` | All routes work; feed update time displays; disclaimer visible |
| 3 | Table | `EarthquakeTable` with sorting and pagination; `sortEvents` and tests; `MagnitudeChip`; `StateMessage` for loading, error, and empty | Table sorts, pages, and shows all states |
| 4 | Filters and persistence | `Filters` type; `validateFilters` and `applyFilters` with tests; `FilterBar`; `useLocalStorage` and tests; wire filters to the table | Filters work alone and together, validation shows, filters survive a refresh |
| 5 | Saving and detail | Reducer and `SavedEventsContext`; `SaveButton`; `SavedPage`; `EventDetailPage` with all states; reducer tests | Save, unsave, and clear work and persist; detail page works from table and direct URL |
| 6 | About, polish, evidence | `glossary.json` and `AboutPage`; accessibility pass; responsive pass; wording review; run all tests; take screenshots; fill sections 11 and 12 of this document | Checklist in section 9 passes; screenshots saved; plan versus result written |

### Priority if time is short

1. Must-have features in the order above.
2. Tests for pure logic (transform, filters, sort, reducer).
3. Accessibility and responsive pass.
4. Optional features (largest-in-view highlight, summary strip, depth chips) only if everything else is complete.

---

## 11. Changes during development

### Log

### 2026-12-05: Core application implemented
- **Planned:** Five routes, reusable dashboard components, a glossary JSON file, shared saved-events Context, comprehensive logic and UI tests, and desktop/mobile screenshots.
- **Decision:** Implemented all five routes and the main dashboard, event-detail, saved-events, About, and not-found flows. Dashboard filtering, validation, sorting, pagination, and saving are currently page-level logic. Saved events and filters use `localStorage`; the About glossary is defined inline; the saved-events reducer is not connected to a Context provider. The test suite currently covers feed transformation only, and screenshots have not been captured.
- **Reason:** This entry records the implementation as it exists, including work that remains incomplete relative to the original plan, without rewriting the original scope or decisions.
- **Affected:** Sections 4, 7, 8, 9, and 10; `src/App.tsx`, `src/components/`, `src/domain/`, `src/hooks/`, and `src/pages/`.

### 2026-12-05: Glossary moved to JSON
- **Planned:** Keep the About page glossary in bundled `content/glossary.json`.
- **Decision:** Moved glossary terms and definitions into `src/content/glossary.json` and imported them in `src/pages/AboutPage.tsx`.
- **Reason:** Keep read-only glossary data separate from presentation code and match the original data organization.
- **Affected:** Sections 4, 6, and 12; `src/content/glossary.json` and `src/pages/AboutPage.tsx`.

### 2026-12-05: Date-window hint added
- **Planned:** Show an informational hint when a selected filter date falls outside the rolling seven-day feed.
- **Decision:** The dashboard compares valid selected dates with the feed's generated-time window and shows the hint without treating the date as invalid.
- **Reason:** Clarify that dates outside the feed window cannot return matching events.
- **Affected:** Sections 5 and 12; `src/pages/DashboardPage.tsx`.

### 2026-12-05: Dashboard components extracted
- **Planned:** Compose the dashboard from `FeedStatus`, `FilterBar`, and `EarthquakeTable`, with reusable `SaveButton`, `MagnitudeChip`, and `StateMessage` components.
- **Decision:** Extracted these UI components and kept dashboard filter, sorting, pagination, and persistence state in `DashboardPage`.
- **Reason:** Separate presentation responsibilities while preserving the page as the owner of dashboard state and event calculations.
- **Affected:** Sections 4 and 12; `src/components/` and `src/pages/DashboardPage.tsx`.

### 2026-12-05: Domain and journey tests added
- **Planned:** Cover the implemented filter, sort, storage, fetch, saved-event, formatting, and dashboard journeys.
- **Decision:** Added Node tests for domain logic and hooks, plus React Testing Library tests for dashboard filtering/sorting/saving and route states. Extracted shared filtering and sorting into `src/domain/filters.ts` and `src/domain/sort.ts`; negative magnitudes are now valid filter values.
- **Reason:** Exercise core behaviors independently and verify the user-facing flows with deterministic feed data.
- **Affected:** Sections 9 and 12; `src/domain/`, `src/hooks/`, `src/api/`, `src/context/`, and `src/pages/dashboard.test.ts`.

### 2026-12-05: Saved events shared through Context
- **Planned:** Use a reducer-backed Context for saved events, persisted to `localStorage` and shared by Dashboard, Event detail, and Saved pages.
- **Decision:** Added `SavedEventsProvider` and `useSavedEvents`; wired add, remove, and clear reducer actions into the pages and persisted changes through the existing storage hook.
- **Reason:** Keep all routes synchronized from one state source while preserving browser persistence and surfacing storage errors.
- **Affected:** Sections 4 and 12; `src/context/SavedEventsContext.tsx`, `src/hooks/useSavedEvents.ts`, `src/main.tsx`, and the saved-event pages.

### 2026-12-05: Mobile filter panel polished
- **Planned:** Collapse the dashboard filters on mobile and stack their fields, while keeping the desktop filter grid.
- **Decision:** Added a mobile-only accordion with an active-filter count and reset action; retained a two-column tablet and four-column desktop grid.
- **Reason:** Reduce vertical space on small screens without hiding whether filters are active or making them difficult to reset.
- **Affected:** Sections 5 and 12; `src/components/FilterBar.tsx`.

### 2026-12-05: Depth columns hidden on mobile
- **Planned:** Hide the depth column below the MUI `sm` breakpoint to reduce table width on phones.
- **Decision:** Hide depth headers and values in both dashboard and saved-event tables on `xs`, restoring them at `sm` and above.
- **Reason:** Keep the primary event information readable on narrow screens while retaining depth sorting and values on larger layouts.
- **Affected:** Sections 5 and 12; `src/components/EarthquakeTable.tsx` and `src/pages/SavedPage.tsx`.

### 2026-12-05: Accessibility review and screenshots completed
- **Planned:** Check accessibility and responsive behavior, capture desktop/mobile screenshots, and record completion evidence.
- **Decision:** Accessibility was checked and screenshots for the planned screens and states were added to the repository-root `screenshots/` directory.
- **Reason:** Complete the final review and evidence tasks from the project plan.
- **Affected:** Sections 8 and 12; `screenshots/`.

### 2026-12-05: Project README added
- **Planned:** Document the project purpose, features, setup, scripts, data source, and known limitations.
- **Decision:** Replaced the Vite starter README with project-specific documentation and corrected the About page to describe and link to the all-magnitude weekly feed the app actually uses.
- **Reason:** Give users accurate project setup and data-source information.
- **Affected:** Sections 4 and 12; `README.md` and `src/pages/AboutPage.tsx`.

### 2026-12-05: Feed changed to all magnitudes
- **Planned:** Use the USGS past-seven-days feed for magnitude 2.5 and above.
- **Decision:** Changed the app to use the USGS all-magnitude past-week feed.
- **Reason:** Users should decide for themselves what magnitude threshold to apply, rather than having the app impose a 2.5 minimum.
- **Affected:** Section 6; `src/api/fetchFeed.ts` and the About page's feed description and link.

### 2026-12-05: Local storage validation centralized
- **Planned:** Validate persisted data and fall back to defaults if it is invalid.
- **Decision:** Added a validator parameter to `useLocalStorage` and made it the shared read-and-validation path for saved events and filters. Invalid stored values fall back to defaults and surface a warning; filter data must contain all expected string fields.
- **Reason:** Keep persisted-data validation in one place instead of parsing and checking storage separately in each consumer.
- **Affected:** `src/hooks/useLocalStorage.ts`, `src/domain/filters.ts`, `src/domain/savedEvents.ts`, `src/context/SavedEventsContext.tsx`, and `src/pages/DashboardPage.tsx`.

---

## 12. Completion evidence

*Status updated on 2026-12-05. Accessibility has been checked, screenshots have been captured, and automated test coverage is in place.*

### Screenshots

| Screen | Desktop | Mobile |
|---|---|---|
| Dashboard (loaded, with filters applied) | [`dashboard-desktop.png`](../screenshots/dashboard-desktop.png) | [`dashboard-mobile.png`](../screenshots/dashboard-mobile.png) |
| Dashboard (empty state, error state) | [`empty-desktop.png`](../screenshots/empty-desktop.png), [`error-desktop.png`](../screenshots/error-desktop.png) | [`empty-mobile.png`](../screenshots/empty-mobile.png), [`error-mobile.png`](../screenshots/error-mobile.png) |
| Event detail | [`detail-desktop.png`](../screenshots/detail-desktop.png) | [`detail-mobile.png`](../screenshots/detail-mobile.png) |
| Saved events | [`saved-desktop.png`](../screenshots/saved-desktop.png) | [`saved-mobile.png`](../screenshots/saved-mobile.png) |
| About | [`about-desktop.png`](../screenshots/about-desktop.png) | [`about-mobile.png`](../screenshots/about-mobile.png) |
| Not found | [`notfound-desktop.png`](../screenshots/notfound-desktop.png) | [`notfound-mobile.png`](../screenshots/notfound-mobile.png) |

### Requirements checklist

| Requirement | Met? | Where / evidence |
|---|---|---|
| 3 to 5 routes with useful not-found page | Yes | `/`, `/event/:id`, `/saved`, `/about`, and `*` in `src/App.tsx`; `src/pages/NotFoundPage.tsx` |
| Reusable components with props | Yes | `FeedStatus`, `FilterBar`, `EarthquakeTable`, `SaveButton`, `MagnitudeChip`, `StateMessage`, `AppLayout`, and `Disclaimer` |
| Controlled forms, validation, immutable updates | Yes | Controlled filters in `src/pages/DashboardPage.tsx` and `src/components/FilterBar.tsx`; validation in `src/domain/filters.ts`; saved-event updates are immutable |
| At least one custom Hook | Yes | `src/hooks/useFetch.ts` and `src/hooks/useLocalStorage.ts` |
| Context or `useReducer` for a shared feature | Yes | `SavedEventsProvider` uses the saved-events reducer and `useSavedEvents` across dashboard, detail, and saved pages |
| Responsive Material UI with theme and accessible labels | Yes | MUI theme in `src/theme.ts`; responsive page layouts and labeled controls; accessibility checked |
| Loading, empty, success, and error states | Yes | Feed and event-detail states; saved-page empty and storage-error states |
| One primary public API only | Yes | USGS feed via `src/api/fetchFeed.ts` |
| Bundled JSON for read-only content, `localStorage` for user data | Yes | `src/content/glossary.json` and `src/fixtures/sample-feed.json`; filters and saved events use `localStorage` |
| Not presented as an emergency-warning service | Yes | Shared `src/components/Disclaimer.tsx` footer notice |

### Plan versus final result

| Area | Planned | Final | Notes |
|---|---|---|---|
| Routes | Dashboard, detail, saved, About, and not-found | All five routes are wired | Detail links open from dashboard event places |
| Components | Separate feed status, filter bar, table, save button, magnitude chip, and shared states | Dashboard composes the planned `FeedStatus`, `FilterBar`, `EarthquakeTable`, `SaveButton`, `MagnitudeChip`, and `StateMessage` components | Filter, sorting, pagination, and persistence state remain owned by the page |
| Shared state | Feed in layout context; saved events in reducer and Context | Feed is shared through `Outlet` context; saved events use Context and persist to `localStorage` | Filters remain page-local and persisted |
| Data model | Normalized `Earthquake` and `Feed` models | Implemented in `src/domain/types.ts` and `src/domain/transform.ts` | Feed uses `features` for the event collection |
| Filters and validation | Persisted magnitude, depth, dates, and place filters; show a hint for dates outside the feed window | Implemented with shared filter and sorting domain functions | Date-window boundaries, filter validation/application, negative magnitudes, and sorting are tested; dashboard state remains page-owned |
| Interface and responsiveness | Responsive MUI dashboard with calm theme | MUI theme and responsive layouts are applied | Mobile filters collapse with an active count and stacked fields; depth columns hide on xs in both event tables |
| Accessibility | Keyboard support, semantics, labels, and manual checks | Skip link, semantic tables, labels, accessible star controls, and visible sort feedback are implemented | Lighthouse was used; its accessibility results are recorded in `screenshots/lighthouse.png` |
| Testing | Unit and component/journey coverage across domain and UI | 51 tests run with `npm test` | Covers feed transformation, filters, sorting, formatting, saved-event reducer/provider, hooks, API errors, dashboard interactions, and route states |
| Scope (optional features, left out) | Optional highlight, summary strip, and depth chips | Not implemented | Maps, charts, alerts, and exports remain out of scope |

### Short reflection

The core user journeys and five routes match the plan, including feed loading, filtering, saving, event details, and responsible data-source messaging. The dashboard uses the planned presentation components, and saved events are shared through a reducer-backed Context while filters remain page-local. The glossary is bundled separately as JSON, as recorded in section 11. Accessibility has been checked, desktop/mobile screenshots are recorded above, and the project README documents setup, scripts, the actual USGS feed, and known limitations. The optional features listed as out of scope remain unimplemented.
