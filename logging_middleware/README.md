# logging_middleware

A small, reusable logging package shared by the backend and frontend apps in
this repository. Every meaningful runtime event is forwarded to the
evaluation test server through a single function:

```ts
import { Log, configureLogger } from "logging-middleware";

configureLogger({
  baseUrl: "http://20.207.122.201/evaluation-service",
  accessToken: process.env.ACCESS_TOKEN,
});

await Log("frontend", "info", "page", "User opened the dashboard");
```

## API

### `Log(stack, level, package, message)`

| Param   | Type                                                                | Notes                                |
| ------- | ------------------------------------------------------------------- | ------------------------------------ |
| stack   | `"backend" \| "frontend"`                                           | Where the event originated.          |
| level   | `"debug" \| "info" \| "warn" \| "error" \| "fatal"`                 | Severity.                            |
| package | string-literal union (see `types.ts`)                               | Module that produced the event.      |
| message | `string`                                                            | Human-readable description.          |

Returns `Promise<LogResponseBody | null>` — `null` on transport failure.
The function **never throws**, so logging cannot crash the host app.

### `configureLogger(config)`

Configure the singleton once at app startup. Accepts:

- `baseUrl` — defaults to the evaluation server.
- `accessToken` — bearer token (no `Bearer ` prefix).
- `mirrorToConsole` — also `console.*` the event locally. Default `true`.
- `timeoutMs` — request timeout. Default `5000`.

## Build

```bash
npm install
npm run build
```

Outputs CommonJS + `.d.ts` to `dist/`.
