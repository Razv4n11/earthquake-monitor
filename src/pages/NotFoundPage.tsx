import { Button, Paper, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <Paper component="section" variant="outlined" sx={{ maxWidth: 640, mx: "auto", p: { xs: 3, sm: 5 } }}>
      <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
        <Typography variant="overline" color="text.secondary">
          Error 404
        </Typography>
        <Typography component="h1" variant="h4">
          Page not found
        </Typography>
        <Typography color="text.secondary">
          The page you're looking for doesn't exist or may have moved.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Back to dashboard
        </Button>
      </Stack>
    </Paper>
  );
}
