<div align="center">

# Server Monitoring System

**A local-first dashboard for real host metrics, public website availability and incident history.**

Built by **Md Aaquif Ansari** · [GitHub](https://github.com/aaquif0731)

</div>

---

## Introduction

Server Monitoring System is a portfolio project demonstrating full-stack monitoring fundamentals with Node.js, Express, SQLite and Socket.IO. It runs on your own machine, collects operating system metrics from that host, and monitors explicitly configured public HTTP/HTTPS endpoints. Website checks never imply access to a remote server's CPU, memory or disk.

## Features

- Live CPU, memory, disk, uptime and network details for the local host.
- Public website checks with status, latency, consecutive failures and TLS expiry when supported.
- Persistent SQLite history, service configuration, incidents, alerts and searchable logs.
- Socket.IO updates, CPU and memory charts, time filters and a compact mobile layout.
- Threshold notifications, acknowledgement, automatic incident creation and recovery.
- Read-only service status view that does not reveal local host metrics.
- Dark and light themes, configurable thresholds, polling and retention.
- Localhost-only development binding and optional Docker deployment.

## Technology

HTML5 · CSS3 · JavaScript · Node.js · Express 5 · SQLite (`node:sqlite`) · Socket.IO · Chart.js · systeminformation · Docker

## Architecture

```mermaid
flowchart LR
  Browser[Dashboard HTML / CSS / JS] <-->|REST + Socket.IO| Express[Express API]
  Express --> Monitor[Monitoring service]
  Monitor --> SI[systeminformation]
  Monitor --> HTTP[Public website checks]
  Monitor --> SQLite[(SQLite database)]
  Express --> SQLite
```

## Folder structure

```text
public/                 Browser app, styles and scripts
src/config.js           Runtime configuration
src/database/           SQLite initialization and schema
src/routes.js            REST endpoints
src/services/            Host, website, TLS and monitoring services
src/utils/               Safe log helper
tests/                   Node test runner checks
docs/                    Beginner technical guide
server.js                HTTP and Socket.IO entry point
```

## Requirements and installation

- Node.js 24 LTS recommended (Node 22.13+ supports the built-in SQLite API).
- npm 10+.

```sh
npm install
npm start
```

Copy `.env.example` to `.env` only when you want to override the defaults. On macOS, you can instead double-click **Start Server Monitoring.command** in Finder. It starts the local server, waits for `/api/health`, and opens the dashboard when ready. Keep its Terminal window open; press `Ctrl+C` there to stop the server cleanly.

For a manual start, run `npm start` (or `node server.js`) and open **http://127.0.0.1:3000** after the terminal reports that the server is running. For development with restart on file changes, run `npm run dev`. The server binds to `127.0.0.1` by default. SQLite is created in `data/monitor.db`; startup and shutdown do not delete monitoring data.

The server reports a health URL after binding. Check it with `curl http://127.0.0.1:3000/api/health`; it returns HTTP 200 only when the database can be queried. Set `PORT` to use another port. SQLite lock waits are bounded to five seconds so a second process using the same database fails with a clear message instead of hanging indefinitely.

### macOS startup troubleshooting

- **Port already in use:** stop the other monitoring server, or set a free `PORT` in `.env`, then launch again. The launcher reads the configured host and port.
- **Database busy:** close any other Server Monitoring System process using the same `DB_PATH`. Do not remove the database or its `-wal`/`-shm` files while a server is running.
- **ETIMEDOUT / `syscall: 'read'`:** preserve the complete terminal error and stack trace, verify the project folder and `data` directory are on an available local disk, then retry. The server now includes the full startup stack in its terminal message. This error was intermittent and its original source could not be confirmed from the available logs.
- **Launcher says dependencies are missing:** run `npm install` from this project folder and double-click the launcher again.
- **Browser did not open:** open the printed dashboard URL manually after `/api/health` responds successfully.

Environment variables are optional: `HOST`, `PORT`, `DB_PATH`, `SYSTEM_INTERVAL`, `WEBSITE_INTERVAL`, and `RETENTION_DAYS`. The dashboard Settings page persists runtime preferences. Website-specific intervals and timeouts are saved per service.

## API

All endpoints are local and unauthenticated; keep the development listener on localhost.

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Process health |
| GET | `/api/overview` | Latest host snapshot, services and alert summary |
| GET | `/api/system` | Current host metrics |
| GET/POST | `/api/services` | List or add a public HTTP service |
| PATCH/DELETE | `/api/services/:id` | Edit, pause/resume or remove service |
| POST | `/api/services/:id/check` | Run a manual health check |
| GET | `/api/metrics?seconds=3600` | Stored host samples |
| GET | `/api/analytics?seconds=86400` | Host, check and incident history |
| GET | `/api/incidents`, `/api/alerts`, `/api/logs` | Operational history |
| PATCH | `/api/alerts/:id/acknowledge` | Acknowledge an alert |
| GET | `/api/logs.csv` | Export logs as CSV |
| GET | `/api/status` | Public-safe service state summary |
| GET/PUT | `/api/settings` | Read or update preferences |

Socket.IO events: `metrics:update`, `service:check`, `alert:new`, and the `connection:ready` acknowledgement.

## Database

SQLite initializes tables and indexes automatically on startup. `services` stores endpoint configuration; `system_metrics` stores serialized host samples plus indexed common values; `checks` stores each real website result; `incidents` track failure and resolution; `alerts` track threshold and state events; `logs` provide operational history; `app_settings` persists preferences. WAL mode supports concurrent dashboard reads and writes. Historical data is pruned using the configured retention period.

## Monitoring methodology

The host collector uses systeminformation and reports unsupported measurements as unavailable. CPU temperature depends on OS/hardware access and can be unsupported on macOS. Filesystem and network counters are those exposed by the local OS. Website availability is calculated from HTTP results actually written to SQLite. Incidents open after repeated failed checks and resolve automatically after success. The availability denominator is the number of recorded checks; a fresh service has insufficient history.

## Security considerations

- Default listener is loopback-only. Do not expose the unauthenticated admin API to the internet.
- Service input accepts only HTTP/HTTPS on standard ports and screens resolved addresses against local/private ranges. Redirects are not followed.
- Configure only endpoints you own or are authorized to monitor. Monitor checks consume network resources.
- No credentials are required. Local SQLite records and `.env` are ignored by Git.
- The status endpoint intentionally omits hostnames, machine identity and system metrics.

## Screenshots

Screenshots can be added here after running the app locally. No deployment or hosted URL is claimed.

## Deployment

Optional local container:

```sh
docker compose up --build -d
```

The published port is bound to `127.0.0.1:3000`; Docker stores SQLite in a named volume. Stop with `docker compose down` (the volume remains). To remove stored data as well, use `docker compose down -v`.

## Known limitations

- This is a single-user local tool without authentication or multi-host agent support.
- Remote server resource metrics require a separate authorized agent, which is outside this implementation.
- macOS may not expose CPU temperature; disk stats can vary by mount layout.
- Checks use standard web ports, do not follow redirects, and only support publicly resolvable endpoints.
- The `node:sqlite` API is built into modern Node versions; older runtimes need upgrading.

## Roadmap

- Optional authenticated remote agents and signed metric ingestion.
- Better outage notifications through user-configured webhooks.
- Per-service availability reports and maintenance windows.
- Multi-user authentication and role-aware status page publishing.

## Developer

**Md Aaquif Ansari** — B.Tech Computer Science and Engineering student. [GitHub profile](https://github.com/aaquif0731)

This is a personal portfolio project. No open-source license is included.
