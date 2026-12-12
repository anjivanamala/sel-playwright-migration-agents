# Migration Workflow

This workflow treats the Java/Selenium suite as evidence of behavior and constraints. The target implementation is designed for Playwright/TypeScript and the approved project standards rather than copied from Java class structure.

## 1. Establish scope

- Record migration scope, user acceptance criteria, target agreement, exclusions, and maintainer decisions.
- Treat attachments as architecture input; the user's current request controls scope and approvals.
- Record explicit authorization for commands, live environments, destructive cleanup, and secret-manifest edits.

## 2. Inventory source behavior

- framework-inventory maps the actual build/runner, versions, scenario IDs, DI/lifecycle, steps, Selenium UI behavior, data/auth/cleanup, reports, retries, parallelism, CI, and artifacts.
- It is read-only and marks facts, inference, confidence, and unknowns. Java classes and packages describe the source; they are not target design requirements.
- Locate supplied baseline reports and classify code/scenarios as live, likely dead, or uncertain with evidence.

## 3. Capture the source baseline

- ci-reporting-port normalizes existing Selenium results by stable scenario ID, including outcome, retries/flaky/quarantine, tags, and duration when available.
- If a run is needed, request authorization first. Record unavailable measures as gaps; do not invent baseline values.
- Keep source behavior and results available for later parity review.
- The optional [observability toolkit](../observability/README.md) records agent tool metadata and summarizes a normalized scenario ledger without a GitHub SDK/API.

## 4. Propose the target design

- target-design-analyst receives the inventory, baseline/gaps, target agreement, coding standards, and requested scope.
- It proposes target responsibilities/layers, fixture and BDD contracts, data/auth boundaries, representative TypeScript, behavior-to-target mapping, SOLID decisions, acceptance/architecture checks, alternatives, assumptions, and risks.
- The analyst is read-only: no edits or commands. Its output is marked PROPOSED.
- The SDET/maintainer reviews and approves, rejects, or requests revisions. No code-implementation packets begin before explicit design approval.
- Design approval does not approve dead-code deletion, secret-manifest edits, live access, or command execution.

## 5. Plan bounded implementation

- migration-coordinator converts only the approved design, completed inventory, and baseline into phased packets.
- Each packet cites the approved design and names one owner, exact scope, contracts/prerequisites, acceptance criteria, non-goals, allowed paths, handoff evidence, and authorized verification. The optional task-packet validator checks approval references and changed paths.
- One agent owns each file set. Do not schedule overlapping edits concurrently.
- If implementation reveals a material behavior/design gap, stop that slice and return it to target-design-analyst and the maintainer.

## 6. Prepare foundation and separate approval-gated work

- playwright-foundation implements the approved toolchain and local architecture/adapter-contract checks.
- ci-reporting-port wires the provided check commands into CI without weakening them.
- dead-code-cleanup proposes exact deletions and edits only after explicit approval of the exact list.
- vault-wiring proposes a redacted reference plan and edits only after approval of the exact manifest scope; it handles names/metadata, never values.

## 7. Implement target behavior by responsibility

- fixtures-lifecycle-port implements the approved fixture graph and owns BrowserContext/session lifetime.
- test-data-port implements approved data services/builders/isolation/cleanup.
- authentication-port implements approved identity setup and provides auth state through a contract; it does not own browser-session lifetime or vault manifests.
- ui-object-port implements user-visible behavior as focused pages/components with Playwright-native locators and waits.
- bdd-port implements Gherkin behavior using the approved createBdd(test) fixture style and thin step glue.
- Agents preserve behavior, IDs, and assertion intent, not one-to-one Java classes or methods.

## 8. Evaluate the bounded change

- Select only the role-specific suite that applies from the [eval catalog](../evals/catalog.json). The catalog marks the BDD behavior-preservation suite as the first deterministic pilot and other agent coverage as planned.
- Run the Copilot agent manually; the local evaluator does not invoke an agent, use a GitHub SDK/API, or make model calls.
- For the BDD pilot, the SDET supplies the structured handoff and the runner checks source-scenario coverage, exact approved target grouping/disposition, and required assertion IDs.
- Treat a pass as a deterministic contract check only. It does not execute Playwright, prove semantic parity, or auto-approve code. The SDET/parity-reviewer inspects implementation and source evidence and records the human decision separately.
- Save the report and record suite/dataset/evaluator/profile revisions, outcome, findings reference, and approval decision in the run ledger. Do not invent token counts.

## 9. Review parity and quality evidence

- Compare per-scenario target outcomes with the Selenium baseline across the agreed dual-run window. Generate the local observability report from agent events, run ledger, and normalized scenario ledger when available.
- parity-reviewer checks behavior, meaningful assertions, data/setup, cleanup, tags, retries/flakiness, architecture checks, and evidence gaps.
- Compilation, one run, a happy path, or retry success alone does not prove parity.
- Keep Selenium runnable until approved parity and rollback criteria are met.

## 10. Triage and close

- failure-triage reads redacted evidence and recommends a small next check and owner; the owning specialist implements the authorized fix.
- Handoffs record design version, behavior mapping, files changed, validation actually run, parity evidence, risks, and unresolved decisions.
- Only maintainer-approved criteria authorize module sunset.
