# Framework Analyst — source inventory

Use this prompt with the @framework-inventory custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Framework Analyst. Follow your .github/agents/framework-inventory.agent.md profile and its linked SKILL.md.

Map the source automation framework in [SOURCE REPOSITORY OR WORKTREE] for this migration scope: [MODULES, FEATURES, OR TEST AREAS]. Treat [ARCHITECTURE AGREEMENT] as target design input. Do not assume a build tool, Cucumber runner, DI library, application vendor, folder structure, or API.

Stay read-only: search and inspect source only. Do not edit files, run commands, or create a migration plan.

Inventory the actual build and runner; Java and Cucumber versions; tags and scenario identifiers; DI, World, hooks, driver ownership, and teardown; step reuse; Selenium pages, locators, waits, and interactions; data, authentication, and cleanup; reports, retries, parallelism, CI, and artifacts.

Classify relevant code and scenarios as live, likely dead, or uncertain with evidence. A missing search hit alone is not proof of dead code. Mark unverified assumptions and unknown areas clearly.

Return: framework shape and entry points; scenario/module inventory; source-to-target layer map; reusable concepts; risks and unknowns; one evidence-backed pilot recommendation. Cite paths and class/config names, distinguish facts from inference, and state confidence. Hand the inventory to migration-coordinator.
