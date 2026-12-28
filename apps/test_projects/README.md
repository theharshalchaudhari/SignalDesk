# Demo APIs

These are independent, in-memory demo APIs that use only Node.js built-ins.

Start each API from the repository root in a separate terminal:

```bash
pnpm --filter @signaldesk/test-project1 dev
pnpm --filter @signaldesk/test-project2 dev
```

Project 1 listens on `http://127.0.0.1:4003` and provides:

- `GET /health`
- `GET /api/projects`
- `GET /api/projects/:id`
- `POST /api/projects` with a JSON `name` and optional `description`

Project 2 listens on `http://127.0.0.1:4004` and provides:

- `GET /health`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks` with a JSON `title` and optional `status`
- `GET /api/metrics`

When the SignalDesk backend runs in development mode, these two localhost
services can be registered as monitored endpoints. Production still requires
public HTTP or HTTPS URLs.

Created records are kept in memory and reset when the corresponding server
restarts.
