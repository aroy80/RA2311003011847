/**
 * Bootstraps the shared logging middleware for the backend process.
 *
 * Imported once from server.ts so that all subsequent `Log(...)` calls
 * use the configured singleton.
 */

import { configureLogger } from "logging-middleware";
import { env } from "./env";

configureLogger({
  baseUrl: env.evalBaseUrl,
  accessToken: env.evalAccessToken || undefined,
  mirrorToConsole: true,
});
