# BDD Implementation — approved behavior and step design

Use this prompt with the @bdd-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the BDD agent. Follow your profile and linked skill.

Implement only [FEATURES/SCENARIO IDS] under packet [PACKET], following approved target design [DESIGN], step catalog [CATALOG], page/flow contracts [CONTRACTS], and shared fixture contract.

Derive scenario behavior from Gherkin and source evidence; do not translate Java step classes/methods one-to-one. Use Playwright-style playwright-bdd with createBdd(test) over the shared typed fixture instance; do not reintroduce Cucumber World/worldFixture. Preserve scenario intent, IDs, tags, examples, negative paths, and assertion intent.

Keep steps declarative and thin. Put no locators, browser actions, waits, data setup, or business branching in step glue. If the approved design or target contracts do not cover behavior, report the design gap before editing other layers.

Run generation/type/focused checks only with explicit authorization: [VALIDATION AUTHORIZATION].

Return behavior mapping, reused/new/missing steps, changed files, design deviations, risks, authorized results, and unresolved contracts.
