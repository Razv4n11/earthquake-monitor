import type { Earthquake } from "./types";

const FEED_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export interface Filters {
  minMag: string;
  maxMag: string;
  minDepth: string;
  maxDepth: string;
  from: string;
  to: string;
  search: string;
}

const FILTER_KEYS = [
  "minMag",
  "maxMag",
  "minDepth",
  "maxDepth",
  "from",
  "to",
  "search",
] as const satisfies readonly (keyof Filters)[];

export type FilterErrors = Partial<Record<keyof Filters, string>>;

export function isFilters(value: unknown): value is Filters {
  return typeof value === "object" && value !== null && !Array.isArray(value) &&
    FILTER_KEYS.every((key) => typeof (value as Record<string, unknown>)[key] === "string");
}

export function applyFilters(events: Earthquake[], filters: Filters): Earthquake[] {
  const from = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : null;
  const to = filters.to ? new Date(`${filters.to}T23:59:59.999`).getTime() : null;
  const search = filters.search.trim().toLocaleLowerCase();
  const minMag = filters.minMag ? Number(filters.minMag) : null;
  const maxMag = filters.maxMag ? Number(filters.maxMag) : null;
  const minDepth = filters.minDepth ? Number(filters.minDepth) : null;
  const maxDepth = filters.maxDepth ? Number(filters.maxDepth) : null;

  return events.filter((event) => {
    const magnitude = event.magnitude ?? 0;
    return (minMag === null || magnitude >= minMag) &&
      (maxMag === null || magnitude <= maxMag) &&
      (minDepth === null || event.depthKm >= minDepth) &&
      (maxDepth === null || event.depthKm <= maxDepth) &&
      (from === null || event.time >= from) &&
      (to === null || event.time <= to) &&
      (!search || event.place.toLocaleLowerCase().includes(search));
  });
}

function toLocalDateInputValue(timestamp: number): string {
  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isOutsideFeedDateWindow(dateValue: string, generated: number): boolean {
  const selectedDate = new Date(`${dateValue}T00:00:00`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dateValue) ||
    Number.isNaN(selectedDate.getTime()) ||
    toLocalDateInputValue(selectedDate.getTime()) !== dateValue ||
    !Number.isFinite(generated)
  ) {
    return false;
  }

  const firstFeedDate = toLocalDateInputValue(generated - FEED_WINDOW_MS);
  const lastFeedDate = toLocalDateInputValue(generated);
  return dateValue < firstFeedDate || dateValue > lastFeedDate;
}

export function validateFilters(filters: Filters): FilterErrors {
  const errors: FilterErrors = {};
  const validateNumber = (
    key: "minMag" | "maxMag" | "minDepth" | "maxDepth",
    min: number | null,
    max: number,
    message: string,
  ) => {
    const value = filters[key];
    if (!value) return;
    const number = Number(value);
    if (!Number.isFinite(number) || (min !== null && number < min) || number > max) {
      errors[key] = message;
    }
  };

  validateNumber("minMag", null, 10, "Enter a magnitude no greater than 10.");
  validateNumber("maxMag", null, 10, "Enter a magnitude no greater than 10.");
  validateNumber("minDepth", -10, 800, "Enter a depth between -10 and 800 km.");
  validateNumber("maxDepth", -10, 800, "Enter a depth between -10 and 800 km.");

  if (!errors.minMag && !errors.maxMag && filters.minMag && filters.maxMag &&
      Number(filters.minMag) > Number(filters.maxMag)) {
    errors.minMag = "Minimum can't be higher than maximum.";
  }
  if (!errors.minDepth && !errors.maxDepth && filters.minDepth && filters.maxDepth &&
      Number(filters.minDepth) > Number(filters.maxDepth)) {
    errors.minDepth = "Minimum can't be higher than maximum.";
  }

  const validDate = (value: string) => {
    if (!value) return true;
    const date = new Date(`${value}T00:00:00.000Z`);
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value;
  };
  if (!validDate(filters.from)) errors.from = "Enter a valid date.";
  if (!validDate(filters.to)) errors.to = "Enter a valid date.";
  if (!errors.from && !errors.to && filters.from && filters.to && filters.from > filters.to) {
    errors.from = "Start date must be on or before end date.";
  }
  if (filters.search.length > 100) errors.search = "Search is limited to 100 characters.";

  return errors;
}
