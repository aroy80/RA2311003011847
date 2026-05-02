# notification_app_be

Backend service for the Notification System. Express + TypeScript.

## Setup

```bash
cp .env.example .env       # then edit values
npm install
npm run dev                # starts on :4000 by default
```

## Endpoints

All routes are prefixed with `/api/v1`.

| Method | Path                       | Description                       |
| ------ | -------------------------- | --------------------------------- |
| POST   | `/notifications`           | Create a new notification         |
| GET    | `/notifications`           | List (filter `recipient`, `status`) |
| GET    | `/notifications/:id`       | Get one                           |
| PATCH  | `/notifications/:id/read`  | Mark as read                      |
| DELETE | `/notifications/:id`       | Remove                            |
| GET    | `/notifications/stream`    | SSE feed of new notifications     |
| GET    | `/health`                  | Liveness                          |

## Architecture

`route → controller → service → repository`. Storage is in-memory and
swappable via the `NotificationRepository` interface.

Every meaningful event is shipped to the evaluation test server through
the shared `logging_middleware` package.
