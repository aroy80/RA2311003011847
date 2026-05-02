/** Modal form for creating a new notification. */

import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import type { CreateNotificationInput, Channel, Severity } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateNotificationInput) => Promise<void> | void;
}

const SEVERITIES: Severity[] = ["info", "success", "warning", "error"];
const CHANNELS: Channel[] = ["in_app", "email", "sms"];

const initial: CreateNotificationInput = {
  recipient: "",
  title: "",
  body: "",
  severity: "info",
  channel: "in_app",
};

export function ComposeDialog({ open, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<CreateNotificationInput>(initial);
  const [submitting, setSubmitting] = useState(false);

  const update = <K extends keyof CreateNotificationInput>(
    key: K,
    value: CreateNotificationInput[K]
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmit(form);
      setForm(initial);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const valid =
    form.recipient.trim() && form.title.trim() && form.body.trim();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>New notification</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Recipient"
            value={form.recipient}
            onChange={(e) => update("recipient", e.target.value)}
            placeholder="user@example.com"
            fullWidth
          />
          <TextField
            label="Title"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            inputProps={{ maxLength: 120 }}
            fullWidth
          />
          <TextField
            label="Body"
            value={form.body}
            onChange={(e) => update("body", e.target.value)}
            multiline
            minRows={3}
            inputProps={{ maxLength: 2000 }}
            fullWidth
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              select
              label="Severity"
              value={form.severity}
              onChange={(e) => update("severity", e.target.value as Severity)}
              fullWidth
            >
              {SEVERITIES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Channel"
              value={form.channel}
              onChange={(e) => update("channel", e.target.value as Channel)}
              fullWidth
            >
              {CHANNELS.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!valid || submitting}
        >
          Send
        </Button>
      </DialogActions>
    </Dialog>
  );
}
