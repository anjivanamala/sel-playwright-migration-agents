---
name: bdd-port
description: Use when porting assigned Cucumber Gherkin scenarios and step definitions to playwright-bdd with the shared Playwright fixture style.
---

# BDD port skill

1. Use the agreed Playwright-style binding: create Given/When/Then with createBdd(test) from the shared fixture test instance.
2. Do not introduce a parallel Cucumber World or worldFixture; use the shared typed fixtures and scenario context.
3. Preserve source scenario IDs, tags, intent, examples, preconditions, negative cases, and meaningful assertions.
4. Search the target step catalog before adding a binding.
5. Keep Gherkin business-focused and declarative.
6. Keep each step glue-only: bind arguments/fixtures and call one flow/page method.
7. Put no browser locators, UI actions, waits, data setup, or business branching in step code.
8. Report unresolved behavior instead of inventing implementation.
9. Run generation/type/focused checks only when authorized.

When the packet names an eval suite, return its source-to-target IDs, target grouping/disposition, and preserved assertion IDs in the handoff. Do not edit the eval dataset or claim the evaluator passed; the SDET prepares the proposal and runs the local evaluator.

Return source-to-target IDs and reused/new/missing step mapping.
