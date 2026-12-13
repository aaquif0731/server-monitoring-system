# A Beginner's Guide to Server Monitoring System

This guide follows one measurement from the operating system to the browser and explains the project vocabulary along the way.

## How a dashboard update happens

1. `server.js` creates the Express HTTP server and attaches Socket.IO to it.
2. The `Monitor` schedules a sample at the configured interval.
3. `src/services/system.js` asks `systeminformation` for CPU, memory, filesystem, network and OS information.
4. The monitoring service inserts the sample into SQLite, then broadcasts `metrics:update` over the socket.
5. `public/js/app.js` receives the event and updates the visible dashboard and chart.

Website monitoring follows a separate path. A service definition is stored in `services`; a bounded HTTP request produces a row in `checks`. Repeated failures create an incident once. A later successful check resolves that incident. This separation matters: HTTP uptime does not reveal a remote machine's internal resource usage.

## Important concepts

- **REST API:** A request/response interface. For example, `GET /api/services` reads configured checks and `POST /api/services` adds one.
- **WebSocket:** A long-lived connection that allows the server to push new samples without the browser repeatedly asking. Socket.IO reconnects after a dropped connection.
- **SQLite:** A relational database stored in one local file. Prepared statements keep user input separate from SQL syntax. WAL mode improves concurrent reads.
- **Sampling interval:** How often a new observation is collected. Faster sampling creates more database writes and network requests.
- **Availability:** Successful recorded checks divided by all recorded checks. An empty history cannot produce a meaningful percentage.
- **Incident:** A durable record for a continuing outage, with a start time and later resolution time.
- **SSRF:** A server-side request forgery can trick an application into making requests to internal services. This app rejects loopback/private destinations and does not follow redirects. Use only targets you are authorized to monitor.
- **Retention:** Old rows are removed after the configured number of days to limit database growth.

## Reading the source

- Start in `server.js` to understand process startup and dependencies.
- Read `src/database/index.js` for the persistent schema.
- Read `src/routes.js` for API inputs and outputs.
- Read `src/services/monitor.js` for sampling, thresholds and retention.
- Read `src/services/website.js` for endpoint validation, checks and incident transitions.
- Read `public/js/app.js` for page rendering, chart updates and socket events.

## Practical interview questions

### Why use both REST and Socket.IO?

REST is simple for user actions and history queries. Socket.IO is useful for pushing fresh measurements to connected dashboards without polling the server continuously.

### How does the application avoid duplicate outage incidents?

Before creating an incident for a failed service, the monitoring code checks for an unresolved incident for that same service. Recovery updates that incident with a resolution time.

### Why are service metrics and host metrics different?

Host metrics come from OS APIs on the machine running this process. A remote website response can show HTTP reachability and latency, but cannot reveal remote CPU or memory without a trusted remote agent.

### What happens when the browser disconnects?

Socket.IO retries the connection. REST data remains persisted, so a refreshed browser can retrieve the latest sample and chart history.

### How would you make this safe for multiple users?

Add authentication, authorization at each administrative API route, CSRF protections where cookie sessions are used, secrets management, rate limits, audit events and per-user ownership checks. Keep the status page data separate from administrative responses.

### How would you test monitoring incidents?

Inject a controllable check function or local test server, return a sequence of failures, assert one incident is opened, then return success and assert it resolves. Keep production SSRF restrictions enabled in user-facing flows.

## A good next learning exercise

Add a small authenticated agent protocol that signs timestamped host metric batches, rejects replayed messages and stores the remote host identity separately from website checks. Document the threat model before exposing that endpoint outside localhost.
