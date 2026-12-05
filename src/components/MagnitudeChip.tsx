import { Chip } from "@mui/material";
import { formatMagnitude } from "../domain/format";

export default function MagnitudeChip({ magnitude }: { magnitude: number | null }) {
  return (
    <Chip
      size="small"
      label={formatMagnitude(magnitude)}
      variant="outlined"
    />
  );
}
