import type { Earthquake } from "../domain/types.ts";

type SavedMap = Record<string, Earthquake>;
type Action =
  | { type: "add"; event: Earthquake }
  | { type: "remove"; id: string }
  | { type: "clear" };

export function reducer(state: SavedMap, action: Action): SavedMap {
  switch (action.type) {
    case "add":    return { ...state, [action.event.id]: action.event };
    case "remove": { const { [action.id]: _, ...rest } = state; return rest; }
    case "clear":  return {};
  }
}