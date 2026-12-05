import assert from "node:assert/strict";
import test from "node:test";
import { formatCoordinates, formatDepth, formatMagnitude } from "./format.ts";

test("formats null and negative magnitudes", () => {
  assert.equal(formatMagnitude(null), "N/A");
  assert.equal(formatMagnitude(-0.25), "-0.3");
});

test("formats depth values at and around category boundaries", () => {
  assert.equal(formatDepth(70), "70.0");
  assert.equal(formatDepth(300), "300.0");
  assert.equal(formatDepth(300.04), "300.0");
});

test("formats coordinates to three decimal places", () => {
  assert.equal(formatCoordinates(17.875333, -66.644667), "17.875, -66.645");
});
