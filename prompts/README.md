# Reusable SDET Prompts

These prompts are designed for the 13 focused GitHub Copilot agents in .github/agents. Select the named custom agent in Copilot Chat, fill in the bracketed fields, and include the relevant task packet and evidence.

## Before sending

- Replace each bracketed value with the current task scope. Remove fields that do not apply.
- Attach the architecture agreement, completed inventory, or coordinator packet when the prompt asks for it.
- State allowed paths and whether any checks, command execution, or live-environment access are authorized. If not stated, the agent must follow its profile's approval gate.
- Do not paste secret values, credentials, cookies, storage-state contents, or unredacted personal data into prompts.
- Treat the architecture agreement as target design input; it does not expand the user's requested scope or grant approvals by itself.

## Prompt catalog

| Agent | Reusable prompt |
| --- | --- |
| Framework Analyst — source inventory | [prompts/framework-inventory.md](framework-inventory.md) |
| Migration Coordinator — bounded plan | [prompts/migration-coordinator.md](migration-coordinator.md) |
| Dead Code Cleanup — approval-gated proposal | [prompts/dead-code-cleanup.md](dead-code-cleanup.md) |
| Playwright Foundation — target setup | [prompts/playwright-foundation.md](playwright-foundation.md) |
| BDD Port — assigned scenarios and step glue | [prompts/bdd-port.md](bdd-port.md) |
| UI Object Port — page objects and components | [prompts/ui-object-port.md](ui-object-port.md) |
| Fixtures and Lifecycle Port — scenario runtime | [prompts/fixtures-lifecycle-port.md](fixtures-lifecycle-port.md) |
| Test Data Port — data services and cleanup | [prompts/test-data-port.md](test-data-port.md) |
| Authentication Port — identity and login setup | [prompts/authentication-port.md](authentication-port.md) |
| CI and Reporting Port — baseline and pipelines | [prompts/ci-reporting-port.md](ci-reporting-port.md) |
| Vault Wiring — secret reference mapping | [prompts/vault-wiring.md](vault-wiring.md) |
| Parity Reviewer — scenario equivalence | [prompts/parity-reviewer.md](parity-reviewer.md) |
| Failure Triage — read-only diagnosis | [prompts/failure-triage.md](failure-triage.md) |

Every prompt directs the selected agent to follow its profile and matching skill. The profile and skill remain authoritative for tools, scope, and approval boundaries.
