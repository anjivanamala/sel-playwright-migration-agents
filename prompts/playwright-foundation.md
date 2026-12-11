# Playwright Foundation — target setup from approved design

Use this prompt with the @playwright-foundation custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Playwright Foundation agent. Follow your profile and linked skill.

Implement the assigned target foundation in [WORKTREE] from approved design [DESIGN] and target agreement [AGREEMENT], within [ALLOWED PATHS]. If no design is approved, request the proposal/approval first.

Own package/lockfile, TypeScript, local scripts, lint/format/type tools, BDD generation, local runner config, and the local architecture-boundary/adapter-contract checks required by the design. Do not recreate Java project structure without a target-design reason.

Define local layer checks and adapter contracts as concrete commands. Give ci-reporting-port exact commands and expected results for CI wiring. Respect package conventions; do not edit CI workflows, application pages, runtime fixture implementation, or secret manifests unless assigned.

Run installs, generation, lint, type, or tests only if explicitly authorized: [VALIDATION AUTHORIZATION].

Return approved design decisions implemented, changes, local architecture checks, commands, risks, authorized results, and open choices.
