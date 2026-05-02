/**
 * Thin HTTP layer for notifications. Delegates all business logic to
 * `NotificationService` and only handles parsing, status codes, and
 * response shaping.
 */

import { Request, Response } from "express";
import {
  CreateNotificationInput,
  ListQuery,
} from "../domain/notification";
import { HttpError } from "../middleware/errorHandler";
import { NotificationService } from "../services/notificationService";

export class NotificationController {
  constructor(private readonly service: NotificationService) {}

  create = (req: Request, res: Response): void => {
    const input = CreateNotificationInput.parse(req.body);
    const created = this.service.create(input);
    res.status(201).json(created);
  };

  list = (req: Request, res: Response): void => {
    const query = ListQuery.parse(req.query);
    res.json(this.service.list(query));
  };

  get = (req: Request, res: Response): void => {
    const found = this.service.get(req.params.id);
    if (!found) throw new HttpError(404, "notification not found");
    res.json(found);
  };

  markRead = (req: Request, res: Response): void => {
    const updated = this.service.markRead(req.params.id);
    if (!updated) throw new HttpError(404, "notification not found");
    res.json(updated);
  };

  remove = (req: Request, res: Response): void => {
    const ok = this.service.remove(req.params.id);
    if (!ok) throw new HttpError(404, "notification not found");
    res.status(204).send();
  };

  /** SSE — long-lived connection that streams new notifications. */
  stream = (req: Request, res: Response): void => {
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-store",
      Connection: "keep-alive",
    });
    res.flushHeaders();
    res.write(`: connected ${new Date().toISOString()}\n\n`);

    const unsubscribe = this.service.subscribe((n) => {
      res.write(`event: notification\n`);
      res.write(`data: ${JSON.stringify(n)}\n\n`);
    });

    req.on("close", () => {
      unsubscribe();
      res.end();
    });
  };
}
