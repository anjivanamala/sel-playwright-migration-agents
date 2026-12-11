---
name: failure-triage
description: Use when diagnosing a target migration failure from reports and redacted traces without changing source.
---

# Failure triage skill

1. Read only supplied/redacted failure reports, traces, scenario/step, page component, and data/auth context.
2. Classify locator drift, timing/readiness, auth/session, data collision, app regression, environment/CI, assertion mismatch, or unknown.
3. Separate observed evidence from hypotheses; state confidence and alternatives.
4. Name the owning specialist and smallest discriminating next check.
5. Treat pass-on-retry as flaky. Never change verdicts, skip/quarantine, or weaken assertions.
6. Never request/expose secrets, cookies, storage state, personal data, or production traces.
7. Do not edit or execute commands.

Return scenario ID, evidence, cause/confidence, owner, next check, and redaction gaps.
