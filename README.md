# Earthquake Monitor

Earthquake Monitor is a responsive dashboard for exploring recent earthquake activity reported by the USGS. It is intended for informational and educational use, not for emergency alerts or safety decisions.

## Features

- Browse the current USGS earthquake feed in a sortable, paginated table.
- Filter events by magnitude, depth, date, and place.
- Open event details and follow links to the official USGS event page.
- Save events and revisit them later on the Saved page.
- Keep saved events and filter preferences in this browser.
- View feed update and fetch times, data limitations, and a glossary of earthquake terms.
- Use the interface on desktop and mobile layouts.

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (Vite 8 requirement)
- npm

## Getting started

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Project structure

```text
docs/             Project plan and documentation
  screenshots/    Desktop and mobile screenshots
public/           Static files served as-is
src/
  api/            USGS feed requests
  assets/         Imported assets
  components/     Shared interface components
  context/        Shared React context providers
  content/        Bundled content, including the glossary
  domain/         Data types, transformations, filtering, and sorting
  fixtures/       Sample feed data for tests
  hooks/          Reusable React hooks
  pages/          Route-level pages and page tests
  test/           Test setup
  testUtils/      Shared test helpers
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npm test` | Run the test suite |

## Data source

The app fetches the USGS Earthquake Hazards Program's **All Earthquakes, Past Week** GeoJSON summary feed:

<https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson>

The feed is public and does not require an API key. The app fetches it when opened and when manually refreshed; it does not refresh automatically. USGS event information can be revised, removed, or merged as it is reviewed.

## Known limitations

- The feed covers only the past seven days, so it is not suitable for long-term records or trend comparisons. Date filters cannot show events outside the loaded feed window.
- An internet connection is needed to fetch the live feed. There is no offline feed cache.
- Saved events and filter preferences are stored in browser `localStorage` on this device. They are not synced across browsers or devices and may be cleared with browser data.
- The app does not provide maps, forecasts or notifications.

**For informational and educational use only. This is not an emergency alert or early-warning service. Consult official local authorities and the USGS website for safety information.**
