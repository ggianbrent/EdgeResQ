# API Contracts

## Purpose

This document defines the high-level data contracts used by EdgeResQ so that the web app (simulator and dashboard) and backend stay in sync.

## Input paths

The backend accepts incident data through two paths, which are normalized into the same internal incident shape before verification.

### 1. Online path (JSON)
The web client sends a fully structured JSON object directly to the backend when online.

### 2. SMS fallback path
Used when the citizen has no data connection. The SMS body is a pipe-delimited string:

```text
CITIZEN_ID|LATITUDE,LONGITUDE|SEVERITY|HEX_PAYLOAD
```

**Example:**
```text
USER-998|14.5995,120.9842|critical|0302000B000000000000000000000000000000000000000000
```

Parsed by `backend/src/utils/tokenizer.ts`, using `|` as the field delimiter.

#### Hex payload breakdown
| Bytes | Meaning | Example | Decoded |
|---|---|---|---|
| 1–2 | Calamity category | `03` | Landslide |
| 3–4 | Severity (01–04, low to critical) | `02` | Moderate |
| 4–8 | Resources needed (medical, rescue, evac, food, etc.) | — | — |

Once parsed, the SMS payload is converted into the same incident shape used by the online JSON path.

## Core entities

### Incident report
Represents an emergency submission, from either input path.

Recommended fields:

- `id`
- `category`
- `resourcesNeeded`
- `latitude`
- `longitude`
- `severity`
- `status`
- `createdAt`
- `source` (`"online"` or `"sms"`)

### Verification record
Represents backend validation and triage results.

Recommended fields:

- `incidentId`
- `verificationStatus`
- `confidenceScore`
- `sourceSignals`
- `updatedAt`

### Gemini insight
Represents the AI-generated summary attached to an incident.

Recommended fields:

- `incidentId`
- `summary` (2 sentences)
- `generatedAt`

### Dashboard event
Represents updates streamed to the LGU dashboard.

Recommended fields:

- `eventType`
- `incidentId`
- `payload`
- `timestamp`

## Contract principles

- Keep payloads small and predictable
- Use shared schema definitions where possible
- Prefer structured fields over free-form text
- Preserve timestamps in a consistent format
- Ensure every surface reads and writes the same core incident shape, regardless of input path

## Suggested implementation approach

- Define schemas in `packages/`
- Validate incoming requests (both JSON and parsed SMS) in `backend/`
- Reuse the same types across the simulator and dashboard in `web/`
- Keep response payloads stable so the dashboard and simulator remain synchronized

## Example incident shape

```json
{
  "id": "inc_001",
  "category": "landslide",
  "resourcesNeeded": ["evacuation", "medical"],
  "latitude": 14.5995,
  "longitude": 120.9842,
  "severity": "critical",
  "status": "pending",
  "source": "sms",
  "createdAt": "2026-06-30T10:00:00Z"
}
```

## Notes

This document is intentionally implementation-agnostic and should be refined once the backend API is finalized.
