/// <reference types="node" />

import assert from "node:assert/strict";
import test from "node:test";
import {
  applyFilters,
  isOutsideFeedDateWindow,
  validateFilters,
  type Filters,
} from "./filters.ts";
import type { Earthquake } from "./types";

const emptyFilters: Filters = {
  minMag: "",
  maxMag: "",
  minDepth: "",
  maxDepth: "",
  from: "",
  to: "",
  search: "",
};

const events: Earthquake[] = [
  {
    id: "negative",
    magnitude: -0.5,
    magType: "ml",
    place: "North Japan",
    time: new Date("2026-12-01T12:00:00").getTime(),
    updated: 0,
    depthKm: 5,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
  {
    id: "japan",
    magnitude: 2,
    magType: "ml",
    place: "South Japan",
    time: new Date("2026-12-02T12:00:00").getTime(),
    updated: 0,
    depthKm: 100,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
  {
    id: "null-magnitude",
    magnitude: null,
    magType: null,
    place: "Chile",
    time: new Date("2026-12-03T23:59:59.999").getTime(),
    updated: 0,
    depthKm: 400,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
  {
    id: "alaska",
    magnitude: 4,
    magType: "ml",
    place: "Alaska",
    time: new Date("2026-12-04T00:00:00").getTime(),
    updated: 0,
    depthKm: 50,
    lat: 0,
    lon: 0,
    url: "",
    status: "automatic",
    tsunami: false,
    felt: null,
  },
];

const ids = (filtered: Earthquake[]) => filtered.map((event) => event.id);

test("returns all events when filters are empty", () => {
  assert.deepEqual(ids(applyFilters(events, emptyFilters)), ids(events));
});

test("applies each magnitude and depth bound independently", () => {
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, minMag: "2" })), [
    "japan",
    "alaska",
  ]);
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, maxMag: "1" })), [
    "negative",
    "null-magnitude",
  ]);
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, minDepth: "100" })), [
    "japan",
    "null-magnitude",
  ]);
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, maxDepth: "50" })), [
    "negative",
    "alaska",
  ]);
});

test("allows valid negative magnitudes and filters them numerically", () => {
  assert.deepEqual(
    validateFilters({ ...emptyFilters, minMag: "-0.5" }),
    {},
  );
  assert.deepEqual(
    ids(applyFilters(events, { ...emptyFilters, maxMag: "-0.1" })),
    ["negative"],
  );
});

test("applies date bounds and includes the entire end day", () => {
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, from: "2026-12-02" })), [
    "japan",
    "null-magnitude",
    "alaska",
  ]);
  assert.deepEqual(ids(applyFilters(events, { ...emptyFilters, to: "2026-12-03" })), [
    "negative",
    "japan",
    "null-magnitude",
  ]);
});

test("trims and compares place searches without case sensitivity", () => {
  assert.deepEqual(
    ids(applyFilters(events, { ...emptyFilters, search: " JAPAN " })),
    ["negative", "japan"],
  );
});

test("combines magnitude, depth, date, and place filters", () => {
  assert.deepEqual(ids(applyFilters(events, {
    ...emptyFilters,
    minMag: "2",
    maxDepth: "150",
    from: "2026-12-02",
    to: "2026-12-04",
    search: "japan",
  })), ["japan"]);
});

test("reports invalid numeric values and values outside allowed limits", () => {
  assert.deepEqual(validateFilters({
    ...emptyFilters,
    minMag: "not a number",
    maxMag: "11",
    minDepth: "-11",
    maxDepth: "801",
  }), {
    minMag: "Enter a magnitude no greater than 10.",
    maxMag: "Enter a magnitude no greater than 10.",
    minDepth: "Enter a depth between -10 and 800 km.",
    maxDepth: "Enter a depth between -10 and 800 km.",
  });
});

test("reports reversed magnitude, depth, and date ranges", () => {
  assert.deepEqual(validateFilters({
    ...emptyFilters,
    minMag: "4",
    maxMag: "2",
    minDepth: "200",
    maxDepth: "100",
    from: "2026-12-03",
    to: "2026-12-02",
  }), {
    minMag: "Minimum can't be higher than maximum.",
    minDepth: "Minimum can't be higher than maximum.",
    from: "Start date must be on or before end date.",
  });
});

test("rejects malformed dates and searches longer than 100 characters", () => {
  const errors = validateFilters({
    ...emptyFilters,
    from: "2026-02-30",
    search: "x".repeat(101),
  });

  assert.equal(errors.from, "Enter a valid date.");
  assert.equal(errors.search, "Search is limited to 100 characters.");
});

test("accepts valid ranges and empty optional values", () => {
  assert.deepEqual(validateFilters({
    ...emptyFilters,
    minMag: "-0.5",
    maxMag: "4",
    minDepth: "0",
    maxDepth: "800",
    from: "2026-12-01",
    to: "2026-12-04",
  }), {});
});

test("treats the feed's date-window boundaries as inclusive", () => {
  const generated = new Date(2026, 11, 5, 12).getTime();

  assert.equal(isOutsideFeedDateWindow("2026-11-27", generated), true);
  assert.equal(isOutsideFeedDateWindow("2026-11-28", generated), false);
  assert.equal(isOutsideFeedDateWindow("2026-12-05", generated), false);
  assert.equal(isOutsideFeedDateWindow("2026-12-06", generated), true);
});

test("does not show the date-window hint for invalid inputs", () => {
  assert.equal(isOutsideFeedDateWindow("2026-02-30", Date.now()), false);
});
