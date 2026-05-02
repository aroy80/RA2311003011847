/**
 * Centralised Express error handler.
 *
 * Converts ZodError into 400 responses, anything else into 500, and ships
 * an `error`-level event to the logging middleware.
 */

import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Log } from "logging-middleware";

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    void Log("backend", "warn", "handler", `validation failed: ${err.message}`);
    res.status(400).json({
      error: "ValidationError",
      issues: err.issues,
    });
    return;
  }

  if (err instanceof HttpError) {
    void Log("backend", "warn", "handler", `${err.status}: ${err.message}`);
    res.status(err.status).json({ error: err.message });
    return;
  }

  const message = err instanceof Error ? err.message : "unknown error";
  void Log("backend", "error", "middleware", `unhandled error: ${message}`);
  res.status(500).json({ error: "InternalServerError" });
}
