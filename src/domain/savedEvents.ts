import type { Earthquake } from "./types";

export type SavedEvents = Record<string, Earthquake>;

export const SAVED_EVENTS_KEY = "eqm:saved:v1";
export const EMPTY_SAVED_EVENTS: SavedEvents = {};

function isEarthquake(value: unknown): value is Earthquake {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const event = value as Record<string, unknown>;
  return typeof event.id === "string" &&
    (typeof event.magnitude === "number" || event.magnitude === null) &&
    (typeof event.magType === "string" || event.magType === null) &&
    typeof event.place === "string" &&
    typeof event.time === "number" &&
    typeof event.updated === "number" &&
    typeof event.depthKm === "number" &&
    typeof event.lat === "number" &&
    typeof event.lon === "number" &&
    typeof event.url === "string" &&
    typeof event.status === "string" &&
    typeof event.tsunami === "boolean" &&
    (typeof event.felt === "number" || event.felt === null);
}

export function isSavedEvents(value: unknown): value is SavedEvents {
  return typeof value === "object" && value !== null && !Array.isArray(value) &&
    Object.entries(value).every(([id, event]) => isEarthquake(event) && event.id === id);
}

type SavedEventsAction =
  | { type: "add"; event: Earthquake }
  | { type: "remove"; id: string }
  | { type: "clear" };

export function reducer(state: SavedEvents, action: SavedEventsAction): SavedEvents {
  switch (action.type) {
    case "add":
      return { ...state, [action.event.id]: action.event };
    case "remove": {
      const { [action.id]: _, ...remaining } = state;
      return remaining;
    }
    case "clear":
      return {};
  }
}
