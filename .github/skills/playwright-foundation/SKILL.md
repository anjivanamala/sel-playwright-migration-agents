---
name: playwright-foundation
description: Use when establishing the target TypeScript, Playwright Test, playwright-bdd toolchain, local runner, and architecture checks.
---

# Playwright foundation skill

1. Discover the repository runtime and package manager; follow existing conventions.
2. Configure Playwright Test, TypeScript, playwright-bdd generation, scripts, type/lint/format tools, local projects, reporters, and dependency pins within the assigned scope.
3. Keep lockfile and package metadata consistent.
4. Translate agreed layer rules into a small local architecture check; add adapter/port contract tests only for real interfaces with multiple implementations or test doubles.
5. Publish the exact local check commands and expected outputs for ci-reporting-port to wire into CI.
6. Keep non-secret defaults separate from environment values.
7. Leave CI workflows to ci-reporting-port, runtime fixture code to fixtures-lifecycle-port, and secret manifests to vault-wiring.
8. Ask before dependency installation or command execution unless the user already authorized it.

Report versions, commands/scripts, architecture checks, generated artifacts, compatibility assumptions, and checks performed only when authorized.
