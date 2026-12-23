# ADR-0032 — Verify tenant isolation through the API as a second user, not through the QA database roles

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** QA lead / framework owner (accepted at the Phase 2 confirmation checkpoint; discovered by `project-discovery`, nobody decided in this session)
- **Tags:** isolation, multi-tenant, auth-in-tests, database, rls, qa-roles
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Bunkai TMS is multi-tenant: workspaces own projects, tests, runs and evidence, and row-level security (RLS) in PostgreSQL plus API-level principal checks enforce the boundary. The target repository ships two QA database-inspection roles, `qa_inspector_ro` and `qa_inspector_rw`, provisioned by `supabase/migrations/0085_qa_inspector_role_bootstrap_and_function_grants.sql` and `supabase/migrations/0086_qa_inspector_definer_grants.sql`.

Both roles carry `BYPASSRLS` (migration `0085`, lines 81 and 86; documented at lines 45 and 74 as intentional so QA can inspect rows across tenants), and `qa_inspector_rw` holds `EXECUTE` on almost every `SECURITY DEFINER` RPC except five that read `auth.users` (migration `0086`, lines 64 and 87). The target repository's own QA config states the consequence explicitly (`app/qa/qa-config.ts`, lines 449 and 543–544): the inspector roles cannot prove tenant isolation, and `bunkai_sweep_abandoned_runs` is not workspace-scoped and aborts inactive runs across all tenants.

A test suite that checks isolation through the database connection would therefore see every row regardless of policy and pass on a broken product. A test suite that treats the `qa_inspector_rw` role as a safe read-only inspection tool could also mutate cross-tenant state through unscoped RPCs.

## Decision

We will verify tenant isolation through the product API, never through the QA database roles.

- **Invariant:** every isolation check authenticates as a second user (user B, member of another workspace or no workspace) and requests user A's workspace resource through the API; the response must be empty, `403` or `404`, and the database is read only afterward to confirm no mutation occurred.
- The `qa_inspector_ro` / `qa_inspector_rw` roles are used only to read or seed fixture data within a known workspace; they are never the oracle for access control.
- Tests never call `bunkai_sweep_abandoned_runs` or other cross-tenant RPCs unless the test owns the affected fixtures across all tenants.
- Seeded ADR: discovered in the target repository's code and migrations (`app/qa/qa-config.ts`, migrations `0085`/`0086`); accepted by the QA owner at the Phase 2 confirmation checkpoint on 2026-12-22.

## Consequences

- **Positive:** isolation tests exercise the real enforcement path (session/PAT auth, principal resolution, RLS policies, API guards) and catch regressions the database role would mask. The policy matches the product's real attack surface.
- **Negative / trade-offs:** isolation tests need a second test user and workspace, add API round trips, and cannot assert on arbitrary cross-tenant rows directly without a privileged role. Some setup and debugging is slower than a single SQL query.
- **Neutral / follow-ups:** the QA fixture layer needs a second-user account or a way to mint one per environment; credentials stay in `.env` by variable name. Cross-tenant sweep behavior (`bunkai_sweep_abandoned_runs`) must be tested in a dedicated fixture scope. The `qa_inspector_rw` role should be treated as data-prep only, not a general-purpose admin tool.

## Alternatives considered

- **Assert isolation with `qa_inspector_ro` queries** — rejected because the role has `BYPASSRLS`; it returns all tenants' rows and cannot distinguish working RLS from broken RLS.
- **Use `qa_inspector_rw` to attempt cross-tenant writes and expect failure** — rejected because the role has broad table grants and `EXECUTE` on nearly all `SECURITY DEFINER` RPCs, so failures would reflect role grants rather than product authorization.
- **Test only with the service-role key** — rejected because the service role bypasses RLS and does not represent any user path.

## References

- `.agents/skills/infra-context/references/infra-map.html` — `architecture` and `nfr-security` (NFR-SEC-013), `discovery-gaps`
- Target `app/qa/qa-config.ts` (lines 449, 523–524, 543–544)
- Target `supabase/migrations/0085_qa_inspector_role_bootstrap_and_function_grants.sql` and `0086_qa_inspector_definer_grants.sql`
- `.context/ADR/README.md` — ADR gates and lifecycle
