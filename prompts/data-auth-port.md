# Data and Auth Port — test data and authentication

Use this prompt with the @data-auth-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Data and Auth Port agent. Follow your .github/agents/data-auth-port.agent.md profile and its linked SKILL.md.

Port only the assigned data, approved application-service, cleanup, or test-authentication scope: [SCOPE]. Source inventory: [INVENTORY]. Approved existing service/API details: [SERVICE CONTRACTS]. Environment rules: [ENVIRONMENT RULES].

Discover the actual mechanisms in use before designing a target. Do not assume an API exists or invent one. Prefer approved API builders for setup/verification/cleanup when available; separate builders from cleanup. Isolate mutable data by run/worker where supported and make cleanup deterministic. Keep persona/session setup separate from page objects.

Do not add unapproved production database access. Never request, print, commit, or upload credentials, cookies, storage-state contents, or personal data. Redact identifiers and personal data in AI-bound logs. Do not edit UI or BDD glue unless assigned.

Use live environments or run checks only with explicit user authorization: [ENVIRONMENT AND VALIDATION AUTHORIZATION].

Return source-to-target mapping, service boundaries, data isolation/cleanup, auth constraints, changed files, authorized checks and results, and unresolved security/environment assumptions.
