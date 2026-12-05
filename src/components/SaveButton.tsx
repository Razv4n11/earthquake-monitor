import { IconButton, Tooltip } from "@mui/material";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import type { Earthquake } from "../domain/types";

interface SaveButtonProps {
  event: Earthquake;
  saved: boolean;
  onToggle: (event: Earthquake) => void;
}

export default function SaveButton({ event, saved, onToggle }: SaveButtonProps) {
  const action = saved ? "Remove" : "Save";
  const description = saved ? "from saved events" : "to saved events";

  return (
    <Tooltip title={saved ? "Remove from saved events" : "Save event"}>
      <IconButton
        aria-label={`${action} ${event.place} ${description}`}
        aria-pressed={saved}
        onClick={() => onToggle(event)}
      >
        {saved ? <StarIcon /> : <StarBorderIcon />}
      </IconButton>
    </Tooltip>
  );
}
