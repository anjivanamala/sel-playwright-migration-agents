---
name: parity-reviewer
description: Use when reviewing Selenium-to-Playwright scenario equivalence, source baselines, and architecture-check evidence.
---

# Parity review skill

1. Match source and target scenarios by stable ID.
2. Compare behavior, preconditions, setup/data, cleanup, tags, negative paths, and assertion intent.
3. Confirm that source baseline and target outcomes are comparable; report missing evidence instead of assuming a pass.
4. Detect missing scenarios, duplicates, weaker assertions, omitted branches, retries, ignored failures, and quarantine.
5. Review applicable eval reports and verify their suite, dataset, evaluator, profile, and design revisions. A deterministic pass does not prove semantic parity or constitute approval.
6. Review supplied architecture-boundary and adapter-contract results; do not run checks.
7. Review the agreed 2-3 dual-run cycles. A pass on retry remains flaky.
8. Do not claim parity from compilation, one run, a happy path, or an eval PASS alone.
9. Cite paths, IDs, assertions, eval revisions, and run evidence; separate blockers, risks, suggestions, and gaps.
10. Stay read-only.

Return a parity matrix with a disposition for every assigned ID.
