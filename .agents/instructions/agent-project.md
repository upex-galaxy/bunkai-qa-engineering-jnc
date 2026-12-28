---
id: project
title: 'Project-specific instructions'
load_when: 'anything specific to this project: its own conventions, guardrails, environments or vocabulary not covered by another section'
triggers: []
paths: []
---

# Project-specific instructions

> Project-owned overlay. The boilerplate delivers this file once and never overwrites it; every other file in this folder is synced from upstream. Write this project's own rules here, one heading per topic, instead of editing `AGENTS.md` or a synced section. Knowledge about the system under test belongs in a project context skill (`<aspect>-context`), not here.

Add `triggers:` regex sources to the frontmatter above when a rule here should be routed by keyword (the hook reads them), and keep every `NEVER` / `MUST` line reachable: cite `Rule #N`, binding: `/<skill>`, or enforced: `bun run <script>` (checked by `bun run instructions:check`).

## Project context skills

One row per skill this project authored: the `<aspect>-context` skills `project-context` mode `context-skill` creates, and any other skill the project added. The skill router in `agent-skills-and-mcps.md` is synced, so `bun sync` overwrites a row written there; this file is never overwritten. Add each skill's trigger phrases to `triggers:` above as regex sources too, so the hook routes this file when a prompt names them. `bun run instructions:check` fails a row whose `.agents/skills/<slug>/SKILL.md` does not exist.

| Skill | Trigger | Purpose |
|---|---|---|

## Context maps

Read a generated map through the reader, never the raw HTML: `bun run context:map <slug> [--section <id>]`.

| Map | Slug | Covers |
|---|---|---|
| Data model | `business-data-context` | Entities, flows, state machines, automatic processes and integrations of Bunkai TMS |
| User journeys | `business-e2e-context` | Personas, permission matrix, journeys, feature catalog with business rules, CRUD matrix and QA relevance |
| API | `business-api-context` | Auth tiers and token flow, critical API journeys, architecture and integrations behind the API |

## Test framework

- **Sign-in:** the tests use an email and password account. The API setup calls the sign-in endpoint in `config/variables.ts` and sends the personal access token it returns as Bearer; the UI setup saves the browser session. Both store their state in `.auth/`.
- **Tokens:** every sign-in creates a personal access token on the test account. The API setup asks for a short expiry (`config/tokenRequest.ts`); the screen cannot, so its tokens stay until someone revokes them.
- **API types:** `bun run api:sync` generates `api/openapi-types.ts` from the spec the staging app publishes. Components import `@schemas`, not `@openapi`.
- **Public reports:** this repository is public. CI records no trace, and the suite workflows skip the raw Playwright folders; only the scrubbed Allure results are uploaded.
- **Shared data:** staging uses the same Supabase project as production, so a test creates only data it can identify and clean up.

## Project Assessment (Phase 1)

Assessment Date: 2026-12-22

### Testing Maturity: 2/4
- Current state: Moderate
- Test files: 575 (`*.test.ts` / `*.test.tsx`, co-located with source across `app/`, `lib/`, `components/`, `cli/`, `scripts/`, `apps/bunkai-cli/`)
- Frameworks: `bun test` (unit, component and API-route tests); no E2E or integration framework configured in `package.json`
- Coverage: unknown (no coverage script or config in `package.json`)

### Documentation State: Partial
- README: yes, but `README.md` is upstream boilerplate rather than product documentation
- API docs: yes — `api/openapi.json`, `public/openapi.json`, `/api/openapi`, `/api/docs` (Scalar)
- Architecture: yes — `docs/architectures/`, `docs/setup/`, `.context/SRS/`, `.context/business/business-data-map.md`, `docs/presentations/`
- Setup guide: yes — `docs/setup/README.md` and `README.md`

### Code Quality
- [x] ESLint: configured (`eslint.config.js`, `lint:check` script)
- [x] Prettier: configured (`.prettierrc`, `format:check` script)
- [x] TypeScript: strict (`tsconfig.json` `strict: true`, `typecheck` script)
- [x] Pre-commit hooks: configured (`.husky/pre-commit`, `pre-push`, `commit-msg`, lint-staged + oxlint)

### CI/CD Maturity: None

### Identified Risks

| Risk | Severity | Evidence (path only) | Mitigation |
|------|----------|----------------------|------------|
| No CI workflow in target repository | MEDIUM | `vercel.json` | Confirm with owner where CI runs; add a workflow running `bun test`, `typecheck`, `lint:check` on pull requests |
| No E2E or integration automation suite | MEDIUM | `package.json` | Add E2E coverage for the critical flows (workspace onboarding, ATC authoring, run execution, bug filing, billing gates) once Phase 4 defines the flows |
| Outdated or vulnerable dependencies not audited | MEDIUM | `package.json` | Run `bun audit` and dependency review in a networked environment; track findings |
| Environment variable name drift between example and code | MEDIUM | `.env.example` | Reconcile `.env.example` with `lib/env.ts` and `middleware.ts`; confirm deployed names with owner (values stay in `.env` / Vercel settings) |
| Legacy product docs drift from shipped code | LOW | `.context/business/domain-glossary.md` | Use code and migrations as source of truth; refresh docs via `business-domain-context` refresh after approval |
| Hardcoded secrets in source | LOW | `app/design-tokens/page.tsx` | None found in discovery sweep; only design-token constants and placeholder examples matched |

### Phase Prioritization

- Phase 1: Extended, rich domain model (56 tables, 160 migrations) and extensive legacy docs that have drifted; glossary and data map need careful synthesis
- Phase 2: Normal, infrastructure is a single Next.js repository on Vercel + Supabase; CI and monitoring are absent and tracked as gaps
- Phase 3: Normal, API surface is large but documented by `api/openapi.json`; needs endpoint grouping
- Phase 4: Extended, many user journeys and roles across authoring, execution, bugs, billing, notifications and chat

### Blockers
- [ ] None blocking Phase 1 completion.
- [ ] Confirm production and QA URLs (`environments.production.*` and `environments.qa.*` are `null` in `.agents/project.yaml`).
- [ ] Confirm CI/CD location and visibility (no workflow files in the target repository).
