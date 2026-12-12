# AIM — Automation Intelligence & Modernisation Platform

AIM is a reusable, AI-powered agentic engineering platform for modernising legacy automation. This repository contains its focused GitHub Copilot agents and the first local governance, Evals, and observability tools. The initial migration mission is Selenium + Java 21 + Cucumber to Playwright Test + TypeScript + playwright-bdd (Gherkin), with app-specific standards supplied through approved profiles.

AIM redesigns from behavior and source evidence; it does not translate Java classes one to one. See the [AIM platform model](docs/AIM_PLATFORM.md) for the shared capabilities, role mapping, lifecycle, evidence policy, and implemented-versus-planned scope.

## Agent workflow

1. framework-inventory maps source behavior and available baseline artifacts.
2. ci-reporting-port captures/normalizes Selenium outcomes by scenario ID; baseline runs require authorization.
3. target-design-analyst proposes a Playwright/TypeScript design with representative code and SOLID rationale.
4. The SDET/maintainer approves the target design before code-implementation packets begin.
5. migration-coordinator turns the approved design into bounded, non-overlapping work packets.
6. dead-code-cleanup and vault-wiring follow their separate approval gates.
7. playwright-foundation, BDD/UI/fixture/data/auth specialists, and ci-reporting-port implement their assigned approved contracts.
8. parity-reviewer reviews behavior and architecture evidence; failure-triage routes read-only diagnostics.

## Profile and skill structure

Every profile in .github/agents follows the repository's role template: Role, Goal, Scope, Tasks, Inputs, Outputs, Workflow, Skills, Constraints, Boundaries, Approvals, Decision Rules, Validation Criteria, and Handoff.

Each agent has one corresponding project skill at .github/skills/<agent-name>/SKILL.md. Profiles explicitly point to their skill; skills carry the detailed procedure.

## SDET execution guide

- [SDET Migration Playbook](docs/SDET_MIGRATION_PLAYBOOK.md)

## Evaluations

- [Role-specific evaluation strategy, pilot suite, and local runner](evals/README.md)

## Observability and governance toolkit

- [SDK-free scripts, AIM run/journey correlation, event logging, attributed usage, ledgers, packet validation, and evaluation reporting](observability/README.md)

## Design documents

- [AIM platform architecture](docs/AIM_PLATFORM.md)
- [Architecture and decision log](docs/DECISION_LOG.md) (target agreement; app-specific examples)
- [Agent roster](docs/AGENT_ROSTER.md)
- [Migration workflow](docs/MIGRATION_WORKFLOW.md)
- [Agent orchestration diagram](docs/AGENT_ORCHESTRATION.md)

## Reusable SDET prompts

The prompts folder contains one copyable, scope-aware prompt for each custom agent. Start at [prompts/README.md](prompts/README.md).

## Migration principles

- Migrate a business journey or related feature group as a coherent unit. Classify each in-scope component as RETAIN, REFACTOR, REDESIGN, or DISCARD with evidence; design target-native TypeScript from behavior rather than copying Java class structure. Capture the Selenium baseline and keep the source runnable through the agreed parity window.
- Keep Gherkin business-focused, steps thin, pages compositional, and fixture scopes explicit. Use the shared playwright-bdd createBdd(test) fixture style.
- Prefer approved API data setup and cleanup where available; keep UI for behavior under test.
- AI never changes a test verdict. AI-authored changes require human review.
- Cleanup and secret-manifest edits are approval-gated. Never publish secret values.
