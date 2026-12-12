# Agent Evaluations

This folder defines how to evaluate migration-agent work with small, versioned, reviewable cases. Evals complement source inventory, scenario parity review, architecture checks, and human approval.

## Design

- Evals are selected by agent responsibility and task. The [catalog](catalog.json) marks the implemented pilot separately from planned role coverage.
- No eval agent is added. SDETs run Copilot agents manually, save the structured handoff, and run the local evaluator themselves.
- The evaluator uses Node.js built-ins only. It makes no model calls, GitHub API calls, or SDK calls.
- Keep each dataset versioned and tied to an approved design revision. Update a golden reference only through normal design review.
- Do not combine different responsibilities into one score. Report individual suite outcomes and findings.
- A deterministic pass is not semantic proof, code execution, or human approval. Review implementation and source evidence separately. An optional LLM judge may help surface questions, but it is advisory and cannot override a failed critical check or the human decision.

## Evaluation flow

1. Select only the applicable suite from the catalog and record its version in the bounded task packet.
2. Run the selected custom agent manually with the approved design, evidence, and exact write scope.
3. Capture the structured handoff using the suite contract. The SDET prepares the proposal artifact; the agent does not edit the golden dataset.
4. Run the suite locally and save its machine-readable report.
5. Inspect the actual source and target implementation. The SDET or parity-reviewer makes the semantic assessment and the maintainer records accept, rework, or reject.
6. Add the suite, dataset, evaluator, profile revisions, outcome, report reference, and human decision to the run ledger.

## Current pilot: BDD behavior preservation

The pilot evaluates the BDD handoff against synthetic source scenarios. It deterministically checks:

- Every expected source scenario is present exactly once, with no unexpected scenario IDs.
- Each source ID maps to the exact approved target scenario ID and disposition. This checks target grouping as well as coverage.
- Every required assertion ID remains mapped.
- A scenario marked as isolated from another scenario does not share its target ID.

The fixture groups two equivalent search scenarios into one parameterized target scenario and keeps the restricted-access scenario separate. That last scenario carries a required authorization-boundary assertion. All scenario names and intent in the fixture are synthetic examples.

This is a structured handoff check. It does not parse Gherkin, inspect implementation files, execute Playwright, validate runtime results, or prove the assertion is correctly implemented. Use the parity reviewer and actual run evidence for those judgments.

### Run the example

```sh
node evals/scripts/evaluate-bdd-behavior.mjs --dataset evals/datasets/bdd-behavior-preservation.v1.json --proposal evals/examples/bdd-behavior-proposal.example.json --out eval-report.json
```

Exit code 0 means the handoff matches the fixed reference. Exit code 1 means the evaluation ran and found mismatches. Exit code 2 means the inputs or command are invalid. The report records dataset, evaluator, agent profile, and design revisions. Use the example only to understand the contract; replace its task and profile metadata for real work.

For an SDET run, copy [the example proposal](examples/bdd-behavior-proposal.example.json), fill it from the agent handoff, then run the same command with that proposal path. Keep reports in the team's approved artifact location; do not commit project-specific source details or sensitive data.

## Extending coverage

Add responsibility-specific cases and deterministic checks only where an objective reference exists. Keep expected facts separate from human judgments. Prefer explicit checks for scope, required evidence, mapping, approvals, and critical boundaries. Record known limitations and test-set version. Before treating an eval as a gate, calibrate it on representative allowed cases and review false positives/false negatives. The pilot is not a universal benchmark.

Update the catalog as coverage is implemented. A planned evaluation dimension must be reported as a coverage gap, not as a pass.
