/** App entry — bootstraps the logger, theme, and root component. */

import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { configureLogger, Log } from "logging-middleware";
import { InboxPage } from "./pages/Inbox";
import { theme } from "./theme";

configureLogger({
  baseUrl:
    import.meta.env.VITE_EVAL_BASE_URL ??
    "http://20.207.122.201/evaluation-service",
  accessToken: import.meta.env.VITE_EVAL_ACCESS_TOKEN || undefined,
  mirrorToConsole: true,
});

void Log("frontend", "info", "config", "app bootstrap");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <InboxPage />
    </ThemeProvider>
  </React.StrictMode>
);
