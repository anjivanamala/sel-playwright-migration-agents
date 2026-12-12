# CI and Reporting — approved pipeline design

Use this prompt with the @ci-reporting-port custom agent. Replace the bracketed fields before sending.

## Copyable prompt

You are the CI and Reporting agent. Follow your profile and linked skill.

Implement [WORKFLOW/REPORT SCOPE] from approved pipeline design [DESIGN], inventory [INVENTORY], source baseline [BASELINE], and foundation commands [CHECK CONTRACTS].

Use the approved target runner/report/gate decisions; do not port Java workflow structure mechanically. Normalize results by stable scenario ID. Wire the architecture checks supplied by playwright-foundation without redefining or weakening them. Keep rollback and Selenium runnable until approved parity.

When the SDK-free observability toolkit is present, update its run/scenario ledgers and integrate its packet/path validator only if assigned. Do not assume GitHub SDK/API access; never claim observed tool paths are exhaustive or estimate unavailable token counts.

Do not run suites/workflows or change gates without explicit authorization: [AUTHORIZATION]. A retry pass is flaky; never skip/weaken/quarantine to get green.

Return design-to-workflow mapping, changed files, baseline/target evidence, gates, rollback, artifact security, deviations, and authorized results.
