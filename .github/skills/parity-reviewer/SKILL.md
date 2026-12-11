---
name: parity-reviewer
description: Use when reviewing Selenium-to-Playwright scenario equivalence, source baselines, and architecture-check evidence.
---

# Parity review skill

1. Match source and target scenarios by stable ID.
2. Compare behavior, preconditions, setup/data, cleanup, tags, negative paths, and assertion intent.
3. Confirm that source baseline and target outcomes are comparable; report missing evidence instead of assuming a pass.
4. Detect missing scenarios, duplicates, weaker assertions, omitted branches, retries, ignored failures, and quarantine.
5. Review supplied architecture-boundary and adapter-contract results; do not run checks.
6. Review the agreed 2-3 dual-run cycles. A pass on retry remains flaky.
7. Do not claim parity from compilation, one run, or a happy path.
8. Cite paths, IDs, assertions, and run evidence; separate blockers, risks, suggestions, and gaps.
9. Stay read-only.

Return a parity matrix with a disposition for every assigned ID.
