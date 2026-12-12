---
name: test-data-port
description: Use when migrating test-data setup, builders, services, isolation, or cleanup.
---

# Test-data port skill

1. Discover actual source mechanisms: API, database, files, queues, seed data, or UI setup.
2. Do not assume an API exists; use only approved service boundaries.
3. Keep builders/readers separate from cleanup responsibilities.
4. Isolate mutable data by run/worker where supported and clean up in dependency-safe order.
5. Keep immutable reference data distinct from mutable scenario data.
6. If the inventory identifies Excel, map its fields and validation rules to an approved schema-backed target format and provider. Treat Excel as migration input, not runtime dependency unless the approved app design says otherwise.
7. Coordinate authentication needs with authentication-port; do not implement login or session lifecycle.
8. Protect credentials, cookies, storage state, IDs, and personal data; redact AI-bound logs.
9. Never add unapproved production DB access or run checks without authorization.

Return service boundaries, data isolation, cleanup, and open constraints.
