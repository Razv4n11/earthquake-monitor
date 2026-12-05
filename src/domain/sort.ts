import type { Earthquake } from "./types";

export type SortKey = "time" | "magnitude" | "depthKm" | "place";
export type SortDirection = "asc" | "desc";

export function sortEvents(
  events: Earthquake[],
  sortKey: SortKey,
  sortDirection: SortDirection,
): Earthquake[] {
  return [...events].sort((a, b) => {
    if (sortKey === "place") {
      const comparison = a.place.localeCompare(b.place);
      return sortDirection === "asc" ? comparison : -comparison;
    }

    const left = a[sortKey];
    const right = b[sortKey];
    if (sortKey === "magnitude" && (left === null || right === null)) {
      if (left === right) return 0;
      return left === null ? 1 : -1;
    }

    const comparison = Number(left) - Number(right);
    return sortDirection === "asc" ? comparison : -comparison;
  });
}
