---
name: authentication-port
description: Use when migrating test login, identity providers, persona mapping, or authentication-state handling.
---

# Authentication port skill

1. Map existing login, token, SSO/MFA, persona, refresh, and storage-state flows before designing a target.
2. Use only approved identity providers, test accounts, environments, and authentication contracts.
3. Keep the authentication provider/persona contract separate from BrowserContext and per-scenario session lifecycle; coordinate that handoff with fixtures-lifecycle-port.
4. Keep vault manifest edits and secret values with vault-wiring; use reference names only.
5. Keep CI environment bindings with ci-reporting-port.
6. Treat storage state, cookies, tokens, credentials, and personal data as credentials: never expose, commit, or upload them.
7. Do not bypass SSO/MFA, production, or security policy; stop on ambiguity.
8. Run auth checks or access live environments only when authorized.

Return auth mapping, provider/persona contract, fixture handoff, security constraints, and unresolved environment assumptions.
