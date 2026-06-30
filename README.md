# EdgeResQ

**A Zero-Hardware, 4-Layer Agentic Disaster Triage Cockpit for Philippine LGUs.**

EdgeResQ is a monorepo for a disaster response platform with two prototype surfaces:

- **Mobile client** for citizen intake, offline capture, and edge telemetry
- **Web dashboard** for LGU triage, verification, and situational awareness

This repository is organized to keep shared contracts, backend logic, and documentation in one place.

## Repository layout

```text
EdgeResQ/
├── apps/
│   ├── mobile/
│   └── web/
├── backend/
├── packages/
├── docs/
├── infra/
├── .github/
└── README.md
```

## Planned modules

### `apps/mobile/`
Android client for the citizen intake flow, sensor-based checks, offline queueing, and fallback messaging.

### `apps/web/`
LGU dashboard for incident mapping, verification, triage, and operational review.

### `backend/`
Shared API and ingestion layer for validation, routing, and event processing.

### `packages/`
Shared schemas, types, and utilities used across mobile, web, and backend.

### `docs/`
Architecture notes, demo flow, and project documentation.

### `infra/`
Deployment helpers, Firebase setup, and environment configuration.

## Next steps

1. Scaffold the app folders
2. Define shared incident schemas
3. Add backend ingestion endpoints
4. Build the mobile prototype UI
5. Build the LGU dashboard prototype
