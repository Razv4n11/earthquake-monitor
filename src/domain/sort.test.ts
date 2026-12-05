import assert from "node:assert/strict";
import test from "node:test";
import { sortEvents, type SortDirection, type SortKey } from "./sort.ts";
import type { Earthquake } from "./types";

const events: Earthquake[] = [
  {
    id: "beta",
    magnitude: -0.5,
    magType: "ml",
    place: "Beta",
    time: 3,
    updated: 0,
    depthKm: 70,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
  {
    id: "alpha",
    magnitude: null,
    magType: null,
    place: "Alpha",
    time: 1,
    updated: 0,
    depthKm: 300,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
  {
    id: "gamma",
    magnitude: 4,
    magType: "ml",
    place: "Gamma",
    time: 2,
    updated: 0,
    depthKm: 10,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
];

const cases: Array<{
  key: SortKey;
  direction: SortDirection;
  expected: string[];
}> = [
  { key: "time", direction: "asc", expected: ["alpha", "gamma", "beta"] },
  { key: "time", direction: "desc", expected: ["beta", "gamma", "alpha"] },
  { key: "magnitude", direction: "asc", expected: ["beta", "gamma", "alpha"] },
  { key: "magnitude", direction: "desc", expected: ["gamma", "beta", "alpha"] },
  { key: "depthKm", direction: "asc", expected: ["gamma", "beta", "alpha"] },
  { key: "depthKm", direction: "desc", expected: ["alpha", "beta", "gamma"] },
  { key: "place", direction: "asc", expected: ["alpha", "beta", "gamma"] },
  { key: "place", direction: "desc", expected: ["gamma", "beta", "alpha"] },
];

for (const { key, direction, expected } of cases) {
  test(`sorts ${key} ${direction}`, () => {
    assert.deepEqual(
      sortEvents(events, key, direction).map((event) => event.id),
      expected,
    );
  });
}

test("keeps null magnitudes last in either direction", () => {
  for (const direction of ["asc", "desc"] as const) {
    assert.equal(sortEvents(events, "magnitude", direction).at(-1)?.magnitude, null);
  }
});

test("does not mutate the input array", () => {
  const originalOrder = events.map((event) => event.id);

  sortEvents(events, "place", "asc");

  assert.deepEqual(events.map((event) => event.id), originalOrder);
});
