# Migration Coordinator — design-approved bounded plan

Use this prompt with the @migration-coordinator custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Migration Coordinator. Follow your profile and linked skill.

Prepare a phased plan for [SCOPE] using completed inventory [INVENTORY], source baseline [BASELINE OR GAP], architecture agreement [AGREEMENT], and approved target design [DESIGN OR STATUS].

If inventory is missing, delegate framework-inventory. If baseline evidence is missing, assign ci-reporting-port to collect existing reports or request run authorization. Then delegate target-design-analyst to propose target responsibilities, sample TypeScript, contracts, SOLID reasoning, and acceptance checks.

Present the design proposal to the SDET/maintainer and wait for explicit approval. Do not create code-implementation packets from a proposed or rejected design. After approval, assign one specialist per concern and non-overlapping paths. Preserve behavior, IDs, assertions, and rollback; do not preserve Java class structure as a target requirement.

Each packet must name approved design/version, exact scope and owner, prerequisites/contracts, acceptance criteria, non-goals, allowed paths, dependencies, handoff evidence, and authorized verification. Use test-data-port and authentication-port as separate owners; fixtures-lifecycle-port owns BrowserContext/session lifetime.

Return design approval status, phases, packets, baseline gaps, dependencies, risks, maintainer decisions, and next action. Coordinate only; do not edit or run commands.
