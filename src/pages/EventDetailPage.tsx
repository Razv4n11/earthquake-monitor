import type { ReactNode } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Link as MuiLink,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useOutletContext, useParams } from "react-router-dom";
import type { Feed, Earthquake } from "../domain/types";
import {
  EMPTY_SAVED_EVENTS,
  SAVED_EVENTS_KEY,
} from "../domain/savedEvents";
import {
  formatCoordinates,
  formatDateTime,
  formatDateTimeUTC,
  formatDepth,
  formatMagnitude,
} from "../domain/format";
import { useLocalStorage } from "../hooks/useLocalStorage";

type FeedContext =
  | { status: "loading"; refetch: () => void }
  | { status: "error"; error: string; refetch: () => void }
  | { status: "success"; data: Feed; fetchedAt: number; refetch: () => void };

function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography component="dt" variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0 }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const feed = useOutletContext<FeedContext>();
  const saved = useLocalStorage(SAVED_EVENTS_KEY, EMPTY_SAVED_EVENTS);
  const savedEvents =
    saved.value && typeof saved.value === "object" && !Array.isArray(saved.value)
      ? saved.value as Record<string, Earthquake>
      : {};
  const feedEvent = feed.status === "success"
    ? feed.data.features.find((event) => event.id === id)
    : undefined;
  const savedEvent = id ? savedEvents[id] : undefined;
  const event = feedEvent ?? savedEvent;

  if (!id) {
    return (
      <Alert severity="error">
        No earthquake ID was provided. <Button component={RouterLink} to="/">Return to dashboard</Button>
      </Alert>
    );
  }

  if (!event) {
    if (feed.status === "loading") {
      return <Alert severity="info" role="status">Loading earthquake details…</Alert>;
    }

    if (feed.status === "error") {
      return (
        <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
          <Alert severity="error" sx={{ width: "100%" }}>
            Couldn't load the earthquake feed: {feed.error}
          </Alert>
          <Button onClick={feed.refetch} variant="contained">Retry</Button>
          <Button component={RouterLink} to="/">Back to dashboard</Button>
        </Stack>
      );
    }

    return (
      <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
        <Alert severity="info" sx={{ width: "100%" }}>
          This earthquake is no longer in the current feed and no saved snapshot is available.
        </Alert>
        <Button component={RouterLink} to="/" variant="contained">Back to dashboard</Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Button component={RouterLink} to="/" sx={{ alignSelf: "flex-start" }}>
        Back to dashboard
      </Button>

      {saved.error && <Alert severity="warning">{saved.error}</Alert>}
      {!feedEvent && (
        <Alert severity="info">
          Showing a saved snapshot, which may be outdated because this event is no longer in the current feed.
        </Alert>
      )}
      {feed.status === "error" && (
        <Alert severity="warning">
          The current feed could not be refreshed. Showing the saved snapshot.
        </Alert>
      )}

      <Paper component="article" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          <Box>
            <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: "center", flexWrap: "wrap" }}>
              <Chip label={`M ${formatMagnitude(event.magnitude)}`} variant="outlined" />
              {event.magType && <Typography variant="body2">{event.magType}</Typography>}
            </Stack>
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
              {event.place}
            </Typography>
          </Box>

          <Box
            component="dl"
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 2,
              m: 0,
            }}
          >
            <DetailField label="Time (local)">{formatDateTime(event.time)}</DetailField>
            <DetailField label="Time (UTC)">{formatDateTimeUTC(event.time)}</DetailField>
            <DetailField label="Last updated">{formatDateTime(event.updated)}</DetailField>
            <DetailField label="Depth">{formatDepth(event.depthKm)} km</DetailField>
            <DetailField label="Coordinates">{formatCoordinates(event.lat, event.lon)}</DetailField>
            <DetailField label="Status">{event.status}</DetailField>
            <DetailField label="Felt reports">{event.felt ?? "N/A"}</DetailField>
            <DetailField label="USGS tsunami flag">{event.tsunami ? "Yes" : "No"}</DetailField>
          </Box>

          <MuiLink href={event.url} target="_blank" rel="noreferrer">
            View this event on the USGS website
          </MuiLink>
        </Stack>
      </Paper>
    </Stack>
  );
}
