/**
 * In-memory repository for notifications.
 *
 * Hidden behind an interface so the storage backend can be swapped out
 * (e.g. to PostgreSQL or Redis) without changing services or controllers.
 */

import { Notification } from "../domain/notification";

export interface NotificationRepository {
  insert(n: Notification): Notification;
  findById(id: string): Notification | undefined;
  list(filter: { recipient?: string; status?: Notification["status"] }): Notification[];
  update(id: string, patch: Partial<Notification>): Notification | undefined;
  delete(id: string): boolean;
}

export class InMemoryNotificationRepository implements NotificationRepository {
  private store = new Map<string, Notification>();

  insert(n: Notification): Notification {
    this.store.set(n.id, n);
    return n;
  }

  findById(id: string): Notification | undefined {
    return this.store.get(id);
  }

  list(filter: { recipient?: string; status?: Notification["status"] }): Notification[] {
    // Hand-written filter + sort by createdAt desc — no external libraries.
    const out: Notification[] = [];
    for (const n of this.store.values()) {
      if (filter.recipient && n.recipient !== filter.recipient) continue;
      if (filter.status && n.status !== filter.status) continue;
      out.push(n);
    }
    // Manual insertion-sort by createdAt descending (small N expected).
    for (let i = 1; i < out.length; i++) {
      const cur = out[i];
      let j = i - 1;
      while (j >= 0 && out[j].createdAt < cur.createdAt) {
        out[j + 1] = out[j];
        j--;
      }
      out[j + 1] = cur;
    }
    return out;
  }

  update(id: string, patch: Partial<Notification>): Notification | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;
    const next: Notification = { ...existing, ...patch, id: existing.id };
    this.store.set(id, next);
    return next;
  }

  delete(id: string): boolean {
    return this.store.delete(id);
  }
}
