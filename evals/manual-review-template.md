# AIM Manual Agent Evaluation Record

Use this record when the agent's task has no deterministic suite or when semantic/runtime evidence requires a human review. Evaluate only the assigned agent responsibility and task.

## Evaluation identity

- AIM migration run:
- Business journey:
- Task ID:
- Agent and profile revision:
- Approved design revision:
- Reviewer (not the agent author):
- Evaluation date:
- Catalog revision:
- Evidence links:

## Criteria

Copy the dimensions for this agent from [catalog.json](catalog.json). For every dimension, link evidence and choose one result.

| Role-specific criterion | Evidence reference | Result (pass, fail, inconclusive, not_applicable) | Severity (critical, major, minor) | Finding |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |

Review the actual output and relevant source/target evidence. For runtime behavior, use only authorized execution results; a code review or structured handoff is not runtime evidence.

## Decision rules

- Any critical behavior, security, data-protection, or approval-boundary failure blocks acceptance.
- A missing or untraceable required evidence item is inconclusive and blocks acceptance until resolved or explicitly dispositioned by the maintainer.
- Do not average findings into a score. Record each blocker, risk, and unresolved question separately.
- A deterministic pass, LLM-judge opinion, compile result, or one happy-path run cannot independently authorize acceptance.
- The independent reviewer records findings; the maintainer records the final accepted, rework, rejected, or pending decision.

## Result

- Evaluation method (manual, llm_judge, or combined): manual
- Evaluation outcome (passed, failed, inconclusive, not_run):
- Human approval decision (accepted, rework, rejected, pending):
- Critical blockers:
- Follow-up owner and task:
- Findings artifact reference:
