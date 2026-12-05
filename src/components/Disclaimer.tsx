import { Alert } from "@mui/material";

export default function Disclaimer() {
  return (
    <Alert severity="info" role="note">
      For informational and educational use only. This is not an emergency alert
      or early-warning service. Consult official local authorities and the{" "}
      <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
        USGS website
      </a>{" "}
      for safety information.
    </Alert>
  );
}
