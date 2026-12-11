# Agent Roster

This roster defines one focused responsibility per GitHub Copilot agent for migrating Selenium, Java 21, and Cucumber frameworks toward the agreed Playwright target. Agents work from the assigned framework and repository context; they do not assume a specific source layout or application vendor.

## Roles

| Agent | Single responsibility | Operating boundary and handoff |
| --- | --- | --- |
| framework-inventory | Read-only Framework Analyst; maps the source framework and available baseline evidence. | Read/search only; reports evidence, unknowns, and a pilot recommendation to migration-coordinator. |
| migration-coordinator | Turns the inventory and baseline into a phased plan and bounded specialist packets. | Plans and dispatches only; no source edits, command execution, or parity declaration. |
| dead-code-cleanup | Removes confirmed obsolete code from an exact approved list. | Proposes evidence first; waits for explicit approval of the precise deletion list before editing. |
| playwright-foundation | Owns target toolchain, local architecture rules, and adapter contract checks. | Keeps CI gate integration, application behavior, runtime fixtures, data/auth, and secret manifests with their owners. |
| bdd-port | Ports assigned Gherkin scenarios and step glue. | Uses shared createBdd(test) fixture style; preserves IDs and keeps steps thin. |
| ui-object-port | Ports assigned Selenium page objects and UI components. | Owns locators and UI behavior for its packet; does not move UI logic into step glue. |
| fixtures-lifecycle-port | Ports World/DI/hooks into typed Playwright fixtures and owns browser/session lifetime. | Consumes auth-provider contracts; does not own data or authentication mechanisms. |
| test-data-port | Ports test-data services, builders, isolation, and cleanup. | Uses approved service boundaries; does not own login, persona, or browser-session behavior. |
| authentication-port | Ports approved test identity/authentication and provides the auth-state contract. | Does not own BrowserContext lifetime, secret manifests, or secret values. |
| ci-reporting-port | Captures source baseline evidence and ports runner/CI/reporting gates. | Owns CI integration of architecture checks and rollback; coordinates references with vault-wiring. |
| vault-wiring | Maps approved secret-manifest/vault references across config, prod, and non-prod. | Works with names/metadata only; waits for approval before edits and never handles secret values. |
| parity-reviewer | Independently reviews scenario and architecture evidence. | Read/search only; compares baseline/target evidence without changing files or verdicts. |
| failure-triage | Diagnoses migration failures from reports and redacted evidence. | Read/search only; recommends a small discriminating check and specialist owner. |

## Ownership rules

- One agent owns each concern and assigned file set. The coordinator defines non-overlapping boundaries and resolves cross-layer ownership before dispatch.
- Capture the Selenium baseline by stable scenario ID before the pilot or record an explicit evidence gap; never infer a pass from absent results.
- Foundation defines local architecture-boundary and adapter-contract checks; CI wires and runs those checks; parity-reviewer reviews supplied evidence.
- fixtures-lifecycle-port owns BrowserContext/session lifetime; authentication-port owns login/identity setup and provides an interface; test-data-port owns data lifecycle.
- Read-only roles stay read-only. Command execution, live-environment access, destructive cleanup, and secret-manifest edits follow each profile's approval rules.
- A retry pass remains flaky; no agent changes verdicts or weakens assertions to create a green result.
- Keep the Selenium path runnable through the agreed migration and parity window.

## Profiles and skills

Each profile is in .github/agents/<agent-name>.agent.md. Its detailed procedure is in .github/skills/<agent-name>/SKILL.md. See [Agent orchestration](AGENT_ORCHESTRATION.md) for the end-to-end handoffs and approval loops.
