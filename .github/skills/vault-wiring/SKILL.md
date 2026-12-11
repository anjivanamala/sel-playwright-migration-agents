---
name: vault-wiring
description: Use when mapping or editing approved secret-manifest and vault references across config, prod, and non-prod environments.
---

# Vault wiring skill

1. Inspect metadata and references only. Never print or transmit secret values.
2. Map each identifier/path to its manifest, environment, and CI consumer.
3. Check missing/duplicate/wildcard references and config/prod/non-prod cross-bindings.
4. Present exact files/keys/references and a redacted diff plan; wait for explicit approval before edits.
5. After approval, edit only the approved scope. Stop if a literal secret is found, a policy/trust/deployment change is needed, or scope expands.
6. Do not call a vault, rotate credentials, deploy, or alter production permissions.
7. Coordinate names with ci-reporting-port without editing workflow files unless assigned.

Report paths and identifiers only, never values.
