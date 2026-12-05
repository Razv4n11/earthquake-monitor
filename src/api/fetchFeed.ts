import transformFeed from "../domain/transform.ts";
import type { Feed } from "../domain/types.ts";

const FEED_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson";

export async function fetchFeed(signal?: AbortSignal): Promise<Feed> {
  const res = await fetch(FEED_URL, { signal });
  if (!res.ok) throw new Error(`USGS request failed (${res.status})`);
  return transformFeed(await res.json());
}