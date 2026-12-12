# Migration Workflow

AIM runs this workflow on a business journey or related feature group. The Java/Selenium suite is evidence of behavior and constraints; the target is designed for Playwright Test + TypeScript + playwright-bdd (Gherkin) and each consuming app's approved standards, not copied from Java class structure. See [AIM platform architecture](AIM_PLATFORM.md) for the platform model.

## 1. Establish scope

- Record the AIM migration run, business journey, consuming application profile, acceptance criteria, target agreement, exclusions, and maintainer decisions. Use a journey or related feature group as the migration unit.
- Treat attachments as architecture input; the user's current request controls scope and approvals.
- Record explicit authorization for commands, live environments, destructive cleanup, and secret-manifest edits.

## 2. Inventory source behavior

- framework-inventory maps the actual build/runner, versions, scenario IDs, DI/lifecycle, steps, Selenium UI behavior, data/auth/cleanup, reports, retries, parallelism, CI, and artifacts.
- It is read-only and marks facts, inference, confidence, and unknowns. Java classes and packages describe the source; they are not target design requirements.
- Locate supplied baseline reports and classify code/scenarios as live, likely dead, or uncertain with evidence. Inventory available data inputs such as spreadsheets only when present; never assume a source mechanism.

## 3. Capture the source baseline

- ci-reporting-port normalizes existing Selenium results by stable scenario ID, including outcome, retries/flaky/quarantine, tags, and duration when available.
- If a run is needed, request authorization first. Record unavailable measures as gaps; do not invent baseline values.
- Keep source behavior and results available for later parity review.
- The optional [observability toolkit](../observability/README.md) records agent tool metadata and summarizes a normalized scenario ledger without a GitHub SDK/API.

## 4. Propose the target design

- target-design-analyst receives the inventory, baseline/gaps, target agreement, coding standards, and requested scope.
- It proposes target responsibilities/layers, fixture and BDD contracts, data/auth boundaries, representative TypeScript, behavior-to-target mapping, SOLID decisions, acceptance/architecture checks, alternatives, assumptions, and risks. It recommends RETAIN, REFACTOR, REDESIGN, or DISCARD for each in-scope source component and identifies Gherkin consolidation only when behavior and assertions remain traceable.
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
- bdd-port implements approved Gherkin behavior using the agreed createBdd(test) fixture style and thin step glue. It may consolidate equivalent scenarios/steps only when the approved mapping preserves source IDs, assertions, tags, and negative behavior.
- Agents preserve behavior, IDs, and assertion intent, not one-to-one Java classes or methods.

## 8. Evaluate the bounded change

- Every accepted agent task requires an applicable role-specific evaluation. Select from the [eval catalog](../evals/catalog.json): use a deterministic suite where available, otherwise complete a human review against that agent's catalog dimensions. The BDD behavior-preservation suite is the first deterministic pilot; the other roles' automated suites are planned.
- Run the Copilot agent manually; the local evaluator does not invoke an agent, use a GitHub SDK/API, or make model calls.
- For the BDD pilot, the SDET supplies the structured handoff and the runner checks source-scenario coverage, exact approved target grouping/disposition, and required assertion IDs.
- Treat an automated pass as evidence for its declared checks only. It does not automatically prove semantic parity or approve code. Critical behavior/security failures block acceptance regardless of any average score. The SDET or independent reviewer inspects implementation and source evidence and records the human decision separately.
- Save the report and record suite/dataset/evaluator/profile revisions, outcome, findings reference, and approval decision in the run ledger. Do not invent token counts.

## 9. Review parity and quality evidence

- Compare per-scenario target outcomes with the Selenium baseline across the agreed dual-run window. Generate the local observability report from agent events, run ledger, and normalized scenario ledger when available.
- parity-reviewer checks behavior, meaningful assertions, data/setup, cleanup, tags, retries/flakiness, architecture checks, and evidence gaps.
- Compilation, one run, a happy path, or retry success alone does not prove parity.
- Keep Selenium runnable until approved parity and rollback criteria are met.

## 10. Triage and close

- failure-triage reads redacted evidence and recommends a small next check and owner; the owning specialist implements the authorized fix.
- Handoffs record AIM run and journey IDs, design version, component dispositions, behavior mapping, files changed, validation actually run, eval/parity evidence, risks, and unresolved decisions.
- Only maintainer-approved criteria authorize module sunset.
