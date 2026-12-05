import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useOutletContext } from "react-router-dom";
import type { Earthquake, Feed } from "../domain/types";
import {
  applyFilters,
  isOutsideFeedDateWindow,
  validateFilters,
  type FilterErrors,
  type Filters,
} from "../domain/filters";
import { sortEvents, type SortKey } from "../domain/sort";
import { useSavedEvents } from "../hooks/useSavedEvents";
import EarthquakeTable from "../components/EarthquakeTable";
import FeedStatus from "../components/FeedStatus";
import FilterBar from "../components/FilterBar";
import StateMessage from "../components/StateMessage";

type FeedContext =
  | { status: "loading"; refetch: () => void }
  | { status: "error"; error: string; refetch: () => void }
  | { status: "success"; data: Feed; fetchedAt: number; refetch: () => void };

const DEFAULT_FILTERS: Filters = {
  minMag: "",
  maxMag: "",
  minDepth: "",
  maxDepth: "",
  from: "",
  to: "",
  search: "",
};
const FILTERS_STORAGE_KEY = "eqm:filters:v1";
const ROWS_PER_PAGE = 25;

function readFilters(): Filters {
  try {
    const stored = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (!stored) return DEFAULT_FILTERS;

    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return DEFAULT_FILTERS;
    const values = parsed as Record<string, unknown>;
    const read = (key: keyof Filters) => {
      const value = values[key];
      return typeof value === "string" ? value : "";
    };
    return {
      minMag: read("minMag"),
      maxMag: read("maxMag"),
      minDepth: read("minDepth"),
      maxDepth: read("maxDepth"),
      from: read("from"),
      to: read("to"),
      search: read("search"),
    };
  } catch {
    return DEFAULT_FILTERS;
  }
}

function DashboardPage() {
  const feed = useOutletContext<FeedContext>();
  const savedEvents = useSavedEvents();
  const [filters, setFilters] = useState<Filters>(readFilters);
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const errors: FilterErrors = useMemo(() => validateFilters(filters), [filters]);
  const hasErrors = Object.keys(errors).length > 0;
  const dateOutsideFeedWindow = feed.status === "success" && [
    { value: filters.from, error: errors.from },
    { value: filters.to, error: errors.to },
  ].some(({ value, error }) =>
    Boolean(value && !error && isOutsideFeedDateWindow(value, feed.data.generated)),
  );
  const savedEventIds = useMemo(
    () => new Set(Object.keys(savedEvents.events)),
    [savedEvents.events],
  );

  useEffect(() => {
    try {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
    } catch {
      // Filters remain usable for this visit when browser storage is unavailable.
    }
  }, [filters]);

  const events = useMemo(() => {
    if (feed.status !== "success" || hasErrors) return [];
    return sortEvents(
      applyFilters(feed.data.features, filters),
      sortKey,
      sortDirection,
    );
  }, [feed, filters, hasErrors, sortDirection, sortKey]);

  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(0);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((direction) => direction === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection(key === "place" ? "asc" : "desc");
    }
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(0);
  };

  const toggleSavedEvent = (event: Earthquake) => {
    if (savedEvents.events[event.id]) {
      savedEvents.removeEvent(event.id);
    } else {
      savedEvents.addEvent(event);
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="overline" color="text.secondary">
          USGS · Past 7 days
        </Typography>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
          Earthquake dashboard
        </Typography>
      </Box>

      {feed.status === "loading" && (
        <StateMessage variant="loading" title="Loading the latest earthquake feed…" />
      )}
      {feed.status === "error" && (
        <StateMessage
          variant="error"
          title={`Couldn't load the USGS feed: ${feed.error}`}
          action={<Button color="inherit" size="small" onClick={feed.refetch}>Retry</Button>}
        />
      )}
      {feed.status === "success" && (
        <>
          {savedEvents.error && <Alert severity="warning">{savedEvents.error}</Alert>}
          <FeedStatus
            generated={feed.data.generated}
            fetchedAt={feed.fetchedAt}
            count={feed.data.features.length}
            onRefresh={feed.refetch}
          />
          <FilterBar
            filters={filters}
            errors={errors}
            canReset={JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS)}
            dateOutsideFeedWindow={dateOutsideFeedWindow}
            onChange={updateFilter}
            onReset={resetFilters}
          />

          <Box>
            <Typography variant="body2" sx={{ mb: 1 }} aria-live="polite">
              Showing {events.length} of {feed.data.features.length} earthquakes
            </Typography>
            {hasErrors ? (
              <Alert severity="warning">Correct the filter values to see matching earthquakes.</Alert>
            ) : events.length === 0 ? (
              <StateMessage
                variant="empty"
                title="No earthquakes match these filters. Try changing or resetting the filters."
              />
            ) : (
              <EarthquakeTable
                events={events}
                savedEventIds={savedEventIds}
                sortKey={sortKey}
                sortDirection={sortDirection}
                page={page}
                rowsPerPage={ROWS_PER_PAGE}
                onSortChange={toggleSort}
                onPageChange={setPage}
                onToggleSave={toggleSavedEvent}
              />
            )}
          </Box>
        </>
      )}
    </Stack>
  );
}

export default DashboardPage;
