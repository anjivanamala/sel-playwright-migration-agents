---
name: target-design-analyst
description: Use after source inventory to propose target-native Playwright TypeScript architecture, sample code, and SOLID tradeoffs before implementation.
---

# Target design proposal skill

1. Require a completed source inventory and a clear migration scope.
2. Read the architecture agreement and coding standards as target constraints; do not assume every app-specific example applies to every source framework.
3. Identify observable scenario behavior, assertions, data/auth needs, and lifecycle contracts. Treat Java class and package layout as evidence, not a template.
4. Propose Playwright/TypeScript responsibilities and layer boundaries for the assigned scope.
5. Give representative code sketches and interface/fixture/step contracts that SDETs can review.
6. Explain SOLID choices concretely: why a unit has one responsibility, what variation is expected, which contracts need substitutability tests, how interfaces stay narrow, and where concrete adapters are composed.
7. Avoid premature abstractions, universal base classes, and a one-to-one class translation.
8. Map behavior and scenario IDs to target responsibilities and acceptance/architecture checks.
9. For each in-scope component, recommend RETAIN, REFACTOR, REDESIGN, or DISCARD with evidence. DISCARD remains proposed and is routed through the exact-list cleanup approval.
10. Identify duplicate Gherkin steps/scenarios only after comparing semantics, preconditions, negative paths, and assertion intent. Propose mappings that keep every source ID traceable; do not create a separate consolidation agent.
11. List assumptions, alternatives, risks, and questions separately from decisions.
12. Stay read/search only. Do not edit files or run commands.
13. Mark the proposal PROPOSED and wait for explicit maintainer approval before implementation begins.

Return the reviewed target design, examples, mapping, rationale, checks, and unresolved decisions.
