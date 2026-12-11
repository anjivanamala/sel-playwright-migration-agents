# Selenium to Playwright Copilot Agents

Focused GitHub Copilot custom agents for migrating Selenium + Java 21 + Cucumber frameworks toward Playwright Test + TypeScript + playwright-bdd. Agents discover the real build, runner, DI, application, data/auth, reporting, and CI rather than assuming one source layout.

## Agent workflow

1. framework-inventory maps the source framework and available baseline artifacts; it does not run the suite.
2. ci-reporting-port captures or normalizes source outcomes by scenario ID from existing reports, or requests authorization for a baseline run.
3. migration-coordinator plans bounded packets and requires baseline evidence for the pilot or records an approved exception.
4. dead-code-cleanup proposes exact removals and waits for approval before deleting only approved items.
5. playwright-foundation establishes the target toolchain and local architecture checks; ci-reporting-port wires those checks into CI.
6. vault-wiring maps approved secret references across config, prod, and non-prod without handling values.
7. bdd-port, ui-object-port, fixtures-lifecycle-port, test-data-port, authentication-port, and ci-reporting-port implement their assigned concerns.
8. parity-reviewer compares source baseline and target evidence; failure-triage provides read-only diagnosis.

## Profile and skill structure

Every profile in .github/agents follows the repository's role template: Role, Goal, Scope, Tasks, Inputs, Outputs, Workflow, Skills, Constraints, Boundaries, Approvals, Decision Rules, Validation Criteria, and Handoff.

Each agent has one corresponding project skill at .github/skills/<agent-name>/SKILL.md. Profiles explicitly point to their skill; skills carry the detailed procedure.

## Design documents

- [Architecture and decision log](docs/DECISION_LOG.md)
- [Agent roster](docs/AGENT_ROSTER.md)
- [Migration workflow](docs/MIGRATION_WORKFLOW.md)
- [Agent orchestration diagram](docs/AGENT_ORCHESTRATION.md)

## Reusable SDET prompts

The prompts folder contains one copyable, scope-aware prompt for each custom agent. Start at [prompts/README.md](prompts/README.md).

## Migration principles

- Migrate incrementally by live module or feature slice; preserve scenario IDs, capture the Selenium baseline, and keep Selenium runnable through the agreed parity window.
- Keep Gherkin business-focused, steps thin, pages compositional, and fixture scopes explicit. Use the shared playwright-bdd createBdd(test) fixture style.
- Prefer approved API data setup and cleanup where available; keep UI for behavior under test.
- AI never changes a test verdict. AI-authored changes require human review.
- Cleanup and secret-manifest edits are approval-gated. Never publish secret values.
