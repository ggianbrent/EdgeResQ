# Architecture Overview

## EdgeResQ

EdgeResQ is a software-first disaster response platform for Philippine LGUs. It is structured as a monorepo so the mobile client, web dashboard, backend services, and shared assets can evolve together.

## System goals

- Enable fast citizen reporting during disasters
- Support LGU triage and verification workflows
- Keep the architecture zero-hardware and software-defined
- Work well in both online and degraded connectivity conditions
- Maintain consistent data contracts across mobile, backend, and web surfaces

## System surfaces

### 1. Mobile client
The mobile app is the citizen-facing intake surface. It is responsible for:

- 3-step emergency reporting
- offline queueing
- local capture of report payloads
- sensor-assisted event detection
- fallback messaging when network access is limited

### 2. Backend services
The backend is responsible for:

- ingesting incident payloads
- validating and normalizing reports
- handling verification logic
- publishing updates to the dashboard
- coordinating shared schemas and downstream consumers

### 3. Web dashboard
The web dashboard is the LGU-facing operations surface. It is responsible for:

- incident mapping and triage
- verification states such as pending and verified
- operational review and incident tracking
- display of structured incident metadata

### 4. Shared packages
Shared packages contain reusable code and contracts such as:

- data schemas
- event types
- validation helpers
- utility functions

## Recommended repository structure

```text
EdgeResQ/
├── apps/
│   ├── mobile/
│   └── web/
├── backend/
├── packages/
├── docs/
├── infra/
└── .github/
```

## Data flow

1. A citizen submits an emergency report from the mobile app.
2. The backend receives and validates the report.
3. The incident is synchronized to the dashboard.
4. LGU staff review the incident and mark it for action.
5. Shared contracts keep the payload shape consistent across all surfaces.

## Design principles

- Keep the system modular
- Share types and schemas across surfaces
- Make offline behavior explicit
- Keep the demo easy to explain
- Prefer simple, clear repository organization
- Keep implementation and documentation aligned
