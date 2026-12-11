---
name: migration-coordinator
description: Use when sequencing migration work and assigning bounded implementation packets to specialist agents.
---

# Migration coordination skill

1. Require a completed framework-inventory report. If absent, delegate that read-only task first.
2. Confirm the requested target and user-approved scope.
3. Sequence shared toolchain/fixture foundations before feature slices.
4. Divide work by single owner: approved cleanup, foundation config, BDD, UI objects, fixture lifecycle, data/auth, CI/reporting, vault wiring.
5. For every packet state objective, source scope, owner, prerequisites, acceptance criteria, non-goals, allowed edits, and checks authorized.
6. Do not assign overlapping file sets in parallel.
7. Collect handoffs and route issues back to the correct owner.
8. Keep the source suite runnable and specify scenario-ID parity/rollback evidence.

Do not edit files, run commands, or duplicate inventory analysis.
