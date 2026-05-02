/**
 * Environment configuration.
 *
 * Centralises access to process.env so the rest of the codebase does not
 * have to know which variables exist or what their defaults are.
 */

import dotenv from "dotenv";
dotenv.config();

function readNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  if (Number.isNaN(n)) {
    throw new Error(`Env var ${name} must be numeric, got "${raw}"`);
  }
  return n;
}

export const env = {
  port: readNumber("PORT", 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  evalBaseUrl:
    process.env.EVAL_BASE_URL ?? "http://20.207.122.201/evaluation-service",
  evalAccessToken: process.env.EVAL_ACCESS_TOKEN ?? "",
};
