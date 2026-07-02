# Architecture Overview

## EdgeResQ

EdgeResQ is a software-first disaster response platform for Philippine LGUs. It is structured as a monorepo so the web dashboard, citizen-intake simulator, backend services, and shared assets can evolve together.

## System goals

- Enable fast citizen reporting during disasters
- Support LGU triage and verification workflows
- Keep the architecture zero-hardware and software-defined
- Work well in both online and degraded connectivity conditions
- Maintain consistent data contracts across the simulator, backend, and dashboard

## System surfaces

### 1. Web app (`web/`)
The web app hosts two experiences in one surface:

- **Citizen intake simulator** — a judge-facing, phone-shaped mockup of the citizen reporting flow (calamity type, location, resources needed), with adjustable demo conditions (GPS precision, network status, battery, sensor availability, photo availability, time of day, and dataset selection such as flood/typhoon/landslide simulation)
- **LGU triage dashboard** — incident mapping, verification state, and operational review for responders

### 2. Backend services
The backend is responsible for:

- ingesting incident payloads from **two input paths**:
  - **Online path** — fully structured JSON objects sent directly from the web client
  - **SMS fallback path** — a pipe-delimited string parsed by a dedicated tokenizer (`backend/src/utils/tokenizer.ts`) into the same internal incident shape used by the online path
- validating and normalizing reports
- handling verification logic (trust scoring against active disaster data)
- generating a short Gemini-based insight summary for each incident
- publishing updates to the dashboard
- coordinating shared schemas and downstream consumers

### 3. Shared packages
Shared packages contain reusable code and contracts such as:

- data schemas
- event types
- validation helpers
- utility functions

## Recommended repository structure

```text
EdgeResQ/
├── backend/
├── docs/
├── infra/
├── packages/
├── web/
├── .gitignore
├── bun.lock
├── CONTRIBUTING.md
├── package.json
└── README.md
```

## Data flow

1. A citizen submits an emergency report — either as structured JSON from the web client (via the simulator or a real intake form) or as an SMS string (offline fallback).
2. If SMS, the backend tokenizer parses the pipe-delimited string and decodes the hex payload into category, severity, and resources needed, producing the same shape as the JSON path.
3. The backend validates the report and runs trust scoring, checking for an active disaster within 50km of the reported coordinates using a PHIVOLCS data source.
4. Gemini generates a short 2-sentence insight for the incident.
5. The incident is recorded in Firebase and synchronized to the dashboard.
6. LGU staff review the incident on the dashboard and mark it for action.
7. Shared contracts keep the payload shape consistent across all surfaces.

## Design principles

- Keep the system modular
- Share types and schemas across surfaces
- Make offline behavior explicit
- Keep the demo easy to explain
- Prefer simple, clear repository organization
- Keep implementation and documentation aligned
