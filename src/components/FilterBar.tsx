import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useState } from "react";
import type { FilterErrors, Filters } from "../domain/filters";

interface FilterBarProps {
  filters: Filters;
  errors: FilterErrors;
  canReset: boolean;
  dateOutsideFeedWindow: boolean;
  onChange: (key: keyof Filters, value: string) => void;
  onReset: () => void;
}

export default function FilterBar({
  filters,
  errors,
  canReset,
  dateOutsideFeedWindow,
  onChange,
  onReset,
}: FilterBarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const field = (
    key: keyof Filters,
    label: string,
    type: "number" | "date" = "number",
    min?: number,
    max?: number,
  ) => (
    <TextField
      type={type}
      label={label}
      value={filters[key]}
      onChange={(event) => onChange(key, event.target.value)}
      error={Boolean(errors[key])}
      helperText={errors[key] ?? " "}
      slotProps={{
        htmlInput: { min, max },
        inputLabel: type === "date" ? { shrink: true } : undefined,
      }}
      fullWidth
    />
  );

  const fields = (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
        gap: 2,
      }}
    >
      {field("minMag", "Min magnitude", "number", undefined, 10)}
      {field("maxMag", "Max magnitude", "number", undefined, 10)}
      {field("minDepth", "Min depth (km)", "number", -10, 800)}
      {field("maxDepth", "Max depth (km)", "number", -10, 800)}
      {field("from", "From date", "date")}
      {field("to", "To date", "date")}
      <Box sx={{ gridColumn: { xs: "1 / -1", sm: "1 / -1", md: "span 2" } }}>
        <TextField
          label="Search place"
          value={filters.search}
          onChange={(event) => onChange("search", event.target.value)}
          error={Boolean(errors.search)}
          helperText={errors.search ?? " "}
          slotProps={{ htmlInput: { maxLength: 101 } }}
          fullWidth
        />
      </Box>
    </Box>
  );
  const resetButton = (
    <Button onClick={onReset} disabled={!canReset}>
      Reset filters
    </Button>
  );
  const dateWindowHint = dateOutsideFeedWindow && (
    <Alert severity="info" role="note">
      This feed only covers the past 7 days.
    </Alert>
  );

  return (
    <Box component="section" aria-label="Filter earthquakes">
      {isMobile ? (
        <Accordion
          expanded={mobileExpanded}
          onChange={(_, expanded) => setMobileExpanded(expanded)}
          disableGutters
          variant="outlined"
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="mobile-filter-panel"
            id="mobile-filter-header"
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography component="h2" variant="h6">Filters</Typography>
              {activeFilterCount > 0 && (
                <Chip
                  size="small"
                  label={`${activeFilterCount} active`}
                  aria-label={`${activeFilterCount} active filters`}
                />
              )}
            </Stack>
          </AccordionSummary>
          <AccordionDetails id="mobile-filter-panel">
            <Stack spacing={2}>
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                {resetButton}
              </Box>
              {fields}
              {dateWindowHint}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ) : (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography component="h2" variant="h6">Filters</Typography>
              {resetButton}
            </Stack>
            {fields}
            {dateWindowHint}
          </Stack>
        </Paper>
      )}
    </Box>
  );
}
