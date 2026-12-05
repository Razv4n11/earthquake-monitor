import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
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
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import {
  EMPTY_SAVED_EVENTS,
  SAVED_EVENTS_KEY,
  type SavedEvents,
} from "../domain/savedEvents";
import { formatDateTime, formatDepth, formatMagnitude } from "../domain/format";
import { useLocalStorage } from "../hooks/useLocalStorage";

type SortKey = "time" | "magnitude" | "depthKm" | "place";
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

export default function SavedPage() {
  const savedEvents = useLocalStorage<SavedEvents>(
    SAVED_EVENTS_KEY,
    EMPTY_SAVED_EVENTS,

  );
  const events = useMemo(() => Object.values(savedEvents.value), [savedEvents.value]);
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const sortedEvents = useMemo(() => [...events].sort((a, b) => {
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
  }), [events, sortDirection, sortKey]);

  const updateSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((direction) => direction === "asc" ? "desc" : "asc");
      return;
    }
    setSortKey(key);
    setSortDirection(key === "place" ? "asc" : "desc");
  };

  const removeEvent = (id: string) => {
    const remaining = { ...savedEvents.value };
    delete remaining[id];
    savedEvents.setValue(remaining);
    setPage((current) => Math.min(current, Math.max(0, Math.ceil(Object.keys(remaining).length / rowsPerPage) - 1)));
  };

  const clearEvents = () => {
    savedEvents.setValue({});
    setPage(0);
    setClearDialogOpen(false);
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          Saved earthquakes
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Saved events are kept in this browser on this device.
        </Typography>
      </Box>

      {savedEvents.error && <Alert severity="warning">{savedEvents.error}</Alert>}

      {events.length === 0 ? (
        <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
          <Stack spacing={2} sx={{ alignItems: "center" }}>
            <Typography component="h2" variant="h6">
              You haven't saved any earthquakes yet
            </Typography>
            <Typography color="text.secondary">
              Browse the recent feed and save an event to find it here later.
            </Typography>
            <Button component={RouterLink} to="/" variant="contained">
              Browse dashboard
            </Button>
          </Stack>
        </Paper>
      ) : (
        <>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }} spacing={1}>
            <Typography aria-live="polite">
              {events.length} saved {events.length === 1 ? "event" : "events"}
            </Typography>
            <Button color="error" onClick={() => setClearDialogOpen(true)}>
              Clear all
            </Button>
          </Stack>

          <Paper variant="outlined">
            <TableContainer>
              <Table aria-label="Saved earthquakes">
                <TableHead>
                  <TableRow>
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
                          onClick={() => updateSort(key)}
                        >
                          {label}
                        </TableSortLabel>
                      </TableCell>
                    ))}
                    <TableCell scope="col">Remove</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedEvents.slice(page * rowsPerPage, (page + 1) * rowsPerPage).map((event) => (
                    <TableRow key={event.id} hover>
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
                        <MuiLink href={event.url} target="_blank" rel="noreferrer">
                          {event.place}
                        </MuiLink>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          aria-label={`Remove ${event.place} from saved events`}
                          onClick={() => removeEvent(event.id)}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={sortedEvents.length}
              page={page}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
              onPageChange={(_, nextPage) => setPage(nextPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
            />
          </Paper>
        </>
      )}

      <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <DialogTitle>Clear all saved events?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will remove every saved event from this browser. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button color="error" onClick={clearEvents} autoFocus>
            Clear all
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
