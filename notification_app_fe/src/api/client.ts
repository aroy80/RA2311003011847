/**
 * Axios client configured for the notification backend. Adds an interceptor
 * that ships every request/response to the logging middleware.
 */

import axios from "axios";
import { Log } from "logging-middleware";

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

export const api = axios.create({ baseURL, timeout: 8_000 });

api.interceptors.request.use((cfg) => {
  void Log(
    "frontend",
    "info",
    "api",
    `→ ${cfg.method?.toUpperCase()} ${cfg.url}`
  );
  return cfg;
});

api.interceptors.response.use(
  (res) => {
    void Log(
      "frontend",
      "info",
      "api",
      `← ${res.status} ${res.config.url}`
    );
    return res;
  },
  (err) => {
    void Log(
      "frontend",
      "error",
      "api",
      `✗ ${err?.config?.url ?? "?"}: ${err?.message ?? "unknown"}`
    );
    return Promise.reject(err);
  }
);
