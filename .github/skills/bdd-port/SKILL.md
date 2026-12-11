---
name: bdd-port
description: Use when porting assigned Cucumber Gherkin scenarios and step definitions to playwright-bdd.
---

# BDD port skill

1. Preserve source scenario IDs, tags, intent, examples, preconditions, negative cases, and meaningful assertions.
2. Search the target step catalog before adding a binding.
3. Keep Gherkin business-focused and declarative.
4. Keep each step glue-only: bind arguments/fixtures and call one flow/page method.
5. Put no browser locators, UI actions, waits, data setup, or business branching in step code.
6. Report unresolved behavior instead of inventing implementation.
7. Keep implicit World state as a typed fixture contract for fixtures-lifecycle-port.
8. Run generation/type/focused checks only when authorized.

Return source-to-target IDs and reused/new/missing step mapping.
