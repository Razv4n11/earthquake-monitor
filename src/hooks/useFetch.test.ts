import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { act, cleanup, renderHook, waitFor } from "../testUtils/dom.ts";
import { useFetch } from "./useFetch.ts";

afterEach(cleanup);

test("transitions from loading to success", async () => {
  const fetcher = async () => "feed";
  const { result } = renderHook(() => useFetch(fetcher));

  assert.equal(result.current.status as string, "loading");
  await waitFor(() => assert.equal(result.current.status, "success"));
  await waitFor(() => {
    if (result.current.status !== "success") throw new Error("Fetch has not succeeded");
    assert.equal(result.current.data, "feed");
    assert.ok(result.current.fetchedAt > 0);
  });
});

test("transitions to error when the fetcher rejects", async () => {
  const fetcher = async () => {
    throw new Error("network unavailable");
  };
  const { result } = renderHook(() => useFetch(fetcher));

  await waitFor(() => {
    if (result.current.status !== "error") throw new Error("Fetch has not failed");
    assert.equal(result.current.error, "network unavailable");
  });
});

test("refetch runs the fetcher again", async () => {
  let calls = 0;
  const fetcher = async () => `feed-${++calls}`;
  const { result } = renderHook(() => useFetch(fetcher));

  await waitFor(() => assert.equal(result.current.status, "success"));
  await act(async () => {
    result.current.refetch();
  });
  await waitFor(() => {
    assert.equal(calls, 2);
    if (result.current.status !== "success") throw new Error("Refetch has not succeeded");
    assert.equal(result.current.data, "feed-2");
  });
});

test("aborts an in-flight request when unmounted", () => {
  let signal: AbortSignal | undefined;
  const fetcher = (requestSignal: AbortSignal) => {
    signal = requestSignal;
    return new Promise<string>(() => {});
  };
  const { unmount } = renderHook(() => useFetch(fetcher));

  unmount();

  assert.equal(signal?.aborted, true);
});
