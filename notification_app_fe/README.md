# notification_app_fe

Frontend for the Notification System. React + Vite + TypeScript + Material UI.

## Setup

```bash
cp .env.example .env       # then edit values
npm install
npm run dev                # http://localhost:5173
```

The app proxies `/api` to `http://localhost:4000` (see `vite.config.ts`),
so run the backend (`notification_app_be`) in another terminal.

## Highlights

- **Inbox** with severity-coded alerts, status chips, and timestamps.
- **Compose** dialog with validation for recipient, title, body,
  severity, and channel.
- **Live updates** via Server-Sent Events — new notifications appear
  without a refresh.
- **MUI theme** with a custom palette and rounded shapes.
- **Mobile + desktop** responsive layout (stacks on small screens).
- Every API call and meaningful state transition is forwarded to the
  evaluation test server through `logging_middleware`.
