# Trust Score

## Overview

EdgeResQ uses a multi-signal approach to determine whether an incident should be treated as pending, likely valid, or verified.

## Goal

The trust score exists to help reduce false positives and improve LGU confidence in emergency reports while keeping the result explainable.

## Example signal sources

- citizen-submitted incident report
- device or sensor telemetry
- backend consistency checks
- geographic plausibility checks
- matching incident history or patterns
- cross-surface verification state

## Suggested scoring model

The exact formula can be defined later, but the scoring system should:

- combine several independent signals
- weight stronger evidence more heavily
- remain understandable to operators
- produce a simple display state for the dashboard
- be compatible with the incident lifecycle used in the rest of the repo

## Example states

Suggested incident states:

- `pending`
- `needs-review`
- `verified`
- `rejected`

## Dashboard behavior

- `pending`: the report is newly received or still under review
- `needs-review`: the report has some supporting signals but not enough confidence yet
- `verified`: the report is supported by enough signals to be treated as credible
- `rejected`: the report is determined to be invalid or duplicated beyond usefulness

## Design guidance

- Keep the score explainable
- Avoid black-box results in the operator UI
- Show the signals that contributed to the score
- Make the final state easy to scan on the dashboard
- Keep the scoring model aligned with the architecture and API contracts documents
