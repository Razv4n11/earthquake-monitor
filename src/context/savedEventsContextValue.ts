import { createContext } from "react";
import type { Earthquake } from "../domain/types";
import type { SavedEvents } from "../domain/savedEvents";

export interface SavedEventsContextValue {
  events: SavedEvents;
  error: string | null;
  addEvent: (event: Earthquake) => void;
  removeEvent: (id: string) => void;
  clearEvents: () => void;
}

export const SavedEventsContext = createContext<SavedEventsContextValue | null>(null);
