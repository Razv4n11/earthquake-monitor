import type { Earthquake } from "./types";

export type SavedEvents = Record<string, Earthquake>;

export const SAVED_EVENTS_KEY = "eqm:saved:v1";
export const EMPTY_SAVED_EVENTS: SavedEvents = {};
