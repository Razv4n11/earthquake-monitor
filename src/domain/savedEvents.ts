import type { Earthquake } from "./types";

export type SavedEvents = Record<string, Earthquake>;

export const SAVED_EVENTS_KEY = "eqm:saved:v1";
export const EMPTY_SAVED_EVENTS: SavedEvents = {};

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
