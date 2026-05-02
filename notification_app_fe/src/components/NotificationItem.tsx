/** A single notification row with acknowledge/delete actions. */

import {
  Alert,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import DoneIcon from "@mui/icons-material/Done";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import type { Notification } from "../types";

interface Props {
  n: Notification;
  onAcknowledge: (id: string) => void;
  onDelete: (id: string) => void;
}

const severityToMui: Record<Notification["severity"], "info" | "success" | "warning" | "error"> = {
  info: "info",
  success: "success",
  warning: "warning",
  error: "error",
};

export function NotificationItem({ n, onAcknowledge, onDelete }: Props) {
  return (
    <Alert
      severity={severityToMui[n.severity]}
      variant={n.status === "read" ? "outlined" : "filled"}
      sx={{ alignItems: "flex-start" }}
      action={
        <Stack direction="row" spacing={0.5}>
          {n.status !== "read" && (
            <Tooltip title="Mark as read">
              <IconButton
                size="small"
                color="inherit"
                onClick={() => onAcknowledge(n.id)}
                aria-label="mark as read"
              >
                <DoneIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="inherit"
              onClick={() => onDelete(n.id)}
              aria-label="delete"
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      }
    >
      <Stack spacing={0.5}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Typography variant="subtitle2" component="span">
            {n.title}
          </Typography>
          <Chip size="small" label={n.channel} />
          <Chip size="small" label={n.status} />
        </Stack>
        <Typography variant="body2">{n.body}</Typography>
        <Typography variant="caption" sx={{ opacity: 0.85 }}>
          to {n.recipient} · {new Date(n.createdAt).toLocaleString()}
        </Typography>
      </Stack>
    </Alert>
  );
}
