# Migration Coordinator — bounded plan

Use this prompt with the @migration-coordinator custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the Migration Coordinator. Follow your profile and linked skill.

Prepare a phased plan for [MIGRATION SCOPE] using [ARCHITECTURE AGREEMENT], the completed inventory [INVENTORY], and source baseline [BASELINE OR GAP].

Coordinate only. Do not edit files, run commands, repeat inventory, or declare parity. If inventory is missing, delegate framework-inventory and wait. If source baseline is missing, assign ci-reporting-port to collect existing reports or request authorization for a run; record any approved exception.

Order foundation/contracts before feature slices. Assign one owner per concern and non-overlapping paths. Include test-data-port and authentication-port as separate owners; fixtures-lifecycle-port owns browser/session lifetime. Keep Selenium runnable through parity/rollback.

For every packet state owner, exact paths/scenarios, prerequisites/contracts, acceptance criteria, non-goals, allowed edits, dependencies, handoff evidence, baseline requirement, and authorized verification. Include local architecture checks from playwright-foundation and CI integration by ci-reporting-port.

Return phases, packets, baseline gaps, dependency order, risks, maintainer decisions, and next action.
