/** Empty/loaded/error states + list rendering. */

import { CircularProgress, Stack, Typography } from "@mui/material";
import type { Notification } from "../types";
import { NotificationItem } from "./NotificationItem";

interface Props {
  items: Notification[];
  loading: boolean;
  error: string | null;
  onAcknowledge: (id: string) => void;
  onDelete: (id: string) => void;
}

export function NotificationList({
  items,
  loading,
  error,
  onAcknowledge,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <Stack alignItems="center" sx={{ py: 6 }}>
        <CircularProgress />
      </Stack>
    );
  }
  if (error) {
    return (
      <Typography color="error" sx={{ py: 4, textAlign: "center" }}>
        {error}
      </Typography>
    );
  }
  if (items.length === 0) {
    return (
      <Typography sx={{ py: 6, textAlign: "center", opacity: 0.7 }}>
        No notifications yet — create one above.
      </Typography>
    );
  }
  return (
    <Stack spacing={1.5}>
      {items.map((n) => (
        <NotificationItem
          key={n.id}
          n={n}
          onAcknowledge={onAcknowledge}
          onDelete={onDelete}
        />
      ))}
    </Stack>
  );
}
