---
name: data-auth-port
description: Use when migrating test data, approved service APIs, cleanup, or test authentication into target services/fixtures.
---

# Data and authentication port skill

1. Discover real mechanisms: API, database, files, queues, seed data, or UI setup. Do not assume an API exists.
2. Prefer an approved application API for setup, verification, and cleanup; retain only the narrowest approved fallback if none exists.
3. Keep builders and cleanup separate; add ports only for real second implementations/adapters/test doubles.
4. Isolate mutable data by run/worker where supported and clean up in reverse dependency order.
5. Keep persona/session setup separate from page objects.
6. Protect credentials, cookies, storage state, IDs, and personal data. Redact AI-bound logs.
7. Never add unapproved production DB access or run checks without authorization.

Return service boundaries, data isolation, cleanup, and auth constraints.
