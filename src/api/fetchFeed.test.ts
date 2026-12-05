import assert from "node:assert/strict";
import test from "node:test";
import { fetchFeed } from "./fetchFeed.ts";

test("includes the HTTP status when the USGS request is unsuccessful", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("", { status: 503 });

  try {
    await assert.rejects(fetchFeed(), /USGS request failed \(503\)/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
