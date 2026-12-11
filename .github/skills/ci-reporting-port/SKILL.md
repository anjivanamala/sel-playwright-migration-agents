---
name: ci-reporting-port
description: Use when migrating test commands, CI workflows, retries, reports, sharding, and artifacts.
---

# CI and reporting port skill

1. Map current build commands, runner, tag semantics, reports/listeners, retries, CI provider, artifacts, and secrets.
2. Align workflow invocation with the target Playwright/BDD scripts; preserve scenario IDs and tags.
3. Keep Selenium runnable and define rollback; do not retire it before approved parity.
4. Treat retry passes as flaky. Do not blanket-retry, skip, weaken, or quarantine to get a green run.
5. Begin conservatively with parallelism until data/scenario isolation is demonstrated.
6. Redact diagnostics and never upload storage-state or secret files.
7. Execute workflows/suites only when authorized.

Return command/report mapping, rollback, artifact handling, and remaining gates.
