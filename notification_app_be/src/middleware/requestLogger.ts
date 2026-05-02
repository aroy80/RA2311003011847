/**
 * Express middleware that:
 *   - assigns each request a UUID,
 *   - measures request duration,
 *   - ships an audit line to the logging middleware.
 */

import { NextFunction, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Log } from "logging-middleware";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const requestId = uuidv4();
  (req as Request & { id: string }).id = requestId;
  res.setHeader("x-request-id", requestId);

  const startedAt = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs =
      Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const line = `${req.method} ${req.originalUrl} → ${res.statusCode} (${durationMs.toFixed(1)}ms) [${requestId}]`;
    void Log(
      "backend",
      res.statusCode >= 500 ? "error" : "info",
      "middleware",
      line
    );
  });

  next();
}
