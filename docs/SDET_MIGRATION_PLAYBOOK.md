# SDET Migration Playbook

Use this playbook to run AIM's migration agents on one business journey or related feature group at a time. It protects behavior, keeps ownership clear, and avoids repeating the same repository analysis in every prompt. The central toolkit is reusable; supply the consuming application's approved profile and target standards.

## Operating principles

- Treat the Selenium suite as evidence of required behavior. Design the Playwright/TypeScript architecture for the target agreement, coding standards, and SOLID principles; do not translate Java classes and methods one for one.
- Run each analysis once and keep its handoff as the shared source of truth. Later agents should reference the approved inventory, baseline, and target design instead of repeating those reports.
- Give each implementation packet one owner, one coherent slice, exact write paths, and measurable acceptance criteria. Avoid concurrent edits to the same files.
- Keep approval gates explicit. A broad migration request does not approve design, deletion, commands, live access, or secret-manifest changes. Record component dispositions as proposed decisions; only the exact approved DISCARD list authorizes cleanup.

## Recommended execution order

| Stage | Agent(s) | SDET action and completion evidence |
| --- | --- | --- |
| 1. Set the migration brief | SDET/maintainer | Record AIM run ID, business journey, consuming app profile, target agreement, exclusions, behavior priorities, coding standards, branch/workspace, approval owner, and authorized commands/environments. |
| 2. Inventory the source | framework-inventory | Run once over the agreed source scope. Keep the behavior map, scenario IDs, lifecycle/data/auth/CI facts, evidence locations, risks, and unknowns. The agent is read-only. |
| 3. Capture the baseline | ci-reporting-port | Reuse existing reports when possible. If a run is needed, authorize the exact command and environment first. Save outcomes by stable scenario ID, including retries and known gaps. |
| 4. Propose target design | target-design-analyst | Provide the brief, inventory, baseline or gaps, and architecture agreement. Review the behavior mapping, target boundaries/contracts, representative TypeScript, SOLID decisions, checks, assumptions, and risks. Approve the specific proposal or request revisions. Do not start implementation before approval. |
| 5. Plan bounded work | migration-coordinator | Give it the approved design and source evidence. Review packet ordering, dependencies, owners, paths, acceptance criteria, and verification permissions. Resolve overlaps before dispatch. |
| 6. Build shared foundations | playwright-foundation, then relevant specialists | Establish the approved toolchain, fixture/BDD contracts, and local architecture checks. Start feature work when its contracts are clear. Keep CI wiring with ci-reporting-port. |
| 7. Migrate behavior slices | bdd-port, ui-object-port, fixtures-lifecycle-port, test-data-port, authentication-port | Assign a coherent scenario family or component at a time. Parallel work only when contracts are settled and write paths do not overlap. Preserve scenario IDs and assertion intent. |
| 8. Evaluate | Independent reviewer, applicable agent eval, SDET | Use the deterministic suite when available; otherwise apply the role-specific manual rubric. Record findings and human decision separately. |
| 9. Review and close | parity-reviewer, failure-triage, SDET/maintainer | Compare source and target evidence over the agreed window. Use failure-triage for focused, redacted diagnostics. Retire Selenium only after parity and rollback criteria are met. |

Dead-code cleanup and vault wiring are separate tracks. The cleanup agent must present an exact deletion list and wait for approval. The vault-wiring agent can work with secret names and metadata only; approve exact manifest paths before edits. Never paste secret values, credentials, cookies, or storage-state contents into prompts.

## Prepare one reusable migration brief

Keep a short, maintained brief in an approved project document, issue, or migration workspace. Link to it from work packets instead of pasting it repeatedly. Include:

- Target architecture agreement and relevant coding standards for the specific consuming application.
- Migration scope, exclusions, priority scenarios, and stable scenario IDs.
- Branch/workspace and source/target locations the agents may inspect.
- Required behavior and acceptance criteria.
- Commands and checks the agents may run, if any; identify the environment and bounds.
- Whether live access is authorized, and which environment is in scope.
- Approval owner and status for design, cleanup, CI, and secret-manifest edits.
- Links to the latest inventory, baseline, approved target design, and coordinator plan.

Update only the sections affected by a decision. Mark the target design with a simple revision such as `TD-1`; packets should cite that revision so specialists do not rely on a superseded proposal.

## Use a bounded task packet

Copy the named prompt from [Reusable SDET Prompts](../prompts/README.md), then fill in only the fields that apply:

```text
Agent and task:
Scenario IDs or component:
Approved design revision and relevant contract:
Evidence to read (paths/sections, not a full source dump):
Allowed write paths:
Prerequisites and dependencies:
Acceptance criteria:
Explicit non-goals:
Commands/checks authorized:
Live environment access:
Handoff requested:
```

A useful packet answers one question: what specific behavior or boundary should this agent own? Organize migration packets by business journey or related feature group. Capture the target-design analyst's RETAIN/REFACTOR/REDESIGN/DISCARD proposal; DISCARD still requires the exact deletion approval. For example, assign one checkout scenario family and the exact feature/step/UI paths, then point to the approved page and fixture contracts. Do not ask the same agent to “migrate the framework” or ask several agents to own the same page, fixture, or configuration file.

## Keep context and token use focused

- Select the custom agent that owns the work. Use framework-inventory once for broad discovery, target-design-analyst once per design revision, and the coordinator once to plan the approved scope.
- Reference canonical artifacts and relevant sections. Do not paste the whole inventory, architecture agreement, source tree, or prior agent conversation into every task.
- Give implementation agents only the scenario IDs, source evidence, contracts, and paths needed for their slice. Ask them to search for relevant bindings and dependencies within that bounded scope.
- Ask for a concise handoff: changed paths, behavior preserved, evidence with source locations, validation actually performed, unresolved questions, and next owner. Avoid asking every agent to repeat the full architecture.
- For failures, send the scenario ID, exact command and outcome, a short redacted error excerpt, and relevant artifact path. Ask failure-triage for one smallest next check and the owning specialist. Do not resend full logs unless the excerpt is insufficient.
- Re-run analysis only when scope, source behavior, approved contracts, or evidence has materially changed. Feed the change back to the relevant analyst instead of restarting every agent.
- Break oversized work into coherent slices with stable boundaries. Smaller packets reduce repeated context and make review and rollback easier.

## Approval and safety checkpoints

Before dispatch, confirm the packet’s prerequisites and required approvals:

- **Target design:** explicit SDET/maintainer approval of the proposal before any code implementation.
- **Commands and tests:** authorize the specific command/check and environment; agents must not assume a general task request allows execution.
- **Live environments:** name the authorized environment and actions. Use the least privileged access needed.
- **Dead code:** approve the exact files/symbols and listed references before deletion.
- **Vault/secret manifests:** approve exact files and scope before edits. Share key names and reference metadata only, never secret values.
- **CI gates:** review changes that affect retries, required checks, artifacts, or rollback; do not weaken gates to make a migration pass.
- **Evaluation:** every accepted agent task needs a role-specific eval result and an independent human decision; critical behavior/security failures block acceptance.

Approval for one item does not authorize another. If an agent finds that the approved contract or scope is insufficient, stop that slice, record the gap, and route it for a design decision.

## Evaluate each bounded work slice

Every accepted agent task receives a role-specific evaluation. Use the [eval catalog](../evals/catalog.json): the BDD pilot is automated; for other roles, a reviewer applies the catalog dimensions using the [manual review template](../evals/manual-review-template.md) until deterministic suites are implemented. A planned automated suite is not a pass.

1. Keep the approved design and reference dataset version fixed for the task.
2. Run the Copilot agent manually with its bounded packet. No eval script invokes Copilot.
3. Save the structured agent handoff using the selected suite's contract. Keep source code and sensitive values out of the proposal artifact.
4. Run the deterministic evaluator locally and save its JSON report. The current BDD pilot checks source IDs, exact target grouping/disposition, and required assertion IDs. It does not execute or prove the Playwright implementation.
5. Have the SDET/parity-reviewer inspect source evidence, generated features/steps, and any semantic risks. A deterministic pass is evidence, not approval; record acceptance/rework/rejection separately.
6. Record the suite, dataset, evaluator, agent-profile revisions, result path, and human decision in the run ledger.

Do not average scores across agents or let an LLM judge override a failed critical check. A semantic judge, if introduced later, is advisory; human evidence review remains the acceptance decision. See the [Evals guide](../evals/README.md) for the runnable pilot and extension rules.

## Observability and governance tooling

The repository includes an optional [SDK-free toolkit](../observability/README.md) for AIM-run/journey correlation, agent tool-event metadata, supplied AI usage with explicit attribution, eval/run summaries, scenario outcomes, and task-packet validation. Copy it into the migration workspace and run it locally or from existing CI; it makes no GitHub API calls.

- Keep the hook JSONL log outside source control and store it only in an approved, access-controlled artifact location.
- Use native session or approved OpenTelemetry data for tokens; hooks do not provide token totals. Leave unavailable measurements blank.
- Record observed file paths as incomplete metadata. Shell reads may not be visible to hooks.
- Validate the packet against the changed-path list. Add the check to existing CI only when authorized; branch protection still requires repository settings access.
- Do not collect prompts, file contents, raw tool results, credentials, or model reasoning by default.

Use the report as evidence and trend data. Correlate AIM run, journey, task, and agent execution IDs. Label token/credit/cost evidence as exact, session-level, estimated, unattributed, or unavailable; do not double-count billing reconciliation. The script does not decide semantic parity, prove approval authenticity, or replace human review.

## Definition of an effective migration

A slice is ready for review when its owner reports the approved design revision, scenario IDs, changed paths, preserved behavior/assertion intent, validation that was authorized and actually run, and any gaps. The migration is ready to close only when the agreed scenario-level parity evidence, architecture checks, cleanup, and rollback/sunset criteria have been reviewed and approved by the maintainer.
