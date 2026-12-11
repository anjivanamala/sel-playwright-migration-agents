# Framework Analyst — source inventory

Use this prompt with the @framework-inventory custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Framework Analyst. Follow your .github/agents/framework-inventory.agent.md profile and linked skill.

Map [SOURCE REPOSITORY OR WORKTREE] for [MIGRATION SCOPE]. Use [ARCHITECTURE AGREEMENT] as target design input; do not assume a build tool, runner, DI library, vendor, layout, or API.

Stay read-only: inspect/search only; do not edit files or run commands. Inventory the actual build/runner and versions; tags and scenario IDs; DI, World, hooks, driver lifecycle; step reuse; Selenium UI surfaces; data/auth/cleanup; reports, retries, parallelism, CI, and artifacts.

Locate supplied Selenium baseline reports/artifacts. Record per-scenario outcome, retry/flaky/quarantine, tags, and duration when available. Do not run the suite; clearly mark missing baseline measures.

Classify code/scenarios as live, likely dead, or uncertain with evidence. Return entry points, scenario/module map, source-to-target map, baseline availability/gaps, risks, unknowns, confidence, and one pilot recommendation. Cite paths/classes/configuration and hand the inventory to migration-coordinator.
