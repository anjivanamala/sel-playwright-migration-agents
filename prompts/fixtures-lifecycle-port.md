# Fixtures and Lifecycle Port — scenario runtime

Use this prompt with the @fixtures-lifecycle-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Fixtures and Lifecycle Port agent. Follow your .github/agents/fixtures-lifecycle-port.agent.md profile and its linked SKILL.md.

Map and port the assigned lifecycle scope: [WORLD, DI, HOOKS, BASE TEST, DRIVER OWNERSHIP, OR PATHS]. Use the framework inventory [INVENTORY] and target toolchain/contract [CONTRACTS].

Trace World/object factory, DI, hooks, runner, thread-local state, browser/driver ownership, setup, and teardown. Design the smallest fixture graph that matches worker and scenario lifetimes. Keep concrete construction in one composition root and replace implicit World state with small typed scenario state.

Do not assume Java ThreadLocal maps directly to Playwright workers. Avoid global mutable state and service-locator fixtures. Keep page behavior, Gherkin, data-service implementation, reporting, and CI with their owners unless assigned. Report shared-state and ordering dependencies instead of silently serializing scenarios.

Run fixture/type checks only with explicit user authorization: [VALIDATION AUTHORIZATION].

Return source lifecycle mapping, target fixture scopes/dependencies, changed files, isolation risks, authorized checks and results, and unresolved decisions.
