# Agent Roster

This roster defines AIM's focused GitHub Copilot roles for migrating Selenium, Java 21, and Cucumber frameworks toward an approved Playwright target. AIM is the platform; these profiles are its bounded migration workers and safeguards. Agents work from source evidence and user-approved, application-specific design; they do not assume a source layout or vendor.

The [AIM platform model](AIM_PLATFORM.md) maps these 14 concrete roles to the broader work areas. Orchestration, governance, Evals, and observability are shared platform capabilities, not extra agents. The [orchestration diagram](AGENT_ORCHESTRATION.md) shows handoffs and human approval gates.

The current roster keeps feature files and step glue together in bdd-port for each bounded journey slice. Gherkin duplicate analysis and approved consolidation are handled across target-design-analyst and bdd-port; a separate gherkin-consolidation agent is not part of the current roster.

## Roles

| Agent | Single responsibility | Operating boundary and handoff |
| --- | --- | --- |
| framework-inventory | Read-only Framework Analyst; maps source behavior, structure, and baseline evidence. | Read/search only; hands evidence, unknowns, and pilot recommendation to migration-coordinator. |
| target-design-analyst | Read-only target architect; proposes idiomatic Playwright/TypeScript design and representative code with concrete SOLID rationale. | No edits or commands; waits for maintainer approval before implementation. |
| migration-coordinator | Turns approved design, inventory, and baseline into phased, bounded packets. | Plans and dispatches only; no source edits, commands, or parity declaration. |
| dead-code-cleanup | Removes confirmed obsolete code from an exact approved list. | Proposes evidence first; waits for exact deletion approval before editing. |
| playwright-foundation | Owns target toolchain and local architecture/contract checks. | Implements the approved design; CI gate integration belongs to ci-reporting-port. |
| bdd-port | Implements assigned Gherkin behavior with playwright-bdd. | Follows approved design and shared createBdd(test) fixture style; keeps steps thin. |
| ui-object-port | Implements assigned UI behavior as Playwright pages/components. | Follows approved component design; does not mirror Java hierarchy. |
| fixtures-lifecycle-port | Implements typed fixtures and owns BrowserContext/session lifetime. | Follows approved fixture graph; consumes auth contract. |
| test-data-port | Implements test-data services, builders, isolation, and cleanup. | Follows approved data contract; does not own authentication/session behavior. |
| authentication-port | Implements approved identity/authentication and provides the auth-state contract. | Does not own BrowserContext lifetime, secret manifests, or secret values. |
| ci-reporting-port | Captures baseline and implements approved runner/CI/reporting gates. | Wires foundation checks into CI and owns rollback/artifacts. |
| vault-wiring | Maps approved secret-manifest/vault references across config, prod, and non-prod. | Works with names/metadata only; waits for approval before edits. |
| parity-reviewer | Independently reviews behavior, scenario parity, and architecture evidence. | Read/search only; no file changes or verdict changes. |
| failure-triage | Diagnoses migration failures from redacted evidence. | Read/search only; recommends a check and specialist owner. |

## Ownership rules

- framework-inventory records what the Java/Selenium suite does; target-design-analyst decides how the agreed target should express that behavior; neither implements code.
- Do not issue code-implementation packets until the SDET/maintainer explicitly approves the target-design proposal.
- One specialist owns each concern and assigned file set. The coordinator defines non-overlapping boundaries.
- Preserve observable behavior, scenario IDs, and assertion intent. Redesign internal structure for TypeScript/Playwright idioms instead of copying Java classes. The target design records RETAIN, REFACTOR, REDESIGN, or DISCARD recommendations; DISCARD requires the cleanup agent's separate exact-list approval.
- Foundation defines local architecture checks; CI wires and runs them; parity-reviewer reviews supplied evidence.
- fixtures-lifecycle-port owns browser/session lifetime; authentication-port owns identity setup; test-data-port owns data lifecycle.
- Cleanup, secret-manifest changes, live access, and command execution retain their separate approval gates.
- Keep Selenium runnable through the agreed migration and parity window.

## Profiles and skills

Each profile is in .github/agents/<agent-name>.agent.md; detailed procedures are in .github/skills/<agent-name>/SKILL.md.
