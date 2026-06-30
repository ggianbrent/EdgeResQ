# Contributing to EdgeResQ

Thank you for helping improve EdgeResQ.

## Repository conventions

EdgeResQ uses a monorepo structure so the mobile app, web dashboard, backend, and documentation stay aligned.

## Commit message format

Use this format for all commits:

```text
<type>: <short description>
```

### Recommended types

- `docs` for documentation changes
- `feat` for new features
- `fix` for bug fixes
- `chore` for maintenance tasks
- `refactor` for code restructuring
- `test` for test-only changes
- `build` for build or dependency updates
- `ci` for CI workflow changes

### Examples

- `docs: update architecture overview`
- `feat: add mobile intake flow`
- `fix: correct report validation`
- `chore: clean repo structure`

## Guidelines

- Keep commit subjects short and specific
- Use lowercase commit types
- Prefer one logical change per commit
- Make the message readable at a glance
- Keep documentation and implementation in sync

## Suggested workflow

1. Make changes in the appropriate folder.
2. Review the affected docs if architecture or flow changes.
3. Use a matching commit type.
4. Keep the commit subject concise.

## Repository structure reference

- `apps/mobile/` for the citizen mobile prototype
- `apps/web/` for the LGU dashboard
- `backend/` for shared services and ingestion logic
- `packages/` for shared schemas and utilities
- `docs/` for project documentation
- `infra/` for deployment and environment assets

## Pull requests

When opening a pull request, please use the repository PR template located at:

- [`.github/pull_request_template.md`](.github/pull_request_template.md)

Please include:

- a clear summary of the changes
- any important notes or follow-up work
- completed checklist items
- testing details when applicable