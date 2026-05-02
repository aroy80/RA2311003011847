/** Shared frontend types — kept in sync with the backend domain model. */

export type Severity = "info" | "success" | "warning" | "error";
export type Channel = "in_app" | "email" | "sms";
export type Status = "queued" | "delivered" | "read";

export interface Notification {
  id: string;
  recipient: string;
  title: string;
  body: string;
  severity: Severity;
  channel: Channel;
  status: Status;
  createdAt: string;
  readAt: string | null;
}

export interface CreateNotificationInput {
  recipient: string;
  title: string;
  body: string;
  severity: Severity;
  channel: Channel;
}
