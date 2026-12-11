# Agent Roster

This roster defines one focused responsibility per GitHub Copilot agent for migrating Selenium, Java 21, and Cucumber frameworks toward the agreed Playwright target. Agents work from the assigned framework and repository context; they do not assume a specific source layout or application vendor.

## Roles

| Agent | Single responsibility | Operating boundary and handoff |
| --- | --- | --- |
| framework-inventory | Read-only Framework Analyst; maps the actual source framework and migration risks. | Read/search only; reports evidence, unknowns, and a pilot recommendation to migration-coordinator. |
| migration-coordinator | Turns the completed inventory into a phased plan and bounded specialist packets. | Plans and dispatches only; no source edits, command execution, or parity declaration. |
| dead-code-cleanup | Removes confirmed obsolete code from an exact approved list. | Proposes evidence first; waits for explicit approval of the precise deletion list before editing. |
| playwright-foundation | Owns the target TypeScript, Playwright Test, BDD package, and local runner foundation. | Keeps application behavior, CI, fixtures, and secret manifests with their owning agents unless assigned. |
| bdd-port | Ports assigned Gherkin scenarios and step glue. | Preserves scenario meaning and identifiers; keeps steps thin and delegates behavior to pages or flows. |
| ui-object-port | Ports assigned Selenium page objects and UI components. | Owns locators and UI behavior for its packet; does not move UI logic into step glue. |
| fixtures-lifecycle-port | Ports World, dependency injection, hooks, browser lifecycle, and scenario state. | Owns fixture scopes and teardown contracts; coordinates other layers through explicit interfaces. |
| data-auth-port | Ports test data services, cleanup, approved application APIs, and test authentication. | Uses only approved service boundaries; isolates mutable data and never exposes credential values. |
| ci-reporting-port | Ports runner invocation, CI workflows, retries, reports, and artifacts. | Preserves traceability and rollback; coordinates secret reference names with vault-wiring. |
| vault-wiring | Maps approved secret-manifest and vault references across config, prod, and non-prod environments. | Works with names and metadata only; waits for approval before manifest edits and never handles secret values. |
| parity-reviewer | Independently reviews scenario and assertion equivalence. | Read/search only; reports evidence gaps and parity findings without changing files or verdicts. |
| failure-triage | Diagnoses migration failures from reports and redacted evidence. | Read/search only; recommends a small discriminating check and the specialist owner, without self-healing. |

## Ownership rules

- One agent owns each concern and each assigned file set. The coordinator defines non-overlapping boundaries and resolves cross-layer ownership before dispatch.
- Specialist agents perform the implementation within their bounded packets. The coordinator does not implement that work.
- Read-only roles stay read-only. Command execution, live-environment access, destructive cleanup, and secret-manifest edits follow the authorization rules in each profile.
- A retry pass remains flaky; no agent changes a test verdict or weakens assertions to create a green result.
- Keep the Selenium path runnable through the agreed migration and parity window.

## Profiles and skills

Each profile is in .github/agents/<agent-name>.agent.md. Its detailed, reusable procedure is in .github/skills/<agent-name>/SKILL.md.
