import { Box, IconButton, Paper, Stack, Tooltip, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { formatDateTime } from "../domain/format";

interface FeedStatusProps {
  generated: number;
  fetchedAt: number;
  count: number;
  onRefresh: () => void;
}

export default function FeedStatus({
  generated,
  fetchedAt,
  count,
  onRefresh,
}: FeedStatusProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ alignItems: { sm: "center" } }}
      >
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="body2">
            Feed updated {formatDateTime(generated)} · fetched {formatDateTime(fetchedAt)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {count} events in the current feed
          </Typography>
        </Box>
        <Tooltip title="Refresh feed">
          <IconButton aria-label="Refresh feed" onClick={onRefresh}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Stack>
    </Paper>
  );
}
