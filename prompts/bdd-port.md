# BDD Port — assigned scenarios and step glue

Use this prompt with the @bdd-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the BDD Port agent. Follow your .github/agents/bdd-port.agent.md profile and its linked SKILL.md.

Port only these assigned scenarios/features and step definitions: [FEATURE PATHS, SCENARIO IDS, OR MODULE]. Use the migration packet [PACKET PATH OR CONTENT], target step catalog [CATALOG], and page/flow/fixture contracts [CONTRACTS].

Preserve scenario meaning, stable IDs, tags, examples, negative paths, and meaningful assertion intent. Search for reusable target steps before adding bindings. Keep step glue declarative and thin: bind parameters/fixtures and call one page or flow operation.

Do not put locators, browser actions, waits, data setup, or business branching in step definitions. Do not edit pages/components, shared fixtures, data services, foundation, or CI unless the packet names them. Report a missing behavior or fixture contract to its owner instead of inventing it.

Run generation, type, or focused test checks only with explicit user authorization: [VALIDATION AUTHORIZATION].

Return source scenario IDs and target mapping, reused/new/missing steps, changed files, semantic risks, authorized checks and results, and unresolved contracts.
