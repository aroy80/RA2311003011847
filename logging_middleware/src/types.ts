/**
 * Shared type definitions for the logging middleware.
 *
 * The test-server contract defines four enumerations that callers must use.
 * These are exported as TypeScript string-literal unions so consumers cannot
 * pass arbitrary strings.
 */

/** Where the log originates. */
export type Stack = "backend" | "frontend";

/** Severity of the log event. */
export type Level = "debug" | "info" | "warn" | "error" | "fatal";

/**
 * Package/module that produced the log event.
 *
 * Some package values are valid only on a specific stack; callers should pick
 * an appropriate value for the stack they pass.
 */
export type LogPackage =
  // Backend-only
  | "cache"
  | "controller"
  | "cron_job"
  | "db"
  | "domain"
  | "handler"
  | "repository"
  | "route"
  | "service"
  // Frontend-only
  | "api"
  | "component"
  | "hook"
  | "page"
  | "state"
  | "style"
  // Shared
  | "auth"
  | "config"
  | "middleware"
  | "utils";

/** Wire format expected by the evaluation test server. */
export interface LogRequestBody {
  stack: Stack;
  level: Level;
  package: LogPackage;
  message: string;
}

/** Successful response from the log endpoint. */
export interface LogResponseBody {
  logID: string;
  message: string;
}

/** Optional configuration for the logger client. */
export interface LoggerConfig {
  /** Base URL of the evaluation test server. */
  baseUrl?: string;
  /** Bearer token (no "Bearer " prefix). */
  accessToken?: string;
  /** When true, also mirror the event to the local console. Default: true. */
  mirrorToConsole?: boolean;
  /** Network timeout in milliseconds. Default: 5000. */
  timeoutMs?: number;
}
