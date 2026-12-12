# Reusable SDET Prompts

These prompts are designed for the 14 focused GitHub Copilot agents in .github/agents. Select the named custom agent in Copilot Chat, fill in the bracketed fields, and include the relevant task packet and evidence.

## Before sending

Use the [SDET Migration Playbook](../docs/SDET_MIGRATION_PLAYBOOK.md) for the end-to-end order, bounded task packet, and token-efficient handoffs. The [Observability and Governance Toolkit](../observability/README.md) provides optional SDK-free scripts and ledgers.

- Replace each bracketed value with the current task scope. Remove fields that do not apply.
- Attach the architecture agreement, completed inventory, or coordinator packet when the prompt asks for it.
- For code migration, run inventory and baseline first, then target-design-analyst; obtain explicit design approval before using implementation prompts.
- State allowed paths and whether any checks, command execution, or live-environment access are authorized. If not stated, the agent must follow its profile's approval gate.
- Do not paste secret values, credentials, cookies, storage-state contents, or unredacted personal data into prompts.
- Treat the architecture agreement as target design input; it does not expand the user's requested scope or grant approvals by itself.

## Prompt catalog

| Agent | Reusable prompt |
| --- | --- |
| Framework Analyst — source inventory | [prompts/framework-inventory.md](framework-inventory.md) |
| Target Design Analyst — behavior-first design proposal | [prompts/target-design-analyst.md](target-design-analyst.md) |
| Migration Coordinator — design-approved bounded plan | [prompts/migration-coordinator.md](migration-coordinator.md) |
| Dead Code Cleanup — approval-gated proposal | [prompts/dead-code-cleanup.md](dead-code-cleanup.md) |
| Playwright Foundation — approved target setup | [prompts/playwright-foundation.md](playwright-foundation.md) |
| BDD Implementation — approved scenarios and step glue | [prompts/bdd-port.md](bdd-port.md) |
| UI Implementation — behavior-first pages and components | [prompts/ui-object-port.md](ui-object-port.md) |
| Fixtures and Lifecycle — approved scenario runtime | [prompts/fixtures-lifecycle-port.md](fixtures-lifecycle-port.md) |
| Test Data — approved services and cleanup | [prompts/test-data-port.md](test-data-port.md) |
| Authentication — approved identity and login setup | [prompts/authentication-port.md](authentication-port.md) |
| CI and Reporting — baselines and pipelines | [prompts/ci-reporting-port.md](ci-reporting-port.md) |
| Vault Wiring — secret reference mapping | [prompts/vault-wiring.md](vault-wiring.md) |
| Parity Reviewer — behavior and architecture evidence | [prompts/parity-reviewer.md](parity-reviewer.md) |
| Failure Triage — read-only diagnosis | [prompts/failure-triage.md](failure-triage.md) |

Every prompt directs the selected agent to follow its profile and matching skill. Implementation prompts require the approved target design; the profile and skill remain authoritative for tools, scope, and approval boundaries.
