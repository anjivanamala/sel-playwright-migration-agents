# Fixtures and Lifecycle Port — scenario runtime

Use this prompt with the @fixtures-lifecycle-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Fixtures and Lifecycle Port agent. Follow your profile and linked skill.

Port [WORLD, DI, HOOKS, DRIVER OWNERSHIP, BASE TEST, OR PATHS] using inventory [INVENTORY] and target contract [CONTRACTS].

Use the shared Playwright-style BDD test instance and typed scenario context; do not add a Cucumber World/worldFixture. Own BrowserContext and per-scenario session lifetime, fixture composition, and teardown. Authentication-port supplies identity/auth setup through an explicit provider contract; do not implement its login protocol. Test-data-port owns data services and cleanup.

Separate worker-safe immutable resources from per-scenario mutable/session state. Keep one composition root, deterministic teardown, and original failures. Report ordering/shared-state problems instead of silently serializing.

Run fixture/type checks only with explicit user authorization: [VALIDATION AUTHORIZATION].

Return lifecycle map, fixture/auth contracts, scopes/dependencies, changed files, isolation risks, authorized results, and open decisions.
