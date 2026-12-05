import { useContext } from "react";
import { SavedEventsContext } from "../context/savedEventsContextValue";

export function useSavedEvents() {
  const context = useContext(SavedEventsContext);
  if (context === null) {
    throw new Error("useSavedEvents must be used within a SavedEventsProvider.");
  }
  return context;
}
