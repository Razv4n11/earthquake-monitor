import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createElement } from "react";
import { StyledEngineProvider } from "@mui/material";
import {
  Link,
  MemoryRouter,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import type { Feed, Earthquake } from "../domain/types";
import { SAVED_EVENTS_KEY } from "../domain/savedEvents";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "../testUtils/dom.ts";
import theme from "../theme";
import { SavedEventsProvider } from "../context/SavedEventsContext.tsx";
import DashboardPage from "./DashboardPage.tsx";
import EventDetailPage from "./EventDetailPage.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import SavedPage from "./SavedPage.tsx";

const makeEvent = (
  id: string,
  place: string,
  magnitude: number | null,
  time: number,
): Earthquake => ({
  id,
  magnitude,
  magType: "ml",
  place,
  time,
  updated: time,
  depthKm: 10,
  lat: 1,
  lon: 2,
  url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`,
  status: "automatic",
  tsunami: false,
  felt: null,
});

const feed: Feed = {
  generated: Date.UTC(2026, 11, 5, 12),
  features: [
    makeEvent("negative", "Small Alaska Event", -0.5, Date.UTC(2026, 11, 5, 11)),
    makeEvent("positive", "Large Japan Event", 3, Date.UTC(2026, 11, 5, 10)),
  ],
};

const feedContext = {
  status: "success" as const,
  data: feed,
  fetchedAt: Date.UTC(2026, 11, 5, 12, 1),
  refetch: () => {},
};

function FeedOutlet() {
  return createElement(Outlet, { context: feedContext });
}

function TestApp({ initialEntry = "/" }: { initialEntry?: string }) {
  return createElement(
    StyledEngineProvider,
    { injectFirst: true },
    createElement(
      ThemeProvider,
      { theme },
      createElement(
        SavedEventsProvider,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: [initialEntry] },
          createElement(Link, { to: "/saved" }, "Open saved page"),
          createElement(
            Routes,
            null,
            createElement(
              Route,
              { element: createElement(FeedOutlet) },
              createElement(Route, { path: "/", element: createElement(DashboardPage) }),
              createElement(Route, {
                path: "/event/:id",
                element: createElement(EventDetailPage),
              }),
            ),
            createElement(Route, { path: "/saved", element: createElement(SavedPage) }),
            createElement(Route, { path: "*", element: createElement(NotFoundPage) }),
          ),
        ),
      ),
    ),
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

test("renders feed status and events from the current feed", () => {
  render(createElement(TestApp));

  assert.ok(screen.getByText(/Feed updated/));
  assert.ok(screen.getByRole("link", { name: "Small Alaska Event" }));
  assert.ok(screen.getByRole("link", { name: "Large Japan Event" }));
});

test("falls back and warns when stored filters fail validation", () => {
  window.localStorage.setItem(
    "eqm:filters:v1",
    JSON.stringify({ minMag: "3" }),
  );
  render(createElement(TestApp));

  assert.ok(screen.getByText(/Could not read saved data from browser storage/));
  assert.equal(
    (screen.getByRole("spinbutton", { name: "Min magnitude" }) as HTMLInputElement).value,
    "",
  );
});

test("shows validation feedback for invalid filters without crashing", () => {
  render(createElement(TestApp));
  fireEvent.change(screen.getByRole("spinbutton", { name: "Min magnitude" }), {
    target: { value: "11" },
  });

  assert.ok(screen.getByText("Enter a magnitude no greater than 10."));
  assert.ok(screen.getByText("Correct the filter values to see matching earthquakes."));
});

test("accepts a negative magnitude filter and displays matching events", () => {
  render(createElement(TestApp));
  const maxMagnitude = screen.getByRole("spinbutton", {
    name: "Max magnitude",
  }) as HTMLInputElement;
  fireEvent.change(maxMagnitude, {
    target: { value: "-0.1" },
  });

  assert.equal(maxMagnitude.value, "-0.1");
  assert.equal(maxMagnitude.getAttribute("min"), null);
  assert.ok(screen.getByRole("link", { name: "Small Alaska Event" }));
  assert.equal(screen.queryByRole("link", { name: "Large Japan Event" }), null);
  assert.ok(screen.getByText("Showing 1 of 2 earthquakes"));
});

test("changes event order when a table column is selected", () => {
  render(createElement(TestApp));
  const table = screen.getByRole("table", { name: "Recent earthquakes" });
  const rowPlaces = () => within(table).getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent ?? "");

  assert.match(rowPlaces()[0], /Small Alaska Event/);
  fireEvent.click(screen.getByRole("button", { name: "Place" }));
  assert.match(rowPlaces()[0], /Large Japan Event/);
  assert.equal(
    within(table).getByRole("columnheader", { name: "Place" }).getAttribute("aria-sort"),
    "ascending",
  );
});

test("saving a dashboard event makes it available on the Saved page", () => {
  render(createElement(TestApp));
  fireEvent.click(screen.getByRole("button", {
    name: "Save Small Alaska Event to saved events",
  }));
  fireEvent.click(screen.getByRole("link", { name: "Open saved page" }));

  assert.ok(screen.getByText("1 saved event"));
  assert.ok(screen.getByRole("link", { name: "Small Alaska Event" }));
  const persistedEvents = JSON.parse(
    window.localStorage.getItem(SAVED_EVENTS_KEY) ?? "{}",
  ) as Record<string, Earthquake>;
  assert.equal(persistedEvents.negative.place, "Small Alaska Event");
});

test("shows the not-found page for an unknown route", () => {
  render(createElement(TestApp, { initialEntry: "/missing" }));

  assert.ok(screen.getByRole("heading", { name: "Page not found" }));
});

test("shows the event-not-found state for an unknown event ID", () => {
  render(createElement(TestApp, { initialEntry: "/event/missing" }));

  assert.ok(screen.getByText(
    "This earthquake is no longer in the current feed and no saved snapshot is available.",
  ));
});
