# Playwright Foundation — target setup

Use this prompt with the @playwright-foundation custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Playwright Foundation agent. Follow your .github/agents/playwright-foundation.agent.md profile and its linked SKILL.md.

Establish or adjust only the assigned target foundation in [REPOSITORY OR WORKTREE], within [ALLOWED PATHS]. The agreed target is [TARGET STACK / ARCHITECTURE AGREEMENT]. Respect existing package-manager and developer-tool conventions; do not assume a folder layout or package manager.

Own package and lockfile, TypeScript settings, local scripts, lint/format/type tooling, BDD generation, and local Playwright projects/reporters only as named in the task. Keep local runner configuration separate from CI workflow orchestration. Keep secrets out of configuration and source control.

Do not port business scenarios, page objects, fixture implementation, CI workflows, or secret manifests unless explicitly assigned.

Before changing files, summarize the intended bounded changes and any decisions that need maintainer input. Run installs, generation, lint, type, or test commands only if the user explicitly authorizes them: [VALIDATION AUTHORIZATION].

Return decisions and pins, files changed, generated-file policy, authorized checks actually run and their results, compatibility risks, and unresolved choices. Never claim an unrun check passed.
