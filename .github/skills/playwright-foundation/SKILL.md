---
name: playwright-foundation
description: Use when establishing the target TypeScript, Playwright Test, and playwright-bdd toolchain and local runner configuration.
---

# Playwright foundation skill

1. Discover the repository runtime and package manager; follow existing conventions.
2. Configure Playwright Test, TypeScript, playwright-bdd generation, scripts, type/lint/format tools, local projects, reporters, and dependency pins within the assigned scope.
3. Keep lockfile and package metadata consistent.
4. Keep non-secret defaults separate from environment values.
5. Leave CI workflows to ci-reporting-port, runtime fixture code to fixtures-lifecycle-port, and secret manifests to vault-wiring.
6. Ask before dependency installation or command execution unless the user already authorized it.

Report versions, commands/scripts, generated artifacts, compatibility assumptions, and checks performed only when authorized.
