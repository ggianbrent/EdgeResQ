# Demo Flow

## Purpose

This document describes the recommended demo flow for EdgeResQ and keeps the mobile, backend, and web story aligned.

## Demo sequence

### 1. Set the context
Present the problem of disaster reporting and LGU triage in low-connectivity or high-stress environments.

### 2. Show the mobile prototype
Demonstrate the citizen intake flow:

- select a calamity type
- choose required resources
- confirm and submit the report

### 3. Explain offline handling
Show how the report can be queued locally when connectivity is unavailable.
If a network path is restored, the report is synchronized to the backend.

### 4. Show the backend handoff
Explain that the backend validates the report, normalizes the payload, and prepares it for dashboard display.

### 5. Open the web dashboard
Show the LGU triage cockpit with:

- live incident markers
- report status
- verification state
- incident details panel

### 6. Explain the trust and verification story
Describe how the dashboard can move an incident from pending to verified using multiple signals.

### 7. End with impact
Summarize how the system helps responders, LGUs, and vulnerable communities.

## Suggested talking points

- software-first disaster response
- shared schemas across apps
- offline resilience
- LGU-centered triage workflow
- simple user experience during emergencies
- consistent data flow from report to operations

## Demo tips

- Keep the flow short and visual
- Use the same sample incident across mobile and web
- Show the transition from report submission to dashboard visibility
- Keep jargon minimal during the live presentation
- Make sure the demo state matches the architecture description
