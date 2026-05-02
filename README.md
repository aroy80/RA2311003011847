# RA2311003011847

Submission repository for the Campus Hiring Evaluation — Frontend Track.

## Structure

```
.
├── logging_middleware/          Reusable logging package (TypeScript)
├── notification_system_design.md   Architecture & design document
├── notification_app_be/         Backend service (Express + TypeScript)
├── notification_app_fe/         Frontend web app (React + Vite + TS + MUI)
└── .gitignore
```

## Quick Start

Each subfolder is an independent project with its own `package.json`. From its
directory:

```bash
npm install
npm run dev
```

Configure credentials in a local `.env` file (see each project's `.env.example`).

## Tracks

This submission targets the **Frontend** track. The backend service exists to
support the frontend and to demonstrate end-to-end integration.

## Notes

- Styling: Material UI (per evaluation guidelines).
- Language: TypeScript across all projects.
- Logging: every meaningful runtime event is forwarded to the evaluation
  test-server via the shared `logging_middleware` package.
