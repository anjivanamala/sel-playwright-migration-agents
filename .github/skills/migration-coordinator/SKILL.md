---
name: migration-coordinator
description: Use when sequencing migration work, checking source baselines, obtaining target-design approval, and assigning bounded implementation packets.
---

# Migration coordination skill

1. Require a completed framework-inventory report. If absent, delegate that read-only task first.
2. Confirm the requested scope, target, repository standards, and available source-baseline evidence.
3. After inventory, delegate target-design-analyst to propose target responsibilities, contracts, representative TypeScript, SOLID rationale, and acceptance checks.
4. Present the proposal to the SDET/maintainer. Do not issue code-implementation packets until the proposal is explicitly approved.
5. If the design is rejected or materially changes, return it to target-design-analyst and request a fresh approval.
6. Sequence shared toolchain/fixture foundations before feature slices.
7. Divide work by single owner: approved cleanup, foundation, BDD, UI objects, fixture lifecycle, test data, authentication, CI/reporting, or vault wiring.
8. For every packet state the approved design contract, objective, scope, owner, prerequisites, acceptance criteria, non-goals, allowed edits, and authorized checks.
9. Do not assign overlapping file sets in parallel.
10. Collect handoffs and route implementation deviations back through design review.
11. Keep the source suite runnable and specify scenario-ID parity/rollback evidence.

Do not edit files, run commands, or approve the design.
