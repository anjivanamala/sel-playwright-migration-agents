---
name: fixtures-lifecycle-port
description: Use when mapping Cucumber World, DI, hooks, driver ownership, and BaseTest lifecycle into Playwright fixtures.
---

# Fixture and lifecycle port skill

1. Trace actual World/object factory, DI, hooks, runner, driver lifecycle, thread-local state, and teardown.
2. Define one composition root for concrete setup.
3. Separate worker-safe immutable/thread-safe resources from per-scenario context/session/mutable state.
4. Replace World with small typed scenario context; do not create global mutable state.
5. Make teardown automatic and deterministic without hiding the original failure.
6. Identify source ordering and shared-state dependencies; do not silently serialize scenarios.
7. Run fixture/type checks only when authorized.

Return lifecycle mapping, scopes, dependencies, and isolation risks.
