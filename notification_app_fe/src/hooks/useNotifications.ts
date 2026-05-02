/**
 * Notification data hook.
 *
 * Owns the in-memory list, exposes mutations, and merges live SSE updates.
 */

import { useCallback, useEffect, useState } from "react";
import { Log } from "logging-middleware";
import {
  createNotification,
  deleteNotification,
  listNotifications,
  markRead,
} from "../api/notifications";
import type { CreateNotificationInput, Notification } from "../types";

export function useNotifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listNotifications());
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      void Log("frontend", "error", "hook", `refresh failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (input: CreateNotificationInput) => {
    const n = await createNotification(input);
    setItems((prev) => [n, ...prev]);
    return n;
  }, []);

  const acknowledge = useCallback(async (id: string) => {
    const updated = await markRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? updated : n)));
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteNotification(id);
    setItems((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Initial load.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Live updates via SSE.
  useEffect(() => {
    const base =
      import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";
    const url = `${base}/notifications/stream`;
    const es = new EventSource(url);
    es.addEventListener("notification", (e) => {
      try {
        const n = JSON.parse((e as MessageEvent).data) as Notification;
        setItems((prev) =>
          prev.some((x) => x.id === n.id) ? prev : [n, ...prev]
        );
      } catch (err) {
        void Log(
          "frontend",
          "error",
          "hook",
          `SSE parse failed: ${(err as Error).message}`
        );
      }
    });
    es.onerror = () => {
      void Log("frontend", "warn", "hook", "SSE connection error");
    };
    return () => es.close();
  }, []);

  return { items, loading, error, refresh, create, acknowledge, remove };
}
