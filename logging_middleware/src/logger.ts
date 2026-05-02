/**
 * Core logging middleware.
 *
 * Exposes a `Log(stack, level, pkg, message)` function — matching the
 * evaluation contract — that forwards every event to the test server's
 * `/logs` endpoint while never throwing, so that logging failures cannot
 * crash the calling application.
 */

import axios, { AxiosInstance, AxiosError } from "axios";
import {
  Level,
  LogPackage,
  LogRequestBody,
  LogResponseBody,
  LoggerConfig,
  Stack,
} from "./types";

const DEFAULT_BASE_URL = "http://20.207.122.201/evaluation-service";
const DEFAULT_TIMEOUT_MS = 5_000;

/**
 * Singleton-like logger client. Most consumers will use the module-level
 * `Log` function below, but advanced consumers (e.g. tests) may instantiate
 * their own client.
 */
export class Logger {
  private http: AxiosInstance;
  private accessToken?: string;
  private mirrorToConsole: boolean;

  constructor(config: LoggerConfig = {}) {
    this.accessToken = config.accessToken;
    this.mirrorToConsole = config.mirrorToConsole ?? true;
    this.http = axios.create({
      baseURL: config.baseUrl ?? DEFAULT_BASE_URL,
      timeout: config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      headers: { "Content-Type": "application/json" },
    });
  }

  /** Update the bearer token after construction (e.g. after re-auth). */
  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  /**
   * Send one log event. Resolves to the server response on success or `null`
   * on failure — failures are swallowed so logging never breaks the app.
   */
  async log(
    stack: Stack,
    level: Level,
    pkg: LogPackage,
    message: string
  ): Promise<LogResponseBody | null> {
    const body: LogRequestBody = { stack, level, package: pkg, message };

    if (this.mirrorToConsole) {
      this.mirror(level, stack, pkg, message);
    }

    try {
      const headers: Record<string, string> = {};
      if (this.accessToken) {
        headers.Authorization = `Bearer ${this.accessToken}`;
      }
      const res = await this.http.post<LogResponseBody>("/logs", body, {
        headers,
      });
      return res.data;
    } catch (err) {
      // Never throw from the logger; surface a single console.warn instead.
      const ax = err as AxiosError;
      // eslint-disable-next-line no-console
      console.warn(
        "[logging_middleware] failed to ship log:",
        ax.message,
        ax.response?.status ?? ""
      );
      return null;
    }
  }

  private mirror(level: Level, stack: Stack, pkg: LogPackage, msg: string) {
    const line = `[${level.toUpperCase()}] [${stack}/${pkg}] ${msg}`;
    /* eslint-disable no-console */
    switch (level) {
      case "debug":
        console.debug(line);
        break;
      case "info":
        console.info(line);
        break;
      case "warn":
        console.warn(line);
        break;
      case "error":
      case "fatal":
        console.error(line);
        break;
    }
    /* eslint-enable no-console */
  }
}

/**
 * Default singleton used by the public `Log` function. Configured lazily via
 * `configureLogger`.
 */
let defaultLogger: Logger = new Logger();

/** Configure the default logger (call once at app startup). */
export function configureLogger(config: LoggerConfig): void {
  defaultLogger = new Logger(config);
}

/**
 * Public log function — matches the signature required by the evaluation:
 *
 *     Log(stack, level, package, message)
 *
 * Always returns a Promise that resolves; never throws.
 */
export function Log(
  stack: Stack,
  level: Level,
  pkg: LogPackage,
  message: string
): Promise<LogResponseBody | null> {
  return defaultLogger.log(stack, level, pkg, message);
}
