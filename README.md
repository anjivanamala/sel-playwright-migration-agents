# Selenium to Playwright Copilot Agents

A set of focused GitHub Copilot custom agents for migrating Selenium + Java 21 + Cucumber frameworks toward Playwright Test + TypeScript + playwright-bdd.

The agents are designed to work across source frameworks: they discover the real build tool, Cucumber runner, dependency injection, application, data/auth setup, reports, and CI instead of assuming a specific project layout or application vendor.

## Agent workflow

1. framework-inventory maps the source framework and marks items live, likely dead, or uncertain.
2. migration-coordinator converts that inventory into phased, bounded work packets and dispatches them. It does not edit code or run commands.
3. dead-code-cleanup proposes exact removals and waits for approval before deleting only the approved items.
4. playwright-foundation establishes target TypeScript, Playwright, and BDD toolchain configuration.
5. vault-wiring maps secret references across config, prod, and non-prod manifests. It never handles secret values and waits for approval before edits.
6. bdd-port, ui-object-port, fixtures-lifecycle-port, data-auth-port, and ci-reporting-port implement their assigned migration concerns.
7. parity-reviewer checks scenario-level equivalence and run evidence. failure-triage provides read-only, out-of-band diagnosis.

Keep the Selenium framework runnable while migrating in slices. Preserve scenario IDs and compare source/target outcomes through the agreed parity window.

## Architecture principles

- Gherkin expresses business behavior; step definitions stay thin.
- Pages compose focused components. Avoid deep inheritance and universal BasePage classes.
- Playwright fixtures own dependency injection and lifecycle, with worker and scenario scopes kept distinct.
- Use approved APIs for test data setup and cleanup when available; use the UI for the behavior under test.
- Prefer accessible, stable locators, auto-waiting, and web-first assertions.
- AI never changes a test verdict. AI-authored changes need human review.
- Production and secret-manifest changes require explicit approval of the exact scope.

## Install

These profiles are already in the repository at .github/agents/. Shared rules are in .github/copilot-instructions.md. The repository can be added to GitHub Copilot agent settings according to the supported product surface.

Each profile uses the same five-section body structure: Mission, Inputs, Workflow, Boundaries and approvals, and Handoff. Agent tools are limited by role.
