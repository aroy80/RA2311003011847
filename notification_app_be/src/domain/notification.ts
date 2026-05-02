/**
 * Domain types and validators for Notification.
 *
 * Validators are written with zod so we get both runtime checking and
 * compile-time TypeScript types from a single source of truth.
 */

import { z } from "zod";

export const Severity = z.enum(["info", "success", "warning", "error"]);
export const Channel = z.enum(["in_app", "email", "sms"]);
export const Status = z.enum(["queued", "delivered", "read"]);

export const CreateNotificationInput = z.object({
  recipient: z.string().min(1).max(254),
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(2000),
  severity: Severity.default("info"),
  channel: Channel.default("in_app"),
});

export type CreateNotificationInput = z.infer<typeof CreateNotificationInput>;

export interface Notification {
  id: string;
  recipient: string;
  title: string;
  body: string;
  severity: z.infer<typeof Severity>;
  channel: z.infer<typeof Channel>;
  status: z.infer<typeof Status>;
  createdAt: string;
  readAt: string | null;
}

export const ListQuery = z.object({
  recipient: z.string().optional(),
  status: Status.optional(),
});
export type ListQuery = z.infer<typeof ListQuery>;
