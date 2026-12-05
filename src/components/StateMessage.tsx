import type { ReactNode } from "react";
import { Alert } from "@mui/material";

type StateVariant = "loading" | "empty" | "error";

interface StateMessageProps {
  variant: StateVariant;
  title: string;
  action?: ReactNode;
}

export default function StateMessage({ variant, title, action }: StateMessageProps) {
  return (
    <Alert
      severity={variant === "error" ? "error" : "info"}
      role={variant === "loading" ? "status" : undefined}
      action={action}
    >
      {title}
    </Alert>
  );
}
