import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { SavedEventsContext } from "./savedEventsContextValue";
import {
  EMPTY_SAVED_EVENTS,
  reducer,
  SAVED_EVENTS_KEY,
  type SavedEvents,
} from "../domain/savedEvents";
import type { Earthquake } from "../domain/types";
import { useLocalStorage } from "../hooks/useLocalStorage";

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

function isSavedEvents(value: unknown): value is SavedEvents {
  return typeof value === "object" && value !== null && !Array.isArray(value) &&
    Object.entries(value).every(([id, event]) => isEarthquake(event) && event.id === id);
}

function normalizeSavedEvents(value: unknown): SavedEvents {
  return isSavedEvents(value) ? value : EMPTY_SAVED_EVENTS;
}

export function SavedEventsProvider({ children }: { children: ReactNode }) {
  const storage = useLocalStorage<unknown>(SAVED_EVENTS_KEY, EMPTY_SAVED_EVENTS);
  const [events, dispatch] = useReducer(reducer, storage.value, normalizeSavedEvents);
  const lastPersistedValue = useRef(JSON.stringify(events));
  const persistEvents = storage.setValue;

  useEffect(() => {
    const serialized = JSON.stringify(events);
    if (serialized === lastPersistedValue.current) return;

    lastPersistedValue.current = serialized;
    persistEvents(events);
  }, [events, persistEvents]);

  const addEvent = useCallback((event: Earthquake) => {
    dispatch({ type: "add", event });
  }, []);
  const removeEvent = useCallback((id: string) => {
    dispatch({ type: "remove", id });
  }, []);
  const clearEvents = useCallback(() => {
    dispatch({ type: "clear" });
  }, []);

  const error = storage.error ??
    (isSavedEvents(storage.value) ? null : "Saved-event data in browser storage has an invalid format.");
  const value = useMemo(
    () => ({ events, error, addEvent, removeEvent, clearEvents }),
    [events, error, addEvent, removeEvent, clearEvents],
  );

  return (
    <SavedEventsContext.Provider value={value}>
      {children}
    </SavedEventsContext.Provider>
  );
}
