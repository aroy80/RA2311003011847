/** Endpoint wrappers — the only place that knows the URL shapes. */

import { api } from "./client";
import type { CreateNotificationInput, Notification, Status } from "../types";

export async function listNotifications(filter?: {
  recipient?: string;
  status?: Status;
}): Promise<Notification[]> {
  const res = await api.get<Notification[]>("/notifications", {
    params: filter,
  });
  return res.data;
}

export async function createNotification(
  input: CreateNotificationInput
): Promise<Notification> {
  const res = await api.post<Notification>("/notifications", input);
  return res.data;
}

export async function markRead(id: string): Promise<Notification> {
  const res = await api.patch<Notification>(`/notifications/${id}/read`);
  return res.data;
}

export async function deleteNotification(id: string): Promise<void> {
  await api.delete(`/notifications/${id}`);
}
