# API Contracts

## Purpose

This document defines the high-level data contracts used by EdgeResQ so that the mobile app, backend, and web dashboard stay in sync.

## Core entities

### Incident report
Represents an emergency submission from the mobile client.

Recommended fields:

- `id`
- `category`
- `resourcesNeeded`
- `latitude`
- `longitude`
- `severity`
- `status`
- `createdAt`

### Verification record
Represents backend validation and triage results.

Recommended fields:

- `incidentId`
- `verificationStatus`
- `confidenceScore`
- `sourceSignals`
- `updatedAt`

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
- Ensure every surface reads and writes the same core incident shape

## Suggested implementation approach

- Define schemas in `packages/`
- Validate incoming requests in `backend/`
- Reuse the same types in `apps/mobile/` and `apps/web/`
- Keep response payloads stable so the dashboard and mobile app remain synchronized

## Example incident shape

```json
{
  "id": "inc_001",
  "category": "flood",
  "resourcesNeeded": ["evacuation", "medical"],
  "latitude": 14.5995,
  "longitude": 120.9842,
  "severity": "high",
  "status": "pending",
  "createdAt": "2026-06-30T10:00:00Z"
}
```

## Notes

This document is intentionally implementation-agnostic and should be refined once the backend API is finalized.
