<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:020617,50:172554,100:2563eb&height=250&section=header&text=SERVER%20MONITORING&fontSize=42&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Monitor.%20Analyze.%20Optimize.&descAlignY=58&descSize=20" alt="Server Monitoring System"/>

<br/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=19&duration=3000&pause=1000&color=60A5FA&center=true&vCenter=true&width=650&lines=Real-Time+Infrastructure+Monitoring;Website+Availability+and+Performance;Intelligent+Incident+Tracking;Built+for+Visibility+and+Reliability" alt="Animated introduction"/>

<br/>

![Node.js](https://img.shields.io/badge/Node.js-24_LTS-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socket.io&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br/>

[![Quick Start](https://img.shields.io/badge/QUICK_START-2563EB?style=for-the-badge&logo=rocket&logoColor=white)](#quick-start)
[![Architecture](https://img.shields.io/badge/ARCHITECTURE-172554?style=for-the-badge)](#system-architecture)
[![Documentation](https://img.shields.io/badge/DOCUMENTATION-18181B?style=for-the-badge&logo=readthedocs&logoColor=white)](./docs/TECHNICAL-GUIDE.md)

**Designed and developed by Md Aaquif Ansari**

[Portfolio](https://aaquif0731.github.io) · [GitHub](https://github.com/aaquif0731) · [LinkedIn](https://www.linkedin.com/in/mdaaquifansari/)

</div>

---

## Overview

### Infrastructure visibility, simplified.

Server Monitoring System is a local-first, full-stack observability application designed to transform operating system metrics and website availability into meaningful operational insights.

The platform combines real-time telemetry, historical analytics, persistent storage, automated incident tracking and a responsive monitoring interface within a unified application.

Built as a hands-on software engineering project, it demonstrates the practical integration of backend services, database architecture, real-time communication and frontend visualization.

> Real measurements. Persistent history. Actionable insights.

---

## Key Features

<table>
<tr>
<td width="50%" valign="top">

### Real-Time System Monitoring

Monitor CPU utilization, memory consumption, disk usage, network statistics and system uptime directly from the host machine.

</td>
<td width="50%" valign="top">

### Website Availability

Track HTTP/HTTPS availability, response latency, consecutive failures and TLS certificate expiry for authorized public endpoints.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Historical Analytics

Explore recorded performance metrics, availability history and operational trends through interactive charts and configurable time filters.

</td>
<td width="50%" valign="top">

### Incident Management

Automatically detect repeated service failures, record incidents and resolve them following successful recovery checks.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Alerts and Notifications

Configure monitoring thresholds, acknowledge alerts and review operational events through a centralized interface.

</td>
<td width="50%" valign="top">

### Persistent Storage

Store system metrics, service configurations, incidents, alerts and logs in SQLite with configurable data retention.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Live Communication

Receive monitoring updates through Socket.IO without manually refreshing the dashboard.

</td>
<td width="50%" valign="top">

### Modern User Experience

Responsive layouts, dark and light themes, configurable preferences and a dedicated read-only service status view.

</td>
</tr>
</table>

---

## Application Modules

| Module | Functionality |
|:---|:---|
| Overview | Centralized infrastructure and service summary |
| Server Monitoring | CPU, RAM, disk, network and uptime |
| Website Monitoring | Availability, response time and TLS |
| Network Performance | Network measurements and service latency |
| Analytics | Historical metrics and performance trends |
| Incidents | Failure detection and recovery history |
| Alerts | Threshold events and acknowledgement |
| Logs | Searchable operational history and CSV export |
| Status Page | Read-only service availability |
| Settings | Monitoring intervals, thresholds and retention |

---

## Technology Stack

<div align="center">

### Frontend

<img src="https://skillicons.dev/icons?i=html,css,js&theme=dark" alt="Frontend technologies"/>

### Backend

<img src="https://skillicons.dev/icons?i=nodejs,express,sqlite&theme=dark" alt="Backend technologies"/>

### Development and Deployment

<img src="https://skillicons.dev/icons?i=docker,git,github,vscode&theme=dark" alt="Development tools"/>

</div>

| Technology | Purpose |
|:---|:---|
| Node.js | JavaScript runtime |
| Express 5 | REST API and HTTP server |
| SQLite | Persistent local database |
| Socket.IO | Real-time event communication |
| Chart.js | Interactive data visualization |
| systeminformation | Operating system telemetry |
| HTML, CSS, JavaScript | Responsive dashboard interface |
| Docker | Optional containerized execution |

---

## System Architecture

```mermaid
flowchart TD
    A["Monitoring Dashboard"]
    B["Express HTTP Server"]
    C["REST API"]
    D["Socket.IO"]
    E["Monitoring Engine"]
    F["Host Metrics Collector"]
    G["Website Health Checker"]
    H["TLS Certificate Inspector"]
    I[("SQLite Database")]
    J["Incident and Alert Management"]

    A <-->|HTTP Requests| B
    A <-->|Live Updates| D
    B --> C
    C --> E
    C --> I
    E --> F
    E --> G
    E --> H
    E --> J
    E --> I
    E --> D
    J --> I

    style A fill:#172554,color:#ffffff,stroke:#60a5fa
    style E fill:#172554,color:#ffffff,stroke:#60a5fa
    style I fill:#164e63,color:#ffffff,stroke:#22d3ee
```

### Monitoring lifecycle

```mermaid
flowchart LR
    A[Collect Metrics] --> B[Process Results]
    B --> C[Persist Data]
    C --> D[Evaluate Thresholds]
    D --> E[Update Dashboard]
    D --> F[Record Alerts]
```

The application collects real host measurements and authorized website health results, stores them locally and communicates updates to connected dashboard clients.

---

## Engineering Highlights

| Engineering area | Implementation |
|:---|:---|
| Real-time systems | Socket.IO event-driven updates |
| Backend development | Modular Express routes and services |
| Database engineering | SQLite tables, indexes and WAL mode |
| Data lifecycle | Configurable historical retention |
| Reliability | Health endpoint and graceful shutdown |
| Incident detection | Consecutive-failure tracking and recovery |
| Security | Loopback binding and public endpoint validation |
| Portability | Optional Docker container and macOS launcher |
| Testing | Automated checks using Node.js test runner |

---

## Quick Start

### Prerequisites

- Node.js 24 LTS recommended
- npm 10 or newer
- Git

### 01 — Clone the repository

```bash
git clone https://github.com/aaquif0731/server-monitoring-system.git
cd server-monitoring-system
```

### 02 — Install dependencies

```bash
npm install
```

### 03 — Start the application

```bash
npm start
```

### 04 — Open the dashboard

Open:

**http://127.0.0.1:3000**

Keep the terminal running while using the application.

> The application runs locally by default. The localhost address is available only on the machine running the server.

### macOS one-click launcher

Double-click the following file in Finder:

```text
Start Server Monitoring.command
```

The launcher starts the server, waits for application readiness and opens the dashboard.

### Development mode

```bash
npm run dev
```

### Run automated tests

```bash
npm test
```

### Health check

```bash
curl http://127.0.0.1:3000/api/health
```

The health endpoint verifies that the application can query its database.

---

## Docker Deployment

Run the application in a local container:

```bash
docker compose up --build -d
```

Stop the container:

```bash
docker compose down
```

The application remains bound to localhost, and SQLite data is stored in a persistent named volume.

Docker host metrics may reflect the container environment rather than the underlying physical machine.

---

## Project Structure

```text
server-monitoring-system/
│
├── public/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   └── app.js
│   └── index.html
│
├── src/
│   ├── database/
│   │   └── index.js
│   ├── services/
│   │   ├── monitor.js
│   │   ├── system.js
│   │   ├── website.js
│   │   └── tls.js
│   ├── utils/
│   │   └── log.js
│   ├── config.js
│   └── routes.js
│
├── tests/
│   └── core.test.js
│
├── docs/
│   └── TECHNICAL-GUIDE.md
│
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
├── server.js
├── Start Server Monitoring.command
└── README.md
```

---

## Configuration

Copy `.env.example` to `.env` when custom runtime configuration is required.

| Variable | Purpose |
|:---|:---|
| `HOST` | Server binding address |
| `PORT` | HTTP server port |
| `DB_PATH` | SQLite database location |
| `SYSTEM_INTERVAL` | Host metrics collection interval |
| `WEBSITE_INTERVAL` | Website monitoring interval |
| `RETENTION_DAYS` | Historical data retention |

Runtime preferences can also be managed through the dashboard Settings page.

---

## API Reference

<details>
<summary><b>Expand REST API documentation</b></summary>

<br/>

| Method | Endpoint | Description |
|:---|:---|:---|
| GET | `/api/health` | Application health |
| GET | `/api/overview` | Monitoring overview |
| GET | `/api/system` | Host system metrics |
| GET | `/api/services` | Monitored services |
| POST | `/api/services` | Add a service |
| PATCH | `/api/services/:id` | Update a service |
| DELETE | `/api/services/:id` | Remove a service |
| POST | `/api/services/:id/check` | Manual health check |
| GET | `/api/metrics?seconds=3600` | Historical host metrics |
| GET | `/api/analytics?seconds=86400` | Historical analytics |
| GET | `/api/incidents` | Incident history |
| GET | `/api/alerts` | Alert history |
| PATCH | `/api/alerts/:id/acknowledge` | Acknowledge alert |
| GET | `/api/logs` | Operational logs |
| GET | `/api/logs.csv` | Export logs |
| GET | `/api/status` | Read-only service status |
| GET | `/api/settings` | Retrieve settings |
| PUT | `/api/settings` | Update settings |

</details>

<details>
<summary><b>Expand Socket.IO event documentation</b></summary>

<br/>

| Event | Purpose |
|:---|:---|
| `metrics:update` | Host metrics update |
| `service:check` | Website check result |
| `alert:new` | New monitoring alert |
| `connection:ready` | Connection acknowledgement |

</details>

---

## Database Design

SQLite provides persistent storage for operational data.

| Table | Responsibility |
|:---|:---|
| `services` | Monitored endpoint configuration |
| `system_metrics` | Historical host measurements |
| `checks` | Website availability results |
| `incidents` | Service failure and recovery |
| `alerts` | Monitoring events |
| `logs` | Operational activity |
| `app_settings` | Persistent application preferences |

The database initializes automatically during startup. WAL mode supports concurrent dashboard reads and writes, while retention settings control historical storage growth.

---

## Security and Reliability

The application is designed primarily for single-user local monitoring.

- Loopback-only binding by default.
- HTTP/HTTPS endpoint validation.
- Screening of resolved addresses against private and local network ranges.
- No automatic redirect following during website checks.
- Local databases and environment files excluded from version control.
- Bounded database lock waits.
- Graceful application shutdown.
- Read-only status endpoint that excludes local host metrics and machine identity.

> **Important:** The administrative API is currently unauthenticated. Do not expose the application directly to the public internet. Public deployment requires additional authentication, authorization and security hardening.

Only monitor endpoints that you own or are authorized to monitor.

---

## Monitoring Methodology

<details>
<summary><b>How measurements are collected</b></summary>

<br/>

Host measurements are collected using systeminformation and reflect the operating environment where the application is running.

Website availability is calculated using recorded HTTP/HTTPS check results. Services with insufficient history cannot provide meaningful historical availability statistics.

Incidents are opened following repeated failed checks and resolved following successful recovery.

Unsupported operating system measurements are displayed as unavailable rather than fabricated.

</details>

<details>
<summary><b>Startup troubleshooting</b></summary>

<br/>

- **Port already in use:** Stop the conflicting process or configure another port.
- **Database busy:** Close other instances using the same database.
- **Missing dependencies:** Run `npm install`.
- **Connection refused:** Confirm that the Node.js server is running.
- **ETIMEDOUT:** Preserve the terminal error and verify that the project and database are accessible on the local disk.
- **Browser does not open:** Open the dashboard URL manually after the health endpoint responds.

Do not delete SQLite database, WAL or SHM files while the application is running.

</details>

---

## Current Limitations

- Single-user local monitoring architecture.
- No built-in multi-user authentication.
- Remote CPU, RAM and disk monitoring requires an authorized remote agent.
- CPU temperature availability depends on operating system and hardware support.
- Website monitoring is limited to supported public HTTP/HTTPS endpoints.
- No public hosted deployment is currently provided.

---

## Development Roadmap

- [x] Real-time host monitoring
- [x] Website availability monitoring
- [x] Historical performance analytics
- [x] SQLite persistence
- [x] Incident tracking and recovery
- [x] Threshold-based alerts
- [x] Dark and light themes
- [x] Responsive dashboard
- [x] Local Docker configuration
- [x] macOS startup launcher
- [ ] Authenticated remote monitoring agents
- [ ] Signed metric ingestion
- [ ] Webhook notifications
- [ ] Scheduled maintenance windows
- [ ] Multi-user authentication
- [ ] Role-based access control
- [ ] Secure hosted demonstration

---

## About the Developer

<div align="center">

<img src="https://github.com/aaquif0731.png" width="100" alt="Developer profile"/>

### Md Aaquif Ansari

**Computer Science and Engineering Undergraduate**

The Assam Royal Global University · Guwahati, India

Exploring software engineering, full-stack development, backend infrastructure and intelligent systems through practical projects.

[![Portfolio](https://img.shields.io/badge/PORTFOLIO-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](https://aaquif0731.github.io)
[![GitHub](https://img.shields.io/badge/GITHUB-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/aaquif0731)
[![LinkedIn](https://img.shields.io/badge/LINKEDIN-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mdaaquifansari/)
[![Email](https://img.shields.io/badge/CONTACT-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:aaquif0731@gmail.com)

</div>

---

## License

This is a personal portfolio project. No open-source license has been granted.

---

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=17&duration=3500&pause=1000&color=60A5FA&center=true&vCenter=true&width=600&lines=Engineering+for+Visibility.;Building+for+Reliability.;Learning+Through+Innovation." alt="Animated closing message"/>

**Monitor. Analyze. Optimize.**

<sub>Designed and developed by Md Aaquif Ansari</sub>

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:07111f,50:172554,100:2563eb&height=100&section=footer"/>

</div>
