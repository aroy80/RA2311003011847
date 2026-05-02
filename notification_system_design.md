# Notification System — Design Document

## 1. Overview

The Notification System is a small, end-to-end demonstration of how a
production web application can deliver **real-time, multi-channel
notifications** to its users. It is split into three independently
deployable units:

| Unit                   | Responsibility                                           |
| ---------------------- | -------------------------------------------------------- |
| `notification_app_fe`  | Browser UI — compose, list, and acknowledge notifications |
| `notification_app_be`  | HTTP API — persistence, delivery, fan-out                |
| `logging_middleware`   | Reusable client that ships every audit event to the test server |

All units are written in TypeScript. The frontend uses React + Vite + Material UI.
The backend uses Express. There is no external algorithmic library — sorting,
deduplication, and ordering are all hand-written.

## 2. Goals & Non-Goals

### Goals
- Deliver notifications to users with **sub-second perceived latency**.
- Persist every notification durably so a refresh does not lose state.
- Provide **per-event audit logging** to the evaluation test server.
- Keep the public API minimal, idiomatic REST, and self-describing.

### Non-Goals (for this submission)
- Multi-tenant isolation, role-based access control.
- Push delivery to mobile/native runtimes (the design accommodates it; it
  is not implemented here).
- Horizontal scaling: a single backend instance is assumed.

## 3. High-Level Architecture

```
                   ┌──────────────────────┐
                   │  Evaluation Server    │
                   │  /logs   /auth        │
                   └──────────▲────────────┘
                              │ HTTP (Bearer)
              ┌───────────────┴───────────────┐
              │                               │
     ┌────────┴────────┐             ┌────────┴────────┐
     │  Frontend (FE)  │  REST/JSON  │  Backend (BE)   │
     │  React + MUI    ├────────────►│  Express + TS   │
     │                 │◄────────────┤                 │
     └─────────────────┘   SSE/poll  └─────────────────┘
              │                               │
              └────────► logging_middleware ◄─┘
```

- **REST/JSON** is the synchronous read/write channel.
- **Server-Sent Events (SSE)** push new notifications to the FE in real time.
  Polling is the documented fallback.
- **logging_middleware** is imported by both FE and BE. Every important
  state transition (auth, create, deliver, acknowledge, error) is logged.

## 4. Data Model

### `Notification`
| Field        | Type                                  | Notes                                |
| ------------ | ------------------------------------- | ------------------------------------ |
| `id`         | `string` (UUID v4)                    | Primary key.                         |
| `recipient`  | `string`                              | User id / email.                     |
| `title`      | `string`                              | ≤ 120 chars.                         |
| `body`       | `string`                              | ≤ 2000 chars.                        |
| `severity`   | `"info" \| "success" \| "warning" \| "error"` | Drives UI styling.        |
| `channel`    | `"in_app" \| "email" \| "sms"`        | Delivery target.                     |
| `status`     | `"queued" \| "delivered" \| "read"`   | Lifecycle.                           |
| `createdAt`  | `string` (ISO-8601)                   | Server-assigned.                     |
| `readAt`     | `string \| null`                      | Set when the user acknowledges.      |

For this submission, persistence is an in-memory `Map<string, Notification>`.
The repository pattern is used so the storage backend can be swapped for
PostgreSQL or Redis without touching controllers or services.

## 5. API

All routes are prefixed with `/api/v1`. All responses are JSON.

| Method | Path                          | Purpose                                        |
| ------ | ----------------------------- | ---------------------------------------------- |
| POST   | `/notifications`              | Create + enqueue a new notification.           |
| GET    | `/notifications`              | List notifications (filter by `recipient`, `status`). |
| GET    | `/notifications/:id`          | Fetch a single notification.                   |
| PATCH  | `/notifications/:id/read`     | Mark a notification as read.                   |
| DELETE | `/notifications/:id`          | Remove a notification.                         |
| GET    | `/notifications/stream`       | SSE feed of new notifications.                 |
| GET    | `/health`                     | Liveness probe.                                |

### Example — create

```
POST /api/v1/notifications
Content-Type: application/json

{
  "recipient": "user@example.com",
  "title": "Build #482 succeeded",
  "body": "Your deployment finished in 3m 12s.",
  "severity": "success",
  "channel": "in_app"
}
```

```
201 Created
{
  "id": "f6c…",
  "recipient": "user@example.com",
  ...
  "status": "queued",
  "createdAt": "2026-05-02T10:14:00.000Z",
  "readAt": null
}
```

## 6. Frontend Architecture

```
src/
├── api/             axios client + endpoint wrappers
├── components/      reusable presentational components
│   ├── NotificationList.tsx
│   ├── NotificationItem.tsx
│   └── ComposeDialog.tsx
├── hooks/           data hooks (useNotifications, useLiveStream)
├── pages/           route-level views (Inbox, Compose, Settings)
├── state/           lightweight context store
└── main.tsx         app entry, router, theme, logger init
```

- **State**: a single `NotificationsContext` exposing `{ items, refresh, markRead, create }`.
- **Live updates**: `useLiveStream` subscribes to `/notifications/stream`
  via `EventSource` and merges incoming events into the cache.
- **Styling**: Material UI components + a custom theme. No third-party CSS
  framework beyond MUI is used (per evaluation rules).
- **Responsiveness**: every layout is built with MUI's `Grid`/`Stack` and is
  verified at 360 px (mobile) and 1440 px (desktop) breakpoints.

## 7. Backend Architecture

```
src/
├── config/          env + logger bootstrap
├── routes/          express routers (notifications, health)
├── controllers/     thin HTTP layer
├── services/        business logic (deduplication, ordering)
├── repositories/    storage access (in-memory today)
├── domain/          entities + zod validators
├── middleware/      requestId, error handler, request logger
└── server.ts        composition root
```

A request flows: **route → middleware → controller → service →
repository**. Every layer can call `Log(...)` with its own `package` value
so events are filterable in the central log.

## 8. Logging Strategy

Every layer emits structured logs through the shared middleware:

| Where        | Stack      | Package       | Example level |
| ------------ | ---------- | ------------- | ------------- |
| Auth refresh | both       | `auth`        | `info`/`error`|
| HTTP routes  | backend    | `route`       | `info`        |
| Validation   | backend    | `handler`     | `warn`        |
| DB ops       | backend    | `repository`  | `debug`       |
| Page mount   | frontend   | `page`        | `info`        |
| API calls    | frontend   | `api`         | `info`/`error`|
| Errors       | both       | `middleware`  | `error`/`fatal` |

Failures inside the logger are swallowed — logging never crashes the app.

## 9. Security

- The bearer token from the test server is held only in `.env` files
  (gitignored) and in-memory; it is never written to disk by the apps.
- All API responses set `Cache-Control: no-store` for authenticated routes.
- Input validation uses `zod` schemas; unknown keys are stripped.
- CORS is restricted to the FE's origin in production.

## 10. Future Work

- Swap the in-memory repository for PostgreSQL.
- Add a worker process for actual email/SMS delivery (BullMQ + Redis).
- Add per-user preferences (quiet hours, digest mode).
- Add E2E tests with Playwright covering compose → deliver → acknowledge.
