/**
 * REST routes for notifications. Wires URLs to controller methods.
 */

import { Router } from "express";
import { NotificationController } from "../controllers/notificationController";

export function notificationRoutes(
  controller: NotificationController
): Router {
  const r = Router();

  // SSE first so it does not collide with /:id below.
  r.get("/notifications/stream", controller.stream);

  r.post("/notifications", asyncWrap(controller.create));
  r.get("/notifications", asyncWrap(controller.list));
  r.get("/notifications/:id", asyncWrap(controller.get));
  r.patch("/notifications/:id/read", asyncWrap(controller.markRead));
  r.delete("/notifications/:id", asyncWrap(controller.remove));

  return r;
}

/** Forwards async errors to Express's error handler. */
function asyncWrap<T extends (...args: any[]) => any>(fn: T) {
  return (req: any, res: any, next: any) => {
    try {
      const out = fn(req, res, next);
      if (out && typeof out.catch === "function") out.catch(next);
    } catch (err) {
      next(err);
    }
  };
}
