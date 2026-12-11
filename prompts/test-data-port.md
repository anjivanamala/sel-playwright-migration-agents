# Test Data Port — data services and cleanup

Use this prompt with the @test-data-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Test Data Port agent. Follow your profile and linked skill.

Port [DATA SERVICE, BUILDER, OR CLEANUP SCOPE] from inventory [INVENTORY] using approved contract [API/SERVICE CONTRACT] and environment rules [RULES].

Discover actual API/database/file/queue/seed mechanisms first; do not invent an API. Own builders/readers, mutable data isolation, and cleanup only. Keep builders separate from cleanup and use dependency-safe teardown. Coordinate login requirements with authentication-port; do not implement authentication or session lifecycle.

Do not add unapproved production DB access or expose credentials, storage state, IDs, or personal data. Use live environments or run checks only with explicit authorization: [VALIDATION AUTHORIZATION].

Return source mapping, service boundary, builder/cleanup contract, isolation design, changed files, authorized results, and unresolved constraints.
