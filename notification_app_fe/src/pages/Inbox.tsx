/** Top-level inbox page: header, compose CTA, and list. */

import { useEffect, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { Log } from "logging-middleware";
import { ComposeDialog } from "../components/ComposeDialog";
import { NotificationList } from "../components/NotificationList";
import { useNotifications } from "../hooks/useNotifications";

export function InboxPage() {
  const {
    items,
    loading,
    error,
    refresh,
    create,
    acknowledge,
    remove,
  } = useNotifications();

  const [composeOpen, setComposeOpen] = useState(false);

  useEffect(() => {
    void Log("frontend", "info", "page", "Inbox mounted");
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          <NotificationsActiveIcon sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Notifications
          </Typography>
          <Tooltip title="Refresh">
            <IconButton onClick={refresh} aria-label="refresh">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setComposeOpen(true)}
            sx={{ ml: 1 }}
          >
            New
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
        <Stack spacing={2}>
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            {items.length} notification{items.length === 1 ? "" : "s"}
          </Typography>
          <NotificationList
            items={items}
            loading={loading}
            error={error}
            onAcknowledge={acknowledge}
            onDelete={remove}
          />
        </Stack>
      </Container>

      <ComposeDialog
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        onSubmit={async (input) => {
          await create(input);
          void Log(
            "frontend",
            "info",
            "page",
            `composed notification to ${input.recipient}`
          );
        }}
      />
    </Box>
  );
}
