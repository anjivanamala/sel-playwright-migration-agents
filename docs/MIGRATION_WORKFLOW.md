# Migration Workflow

This workflow coordinates a gradual migration from a Selenium, Java 21, and Cucumber framework to the project’s agreed target. It is designed for varied source layouts, build tools, DI libraries, applications, and CI providers.

## 1. Establish the task boundary

- Capture scope, target agreement, acceptance criteria, excluded modules, and maintainer decisions.
- Follow repository instructions and the user's current task. An attached agreement provides architecture input; it does not authorize unrelated changes.
- Record explicit authorization for commands, live environments, destructive cleanup, and secret-manifest changes.

## 2. Build the source inventory

- framework-inventory maps the actual build/runner, versions, tags and scenario IDs, DI/lifecycle, steps, Selenium UI surfaces, data/auth, cleanup, reports, retries, parallelism, CI, and artifacts.
- The analyst is read-only; cite paths/classes/configuration, separate facts from inference, and mark confidence/unknowns.
- Locate existing Selenium run artifacts and record whether per-scenario results, retry/flaky/quarantine status, tags, and durations are available. Do not run the source suite from the analyst role.
- Classify candidates live/likely dead/uncertain with evidence. Missing search hits alone do not prove code is dead.

## 3. Capture the source baseline

- ci-reporting-port normalizes existing Selenium reports by stable scenario ID, recording outcome, retry/flaky/quarantine status, tags, and duration when available.
- If existing artifacts are insufficient, request authorization before running the suite. Record unavailable measures as gaps; do not invent baseline values.
- The migration-coordinator requires baseline evidence for the pilot or records a maintainer-approved exception before parity claims.

## 4. Plan bounded work

- migration-coordinator converts the approved scope, inventory, and baseline into phases and specialist packets.
- Each packet names one owner, exact scope, prerequisites, contracts, acceptance criteria, non-goals, allowed paths, handoff evidence, and authorized verification.
- Sequence shared foundation and cross-layer contracts before dependent feature slices. Do not assign overlapping file edits concurrently.

## 5. Prepare foundation and quality gates

- playwright-foundation owns package/toolchain setup, local Playwright/BDD configuration, layer-boundary rules, and adapter/port contract checks required by the agreement.
- The agreed BDD contract is Playwright-style playwright-bdd: createBdd(test) uses the shared fixture test instance and typed scenario context; do not add a separate Cucumber World/worldFixture.
- ci-reporting-port wires foundation's architecture/contract check commands into CI without redefining or weakening them.
- dead-code-cleanup presents exact evidence-backed deletion candidates and edits only after explicit approval.
- vault-wiring presents exact redacted reference plans for approved config/prod/non-prod scope; it handles names and metadata, never values, and waits for approval before edits.

## 6. Port by responsibility

- fixtures-lifecycle-port owns DI/World/hook conversion, typed context, BrowserContext/session lifetime, and teardown. It consumes the authentication contract.
- test-data-port owns approved data-service boundaries, builders/readers, isolation, and cleanup.
- authentication-port owns approved login/identity/persona setup and provides auth state through a contract; it does not own BrowserContext lifetime or vault manifests.
- ui-object-port ports assigned Selenium page objects into focused pages/components with stable action-time locators and Playwright-native waiting.
- bdd-port ports assigned scenarios and thin step glue using createBdd(test), preserving IDs/tags/examples/assertion intent and reporting missing layer contracts.
- Dispatch tasks in dependency order; one specialist owns each bounded file set.

## 7. Integrate and prove parity

- Keep source scenario IDs traceable into the target suite and compare target outcomes with the captured source baseline.
- Run the agreed dual-run window; compare behavior, meaningful assertions, data/setup, cleanup, tags, negative paths, retries, and available duration data.
- parity-reviewer independently reports missing/duplicate/untraceable scenarios, weaker assertions, flaky status, architecture/contract evidence, blockers, and gaps.
- Compilation, a single run, a happy path, or a retry pass does not establish parity. A pass on retry remains flaky.
- Keep Selenium runnable until approved parity and rollback criteria are met; do not change gates or retire source jobs without approval.

## 8. Triage and close work

- failure-triage reads redacted evidence, separates facts from hypotheses, and recommends a small discriminating check and owner.
- The owning specialist implements authorized fixes; triage does not self-heal, edit tests, quarantine cases, weaken assertions, or change verdicts.
- Handoffs record mappings, changed files, validation actually authorized/performed, baseline and target evidence, risks, unresolved contracts, and remaining gates.
- The coordinator consolidates status. Only maintainer-approved parity and rollback criteria authorize module sunset.
