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
  isSavedEvents,
  reducer,
  SAVED_EVENTS_KEY,
} from "../domain/savedEvents";
import type { Earthquake } from "../domain/types";
import { useLocalStorage } from "../hooks/useLocalStorage";

export function SavedEventsProvider({ children }: { children: ReactNode }) {
  const storage = useLocalStorage(SAVED_EVENTS_KEY, EMPTY_SAVED_EVENTS, isSavedEvents);
  const [events, dispatch] = useReducer(reducer, storage.value);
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

  const error = storage.error;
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
