import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Link as MuiLink,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

const glossary = [
  {
    term: "Magnitude",
    definition:
      "A measure of the size of an earthquake. The scale is logarithmic, so a one-unit increase represents a much larger event, not a one-unit increase in shaking.",
  },
  {
    term: "Depth",
    definition:
      "How far below the Earth's surface the earthquake began, shown in kilometres.",
  },
  {
    term: "Automatic and reviewed",
    definition:
      "Automatic event values are computer-generated. Reviewed values have been checked by a person. Either may be revised as more information becomes available.",
  },
];

export default function AboutPage() {
  return (
    <Stack spacing={3}>
      <header>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          About this dashboard
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Learn about the earthquake data, the terms used, and what this feed can
          and cannot tell you.
        </Typography>
      </header>

      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={1}>
          <Typography component="h2" variant="h6">
            Data source
          </Typography>
          <Typography>
            This dashboard uses the United States Geological Survey (USGS)
            GeoJSON feed of magnitude 2.5 and larger earthquakes from the past
            seven days. The feed is updated regularly.
          </Typography>
          <MuiLink
            href="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson"
            target="_blank"
            rel="noreferrer"
            aria-label="View the USGS magnitude 2.5+ past-week feed (opens in a new tab)"
          >
            View the USGS feed
          </MuiLink>
        </Stack>
      </Paper>

      <section aria-labelledby="glossary-heading">
        <Typography id="glossary-heading" component="h2" variant="h5" sx={{ mb: 1 }}>
          Key terms
        </Typography>
        {glossary.map(({ term, definition }) => (
          <Accordion key={term} disableGutters>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 600 }}>{term}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary">{definition}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </section>

      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={1}>
          <Typography component="h2" variant="h6">
            Data limitations
          </Typography>
          <Typography>
            Earthquake locations, magnitudes, and other details can change as
            analysts review the data. Events can also be removed or merged in
            later feed updates.
          </Typography>
          <Typography>
            This is a rolling seven-day feed, not a long-term record. The number
            of events shown should not be used to compare activity over longer
            periods.
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
}
