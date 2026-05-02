/**
 * Business logic layer for notifications. Knows nothing about HTTP.
 */

import { v4 as uuidv4 } from "uuid";
import { Log } from "logging-middleware";
import {
  CreateNotificationInput,
  Notification,
} from "../domain/notification";
import { NotificationRepository } from "../repositories/notificationRepository";

type Subscriber = (n: Notification) => void;

export class NotificationService {
  private subscribers = new Set<Subscriber>();

  constructor(private readonly repo: NotificationRepository) {}

  /** Subscribe to newly created notifications (used by the SSE route). */
  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    return () => this.subscribers.delete(fn);
  }

  create(input: CreateNotificationInput): Notification {
    const now = new Date().toISOString();
    const n: Notification = {
      id: uuidv4(),
      recipient: input.recipient,
      title: input.title,
      body: input.body,
      severity: input.severity,
      channel: input.channel,
      status: "queued",
      createdAt: now,
      readAt: null,
    };
    this.repo.insert(n);
    void Log("backend", "info", "service", `notification ${n.id} created`);
    // Simulate immediate delivery for in-app notifications.
    if (n.channel === "in_app") {
      this.repo.update(n.id, { status: "delivered" });
      n.status = "delivered";
    }
    this.fanout(n);
    return n;
  }

  list(filter: { recipient?: string; status?: Notification["status"] }) {
    return this.repo.list(filter);
  }

  get(id: string) {
    return this.repo.findById(id);
  }

  markRead(id: string): Notification | undefined {
    const updated = this.repo.update(id, {
      status: "read",
      readAt: new Date().toISOString(),
    });
    if (updated) {
      void Log("backend", "info", "service", `notification ${id} marked read`);
    }
    return updated;
  }

  remove(id: string): boolean {
    const ok = this.repo.delete(id);
    if (ok) {
      void Log("backend", "info", "service", `notification ${id} deleted`);
    }
    return ok;
  }

  private fanout(n: Notification) {
    for (const fn of this.subscribers) {
      try {
        fn(n);
      } catch (err) {
        void Log(
          "backend",
          "error",
          "service",
          `subscriber failed: ${(err as Error).message}`
        );
      }
    }
  }
}
