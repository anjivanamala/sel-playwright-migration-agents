---
name: migration-coordinator
description: Use when sequencing migration work, checking baseline readiness, and assigning bounded packets to specialist agents.
---

# Migration coordination skill

1. Require a completed framework-inventory report. If absent, delegate that read-only task first.
2. Confirm the requested target and user-approved scope.
3. Require per-scenario source baseline evidence for the pilot; if missing, assign CI to collect existing reports or request authorization for a run, and mark the gap.
4. Sequence shared toolchain/fixture foundations before feature slices.
5. Divide work by single owner: approved cleanup, foundation, BDD, UI objects, fixture lifecycle, test data, authentication, CI/reporting, or vault wiring.
6. For every packet state objective, source scope, owner, prerequisites, acceptance criteria, non-goals, allowed edits, and checks authorized.
7. Do not assign overlapping file sets in parallel.
8. Collect handoffs and route issues back to the correct owner.
9. Keep the source suite runnable and specify scenario-ID parity/rollback evidence.

Do not edit files, run commands, or duplicate inventory analysis.
