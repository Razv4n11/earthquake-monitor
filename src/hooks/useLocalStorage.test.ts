import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { act, cleanup, renderHook } from "../testUtils/dom.ts";
import { useLocalStorage } from "./useLocalStorage.ts";

interface CountValue {
  count: number;
}

function isCountValue(value: unknown): value is CountValue {
  return typeof value === "object" && value !== null &&
    "count" in value && typeof value.count === "number";
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

test("uses the initial value when there is no stored value", () => {
  const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }, isCountValue));

  assert.deepEqual(result.current.value, { count: 0 });
  assert.equal(result.current.error, null);
});

test("reads stored JSON and persists changes", () => {
  window.localStorage.setItem("test-key", JSON.stringify({ count: 3 }));
  const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }, isCountValue));

  assert.deepEqual(result.current.value, { count: 3 });
  act(() => result.current.setValue({ count: 4 }));

  assert.deepEqual(result.current.value, { count: 4 });
  assert.equal(window.localStorage.getItem("test-key"), '{"count":4}');
  assert.equal(result.current.error, null);
});

test("falls back to the initial value and reports invalid stored JSON", () => {
  window.localStorage.setItem("test-key", "{");
  const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }, isCountValue));

  assert.deepEqual(result.current.value, { count: 0 });
  assert.match(result.current.error ?? "", /Could not read saved data/);
});

test("falls back to the initial value and reports stored values rejected by the validator", () => {
  window.localStorage.setItem("test-key", JSON.stringify({ count: "invalid" }));
  const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }, isCountValue));

  assert.deepEqual(result.current.value, { count: 0 });
  assert.match(result.current.error ?? "", /invalid format/);
});

test("reports storage read and write failures without losing the current value", () => {
  const originalStorage = window.localStorage;
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    },
  });

  try {
    const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }, isCountValue));
    assert.deepEqual(result.current.value, { count: 0 });
    assert.match(result.current.error ?? "", /Could not read saved data from browser storage: blocked/);

    act(() => result.current.setValue({ count: 1 }));

    assert.deepEqual(result.current.value, { count: 1 });
    assert.match(result.current.error ?? "", /Could not save data to browser storage: blocked/);
  } finally {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: originalStorage,
    });
  }
});
