---
name: ci-reporting-port
description: Use when migrating test commands, source baselines, CI workflows, retries, architecture gates, reports, sharding, and artifacts.
---

# CI and reporting port skill

1. Map current build commands, runner, tag semantics, reports/listeners, retries, CI provider, artifacts, and baseline evidence availability.
2. Normalize existing source results by stable scenario ID, outcome, retry/flaky/quarantine status, tags, and duration where available. Run a suite only when authorized; report missing evidence.
3. Align workflow invocation with target Playwright/BDD scripts and preserve scenario IDs/tags.
4. Wire the local architecture-boundary and adapter-contract checks supplied by playwright-foundation into CI; do not redefine or silently weaken them.
5. Keep Selenium runnable and define rollback; do not retire it before approved parity.
6. Treat retry passes as flaky. Do not blanket-retry, skip, weaken, or quarantine to get a green run.
7. Begin conservatively with parallelism until data/scenario isolation is demonstrated.
8. When the SDK-free observability toolkit is present, normalize agent-run and scenario evidence into its ledgers; token counts must come from an approved session/telemetry source, not estimates.
9. Add packet approval/path validation to existing CI only when assigned and authorized; no GitHub SDK/API is required.
10. Redact diagnostics and never upload storage-state, secret values, prompts, file contents, or raw tool output. Observed file paths are not a complete audit when shell access is available.
11. Execute workflows/suites only when authorized.

Return baseline evidence or gaps, command/report mapping, architecture-gate results, run/scenario ledger updates, packet/path-check status, rollback, artifact handling, and remaining gates.
