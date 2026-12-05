import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Link as MuiLink,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import { Link as RouterLink, useOutletContext } from "react-router-dom";
import type { Feed } from "../domain/types";
import {
  EMPTY_SAVED_EVENTS,
  SAVED_EVENTS_KEY,
} from "../domain/savedEvents";
import { formatDateTime, formatDepth, formatMagnitude } from "../domain/format";
import { useLocalStorage } from "../hooks/useLocalStorage";

interface Filters {
  minMag: string;
  maxMag: string;
  minDepth: string;
  maxDepth: string;
  from: string;
  to: string;
  search: string;
}

type SortKey = "time" | "magnitude" | "depthKm" | "place";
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

function validateFilters(filters: Filters): Partial<Record<keyof Filters, string>> {
  const errors: Partial<Record<keyof Filters, string>> = {};
  const validateNumber = (
    key: "minMag" | "maxMag" | "minDepth" | "maxDepth",
    min: number,
    max: number,
    message: string,
  ) => {
    const value = filters[key];
    if (!value) return;
    const number = Number(value);
    if (!Number.isFinite(number) || number < min || number > max) errors[key] = message;
  };

  validateNumber("minMag", 0, 10, "Enter a magnitude between 0 and 10.");
  validateNumber("maxMag", 0, 10, "Enter a magnitude between 0 and 10.");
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

function DashboardPage() {
  const feed = useOutletContext<FeedContext>();
  const savedEvents = useLocalStorage(SAVED_EVENTS_KEY, EMPTY_SAVED_EVENTS);
  const [filters, setFilters] = useState<Filters>(readFilters);
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const errors = useMemo(() => validateFilters(filters), [filters]);
  const hasErrors = Object.keys(errors).length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
    } catch {
      // Filters remain usable for this visit when browser storage is unavailable.
    }
  }, [filters]);

  const events = useMemo(() => {
    if (feed.status !== "success" || hasErrors) return [];

    const from = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : null;
    const to = filters.to ? new Date(`${filters.to}T23:59:59.999`).getTime() : null;
    const search = filters.search.trim().toLocaleLowerCase();
    const minMag = filters.minMag ? Number(filters.minMag) : null;
    const maxMag = filters.maxMag ? Number(filters.maxMag) : null;
    const minDepth = filters.minDepth ? Number(filters.minDepth) : null;
    const maxDepth = filters.maxDepth ? Number(filters.maxDepth) : null;

    return feed.data.features
      .filter((event) => {
        const magnitude = event.magnitude ?? 0;
        return (minMag === null || magnitude >= minMag) &&
          (maxMag === null || magnitude <= maxMag) &&
          (minDepth === null || event.depthKm >= minDepth) &&
          (maxDepth === null || event.depthKm <= maxDepth) &&
          (from === null || event.time >= from) &&
          (to === null || event.time <= to) &&
          (!search || event.place.toLocaleLowerCase().includes(search));
      })
      .sort((a, b) => {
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

  const toggleSavedEvent = (id: string) => {
    if (feed.status !== "success") return;
    const event = feed.data.features.find((feature) => feature.id === id);
    if (!event) return;

    const nextSavedEvents = { ...savedEvents.value };
    if (nextSavedEvents[id]) {
      delete nextSavedEvents[id];
    } else {
      nextSavedEvents[id] = event;
    }
    savedEvents.setValue(nextSavedEvents);
  };

  const field = (
    key: keyof Filters,
    label: string,
    type: string = "number",
    min?: number,
    max?: number,
  ) => (
    <TextField
      size="small"
      type={type}
      label={label}
      value={filters[key]}
      onChange={(event) => updateFilter(key, event.target.value)}
      error={Boolean(errors[key])}
      helperText={errors[key] ?? " "}
      slotProps={{
        htmlInput: { min, max },
        inputLabel: type === "date" ? { shrink: true } : undefined,
      }}
      fullWidth
    />
  );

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
        <Alert severity="info" role="status">Loading the latest earthquake feed…</Alert>
      )}
      {feed.status === "error" && (
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={feed.refetch}>Retry</Button>}
        >
          Couldn't load the USGS feed: {feed.error}
        </Alert>
      )}
      {feed.status === "success" && (
        <>
          {savedEvents.error && <Alert severity="warning">{savedEvents.error}</Alert>}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ alignItems: { sm: "center" } }}
            >
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="body2">
                  Feed updated {formatDateTime(feed.data.generated)} · fetched {formatDateTime(feed.fetchedAt)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feed.data.features.length} events in the current feed
                </Typography>
              </Box>
              <Tooltip title="Refresh feed">
                <IconButton aria-label="Refresh feed" onClick={feed.refetch}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Paper>

          <Paper component="section" aria-label="Filter earthquakes" variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Typography component="h2" variant="h6">Filters</Typography>
                <Button onClick={resetFilters} disabled={JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS)}>
                  Reset filters
                </Button>
              </Stack>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 2 }}>
                {field("minMag", "Min magnitude", "number", 0, 10)}
                {field("maxMag", "Max magnitude", "number", 0, 10)}
                {field("minDepth", "Min depth (km)", "number", -10, 800)}
                {field("maxDepth", "Max depth (km)", "number", -10, 800)}
                {field("from", "From date", "date")}
                {field("to", "To date", "date")}
                <Box sx={{ gridColumn: { xs: "1 / -1", md: "span 2" } }}>
                  <TextField
                    size="small"
                    label="Search place"
                    value={filters.search}
                    onChange={(event) => updateFilter("search", event.target.value)}
                    error={Boolean(errors.search)}
                    helperText={errors.search ?? " "}
                    slotProps={{ htmlInput: { maxLength: 101 } }}
                    fullWidth
                  />
                </Box>
              </Box>
            </Stack>
          </Paper>

          <Box>
            <Typography variant="body2" sx={{ mb: 1 }} aria-live="polite">
              Showing {events.length} of {feed.data.features.length} earthquakes
            </Typography>
            {hasErrors ? (
              <Alert severity="warning">Correct the filter values to see matching earthquakes.</Alert>
            ) : events.length === 0 ? (
              <Alert severity="info">No earthquakes match these filters. Try changing or resetting the filters.</Alert>
            ) : (
              <Paper variant="outlined">
                <TableContainer>
                  <Table size="small" aria-label="Recent earthquakes">
                    <TableHead>
                      <TableRow>
                        <TableCell scope="col">Save</TableCell>
                        {([
                          ["time", "Time"],
                          ["magnitude", "Magnitude"],
                          ["depthKm", "Depth (km)"],
                          ["place", "Place"],
                        ] as const).map(([key, label]) => (
                          <TableCell
                            key={key}
                            scope="col"
                            aria-sort={sortKey === key
                              ? sortDirection === "asc" ? "ascending" : "descending"
                              : "none"}
                          >
                            <TableSortLabel
                              active={sortKey === key}
                              direction={sortKey === key ? sortDirection : "asc"}
                              onClick={() => toggleSort(key)}
                            >
                              {label}
                            </TableSortLabel>
                          </TableCell>
                        ))}
                        <TableCell scope="col">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {events.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE).map((event) => (
                        <TableRow key={event.id} hover>
                          <TableCell>
                            <Tooltip title={savedEvents.value[event.id] ? "Remove from saved events" : "Save event"}>
                              <IconButton
                                aria-label={`${savedEvents.value[event.id] ? "Remove" : "Save"} ${event.place} ${savedEvents.value[event.id] ? "from saved events" : "to saved events"}`}
                                aria-pressed={Boolean(savedEvents.value[event.id])}
                                onClick={() => toggleSavedEvent(event.id)}
                              >
                                {savedEvents.value[event.id] ? <StarIcon /> : <StarBorderIcon />}
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell>{formatDateTime(event.time)}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={formatMagnitude(event.magnitude)}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{formatDepth(event.depthKm)}</TableCell>
                          <TableCell>
                            <MuiLink component={RouterLink} to={`/event/${event.id}`}>
                              {event.place}
                            </MuiLink>
                          </TableCell>
                          <TableCell>{event.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  component="div"
                  count={events.length}
                  page={page}
                  rowsPerPage={ROWS_PER_PAGE}
                  rowsPerPageOptions={[ROWS_PER_PAGE]}
                  onPageChange={(_, nextPage) => setPage(nextPage)}
                />
              </Paper>
            )}
          </Box>
        </>
      )}
    </Stack>
  );
}

export default DashboardPage;
