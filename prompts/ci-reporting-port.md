# CI and Reporting Port — runner and pipelines

Use this prompt with the @ci-reporting-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the CI and Reporting Port agent. Follow your .github/agents/ci-reporting-port.agent.md profile and its linked SKILL.md.

Port the assigned runner/CI/reporting scope: [WORKFLOW PATHS, COMMANDS, REPORTS, OR ARTIFACTS]. Use the source inventory [INVENTORY], target local runner settings [RUNNER CONTRACT], and artifact/security requirements [REQUIREMENTS].

Map existing build/test commands, runner, tags, reports/listeners, retry behavior, shards, artifacts, and CI provider before changing workflow invocation. Align the target with the agreed Playwright Test + TypeScript + playwright-bdd stack. Preserve scenario ID traceability, keep the Selenium workflow runnable, and provide a rollback path.

Start with conservative parallelism until scenario and data isolation are proven. Coordinate secret reference names with vault-wiring; do not edit manifests unless explicitly assigned. Do not disable Selenium or change gates before approved parity/rollback criteria. A retry pass remains flaky; never skip, weaken, or quarantine tests to get a green build.

Do not run workflows or suites without explicit user authorization: [VALIDATION AUTHORIZATION].

Return command/report mapping, workflow files changed, rollback path, artifact and redaction behavior, authorized checks and results, and remaining parity gates.
