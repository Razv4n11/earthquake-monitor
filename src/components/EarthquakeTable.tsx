import {
  Link as MuiLink,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { formatDateTime, formatDepth } from "../domain/format";
import type { SortDirection, SortKey } from "../domain/sort";
import type { Earthquake } from "../domain/types";
import MagnitudeChip from "./MagnitudeChip";
import SaveButton from "./SaveButton";

export type { SortDirection, SortKey } from "../domain/sort";

interface EarthquakeTableProps {
  events: Earthquake[];
  savedEventIds: ReadonlySet<string>;
  sortKey: SortKey;
  sortDirection: SortDirection;
  page: number;
  rowsPerPage: number;
  onSortChange: (key: SortKey) => void;
  onPageChange: (page: number) => void;
  onToggleSave: (event: Earthquake) => void;
}

export default function EarthquakeTable({
  events,
  savedEventIds,
  sortKey,
  sortDirection,
  page,
  rowsPerPage,
  onSortChange,
  onPageChange,
  onToggleSave,
}: EarthquakeTableProps) {
  return (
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
                  sx={{
                    ...(key === "depthKm" && { display: { xs: "none", sm: "table-cell" } }),
                    ...(sortKey === key && { bgcolor: "grey.200" }),
                  }}
                  aria-sort={sortKey === key
                    ? sortDirection === "asc" ? "ascending" : "descending"
                    : "none"}
                >
                  <TableSortLabel
                    active={sortKey === key}
                    direction={sortKey === key ? sortDirection : "asc"}
                    onClick={() => onSortChange(key)}
                    sx={{
                      "&.Mui-focusVisible .MuiTableSortLabel-icon": {
                        opacity: 0.5,
                      },
                    }}
                  >
                    {label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell scope="col">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.slice(page * rowsPerPage, (page + 1) * rowsPerPage).map((event) => (
              <TableRow key={event.id} hover>
                <TableCell>
                  <SaveButton
                    event={event}
                    saved={savedEventIds.has(event.id)}
                    onToggle={onToggleSave}
                  />
                </TableCell>
                <TableCell>{formatDateTime(event.time)}</TableCell>
                <TableCell>
                  <MagnitudeChip magnitude={event.magnitude} />
                </TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                  {formatDepth(event.depthKm)}
                </TableCell>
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
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[rowsPerPage]}
        onPageChange={(_, nextPage) => onPageChange(nextPage)}
      />
    </Paper>
  );
}
