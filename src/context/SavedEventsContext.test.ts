import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createElement, Fragment } from "react";
import { reducer } from "../domain/savedEvents.ts";
import type { Earthquake } from "../domain/types";
import { cleanup, fireEvent, render, screen } from "../testUtils/dom.ts";
import { SavedEventsProvider } from "./SavedEventsContext.tsx";
import { useSavedEvents } from "../hooks/useSavedEvents.ts";

const event: Earthquake = {
  id: "event-1",
  magnitude: -0.3,
  magType: "ml",
  place: "Test location",
  time: 1,
  updated: 2,
  depthKm: 3,
  lat: 4,
  lon: 5,
  url: "",
  status: "automatic",
  tsunami: false,
  felt: null,
};

function SavedEventsConsumer({ label }: { label: string }) {
  const { events, error, addEvent, removeEvent, clearEvents } = useSavedEvents();
  return createElement(
    "section",
    null,
    createElement("output", { "data-testid": `${label}-count` }, Object.keys(events).length),
    createElement("p", null, error),
    createElement("button", { onClick: () => addEvent(event) }, `Add from ${label}`),
    createElement("button", { onClick: () => removeEvent(event.id) }, `Remove from ${label}`),
    createElement("button", { onClick: clearEvents }, `Clear from ${label}`),
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

test("adds and removes saved events immutably", () => {
  const initial = { existing: { ...event, id: "existing" } };
  const withAdded = reducer(initial, { type: "add", event });
  const withRemoved = reducer(withAdded, { type: "remove", id: "existing" });

  assert.deepEqual(Object.keys(initial), ["existing"]);
  assert.deepEqual(Object.keys(withAdded), ["existing", "event-1"]);
  assert.deepEqual(Object.keys(withRemoved), ["event-1"]);
  assert.notEqual(withAdded, initial);
  assert.notEqual(withRemoved, withAdded);
});

test("adding an existing event replaces its snapshot without duplicating it", () => {
  const state = { [event.id]: event };
  const updatedEvent = { ...event, place: "Updated location" };
  const result = reducer(state, { type: "add", event: updatedEvent });

  assert.deepEqual(Object.keys(result), [event.id]);
  assert.equal(result[event.id].place, "Updated location");
  assert.equal(state[event.id].place, "Test location");
});

test("clears saved events without mutating the previous state", () => {
  const state = { [event.id]: event };
  const result = reducer(state, { type: "clear" });

  assert.deepEqual(result, {});
  assert.deepEqual(Object.keys(state), [event.id]);
});

test("shares saved state across consumers and persists reducer updates", () => {
  render(createElement(
    SavedEventsProvider,
    null,
    createElement(
      Fragment,
      null,
      createElement(SavedEventsConsumer, { label: "first" }),
      createElement(SavedEventsConsumer, { label: "second" }),
    ),
  ));

  fireEvent.click(screen.getByRole("button", { name: "Add from first" }));

  assert.equal(screen.getByTestId("first-count").textContent, "1");
  assert.equal(screen.getByTestId("second-count").textContent, "1");
  assert.equal(
    window.localStorage.getItem("eqm:saved:v1"),
    JSON.stringify({ [event.id]: event }),
  );
});

test("loads persisted events, reports malformed saved data, and clears state", () => {
  window.localStorage.setItem("eqm:saved:v1", JSON.stringify({ [event.id]: event }));
  const view = render(createElement(
    SavedEventsProvider,
    null,
    createElement(SavedEventsConsumer, { label: "saved" }),
  ));

  assert.equal(screen.getByTestId("saved-count").textContent, "1");
  fireEvent.click(screen.getByRole("button", { name: "Clear from saved" }));
  assert.equal(screen.getByTestId("saved-count").textContent, "0");
  assert.equal(window.localStorage.getItem("eqm:saved:v1"), "{}");

  view.unmount();
  window.localStorage.setItem("eqm:saved:v1", JSON.stringify({ invalid: {} }));
  render(createElement(
    SavedEventsProvider,
    null,
    createElement(SavedEventsConsumer, { label: "invalid" }),
  ));

  assert.equal(screen.getByTestId("invalid-count").textContent, "0");
  assert.match(
    screen.getByText("Saved-event data in browser storage has an invalid format.").textContent ?? "",
    /invalid format/,
  );
});
