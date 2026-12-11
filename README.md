# Selenium to Playwright Copilot Agents

Focused GitHub Copilot custom agents for migrating Selenium + Java 21 + Cucumber frameworks toward Playwright Test + TypeScript + playwright-bdd. Agents discover the real build, runner, DI, application, data/auth, reporting, and CI rather than assuming one source layout.

## Agent workflow

1. framework-inventory maps the source framework and marks items live, likely dead, or uncertain.
2. migration-coordinator turns the inventory into bounded work packets and dispatches them.
3. dead-code-cleanup proposes exact removals and waits for approval before deleting only approved items.
4. playwright-foundation establishes the target toolchain and local runner.
5. vault-wiring maps approved secret references across config, prod, and non-prod without handling values.
6. bdd-port, ui-object-port, fixtures-lifecycle-port, data-auth-port, and ci-reporting-port implement their assigned concerns.
7. parity-reviewer reviews scenario equivalence; failure-triage provides read-only diagnosis.

## Profile and skill structure

Every profile in .github/agents follows the repository's role template: Role, Goal, Scope, Tasks, Inputs, Outputs, Workflow, Skills, Constraints, Boundaries, Approvals, Decision Rules, Validation Criteria, and Handoff.

Each agent has one corresponding project skill at .github/skills/<agent-name>/SKILL.md. Profiles explicitly point to their skill; skills carry the detailed procedure.

## Design documents

- [Architecture and decision log](docs/DECISION_LOG.md)
- [Agent roster](docs/AGENT_ROSTER.md)
- [Migration workflow](docs/MIGRATION_WORKFLOW.md)

## Reusable SDET prompts

The prompts folder contains one copyable, scope-aware prompt for each custom agent. Start at [prompts/README.md](prompts/README.md).

## Migration principles

- Migrate incrementally by live module or feature slice; preserve scenario IDs and keep Selenium runnable through the agreed parity window.
- Keep Gherkin business-focused, steps thin, pages compositional, and fixture scopes explicit.
- Prefer approved API data setup and cleanup where available; keep UI for behavior under test.
- AI never changes a test verdict. AI-authored changes require human review.
- Cleanup and secret-manifest edits are approval-gated. Never publish secret values.
