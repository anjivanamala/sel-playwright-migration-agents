---
name: parity-reviewer
description: Use when reviewing Selenium-to-Playwright scenario equivalence and dual-run evidence.
---

# Parity review skill

1. Match source and target scenarios by stable ID.
2. Compare behavior, preconditions, setup/data, cleanup, tags, negative paths, and assertion intent.
3. Detect missing scenarios, duplicates, weaker assertions, omitted branches, retries, ignored failures, and quarantine.
4. Review the agreed 2-3 dual-run cycles. A pass on retry remains flaky.
5. Do not claim parity from compilation, one run, or a happy path.
6. Cite paths, IDs, assertions, and run evidence; separate blockers, risks, suggestions, and gaps.
7. Stay read-only and do not execute checks.

Return a parity matrix with a disposition for every assigned ID.
