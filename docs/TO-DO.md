# EdgeResQ Completion Checklist

## 1. Repository foundation
- [x] Confirm the final monorepo layout is implemented, not just documented
- [x] Ensure `apps/mobile/`, `apps/web/`, `backend/`, `packages/`, `docs/`, `infra/`, and `.github/` all exist and are populated appropriately
- [ ] Remove or update any placeholder-only directories once real source is added
- [ ] Standardize the package manager/tooling choice across the repo
  - [ ] Decide whether the root uses npm, Bun, or a mixed setup
  - [ ] Remove conflicting lockfile/tooling conventions if needed
  - [ ] Document the chosen standard in the root README and setup docs

## 2. Documentation and README sync
- [ ] Verify the root `README.md` matches the actual repository state
  - [ ] Update any “planned modules” text once modules are implemented
  - [ ] Ensure the repository structure diagram reflects reality
  - [ ] Ensure references to setup docs and PR templates are correct
- [ ] Keep `docs/architecture.md` aligned with the implemented architecture
  - [ ] Confirm the written data flow matches actual backend/mobile/web behavior
  - [ ] Update surface responsibilities if implementation differs
- [ ] Keep `docs/api-contracts.md` aligned with actual shared types and API payloads
  - [ ] Replace “recommended fields” with implemented schema details when ready
  - [ ] Add versioning or compatibility notes if payloads evolve
- [ ] Keep `docs/trust-score.md` aligned with real verification logic
  - [ ] Define the final scoring formula or note that it is intentionally abstract
  - [ ] Ensure dashboard statuses match the backend’s actual incident lifecycle
- [ ] Keep `docs/demo-flow.md` aligned with actual demo behavior
  - [ ] Update demo steps to match the implemented mobile and dashboard UI
  - [ ] Verify offline handling and sync behavior is accurately described
- [ ] Keep `docs/dev-setup.md` accurate
  - [ ] Verify the listed runtime dependencies match installed dependencies
  - [ ] Document the real install and run commands
  - [ ] Add missing environment variables to `.env.example`
- [ ] Keep `docs/project-notes.md` consistent with architecture and API docs
- [ ] Add any missing documentation index or navigation page if the docs folder grows

## 3. Shared contracts and packages
- [ ] Create or finish the shared `packages/` layer
  - [ ] Shared incident schema definitions
  - [ ] Shared types for reports, verification, and dashboard events
  - [ ] Shared validation helpers
  - [ ] Shared utilities used by mobile, web, and backend
- [ ] Ensure the contract names and field names are identical across all surfaces
- [ ] Add schema tests to prevent contract drift
- [ ] Document how shared packages should be imported and versioned

## 4. Backend completion
- [ ] Finish the backend service implementation
  - [ ] Incident ingestion endpoint
  - [ ] Payload validation and normalization
  - [ ] Verification/trust-scoring logic
  - [ ] Dashboard event publishing
- [ ] Confirm Firebase Admin initialization is robust
  - [ ] Support local dev fallback only where appropriate
  - [ ] Fail clearly when required credentials are missing in production
- [ ] Define and document the backend API surface
  - [ ] Request shapes
  - [ ] Response shapes
  - [ ] Error codes
  - [ ] Validation failures
- [ ] Finalize environment variable handling
  - [ ] `FIREBASE_SERVICE_ACCOUNT_JSON`
  - [ ] Any Gemini or other AI-related credentials
  - [ ] Any dashboard/websocket/pubsub settings
- [ ] Add backend tests
  - [ ] Unit tests for validation
  - [ ] Tests for trust-score logic
  - [ ] Integration tests for ingestion and persistence
- [ ] Add logging, observability, and error handling
  - [ ] Structured logs
  - [ ] Traceable incident IDs
  - [ ] Clear error messages for operators and clients

## 5. Mobile app completion
- [ ] Implement the citizen intake flow in `apps/mobile/`
  - [ ] Calamity type selection
  - [ ] Resource needs selection
  - [ ] Review/confirm submission
  - [ ] Final submission state
- [ ] Add offline queueing
  - [ ] Persist unsent reports locally
  - [ ] Retry when connectivity returns
  - [ ] Prevent duplicate submissions
- [ ] Add sensor-assisted or device-assisted checks if intended
- [ ] Ensure mobile uses the shared schemas from `packages/`
- [ ] Add mobile UI states
  - [ ] Loading
  - [ ] Success
  - [ ] Error
  - [ ] Offline queued
- [ ] Add mobile testing
  - [ ] Component tests
  - [ ] Integration tests for submission flow
  - [ ] Manual QA checklist for Android devices/emulators

## 6. Web dashboard completion
- [ ] Implement the LGU triage cockpit in `apps/web/`
  - [ ] Incident map
  - [ ] Incident list or queue
  - [ ] Status/verification view
  - [ ] Incident details panel
- [ ] Add dashboard actions
  - [ ] Mark pending/needs-review/verified/rejected
  - [ ] Display supporting evidence or signals
  - [ ] Show timestamps and source metadata
- [ ] Ensure dashboard consumes the same shared schema contracts
- [ ] Add dashboard state management and refresh logic
  - [ ] Live updates or polling
  - [ ] Empty state
  - [ ] Error state
- [ ] Add web testing
  - [ ] Component tests
  - [ ] End-to-end triage flow tests
  - [ ] Accessibility checks

## 7. Authentication, access, and roles
- [ ] Define whether the system requires user authentication
- [ ] Implement role separation if needed
  - [ ] Citizen access for mobile intake
  - [ ] LGU operator access for the dashboard
  - [ ] Admin access for configuration or analytics
- [ ] Add secure credential handling for all services
- [ ] Document any access assumptions clearly

## 8. Infrastructure and deployment
- [ ] Complete `infra/` with actual deployment assets
  - [ ] Firebase configuration
  - [ ] Environment templates
  - [ ] Deployment scripts or IaC
- [ ] Decide hosting targets for backend, web, and supporting services
- [ ] Add production environment setup documentation
- [ ] Ensure secrets are not committed and are documented via examples only
- [ ] Add deployment validation steps
  - [ ] Build verification
  - [ ] Smoke test checklist
  - [ ] Rollback plan

## 9. CI/CD and automation
- [ ] Add GitHub Actions workflows if they are not present or complete
  - [ ] Lint
  - [ ] Typecheck
  - [ ] Test
  - [ ] Build
- [ ] Add workflow caching and dependency installation strategy
- [ ] Add PR checks that match repository conventions
- [ ] Ensure the PR template reflects the actual review needs

## 10. Quality, linting, and testing
- [ ] Add consistent linting and formatting across TypeScript packages
- [ ] Add type-checking for each app/package/backend layer
- [ ] Create test coverage expectations for core logic
- [ ] Add regression tests for critical disaster-triage flows
- [ ] Add accessibility and usability checks for the web dashboard
- [ ] Add error-path tests for offline and degraded connectivity scenarios

## 11. Data, security, and reliability
- [ ] Define data retention and incident history behavior
- [ ] Add validation for geolocation and severity fields
- [ ] Ensure duplicate or malformed reports are handled safely
- [ ] Protect any sensitive incident or citizen data appropriately
- [ ] Make trust-score and verification states explainable to operators
- [ ] Ensure offline sync is resilient and idempotent

## 12. UX and product completeness
- [ ] Finalize the mobile reporting UX
- [ ] Finalize the LGU dashboard UX
- [ ] Add empty, loading, offline, and error states everywhere needed
- [ ] Verify the demo story matches the actual product flow
- [ ] Ensure language and labels are understandable for Philippine LGU use
- [ ] Confirm the zero-hardware positioning is reflected consistently in the product copy

## 13. Documentation finish line
- [ ] Add a top-level docs index if helpful
- [ ] Document setup for contributors and maintainers
- [ ] Document architecture decisions that affect multiple modules
- [ ] Document API contracts and shared schema ownership
- [ ] Document demo instructions and sample scenarios
- [ ] Document deployment and environment requirements
- [ ] Keep the README, docs, and implementation synchronized before release

## 14. Release readiness
- [ ] Verify all critical flows work end-to-end
  - [ ] Mobile report creation
  - [ ] Backend ingestion
  - [ ] Dashboard triage
  - [ ] Trust-state transitions
- [ ] Confirm docs are updated to match the shipped behavior
- [ ] Confirm install/setup steps work from a clean clone
- [ ] Confirm build/test commands pass
- [ ] Prepare a release checklist and versioning approach