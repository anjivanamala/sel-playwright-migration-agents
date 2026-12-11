---
name: fixtures-lifecycle-port
description: Use when mapping Cucumber World, DI, hooks, driver ownership, browser lifecycle, and typed scenario state into Playwright fixtures.
---

# Fixture and lifecycle port skill

1. Trace actual World/object factory, DI, hooks, runner, driver lifecycle, thread-local state, and teardown.
2. Use the shared Playwright-style BDD test instance and typed scenario context; do not create a Cucumber worldFixture.
3. Define one composition root for concrete setup.
4. Separate worker-safe immutable/thread-safe resources from per-scenario context/session/mutable state.
5. Own BrowserContext and scenario session lifetimes; consume auth setup through the authentication-port contract.
6. Replace World with small typed scenario context; do not create global mutable state.
7. Make teardown automatic and deterministic without hiding the original failure.
8. Identify source ordering and shared-state dependencies; do not silently serialize scenarios.
9. Run fixture/type checks only when authorized.

Return lifecycle mapping, scopes, dependencies, and isolation risks.
