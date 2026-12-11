# Migration Workflow

This workflow coordinates a gradual migration from a Selenium, Java 21, and Cucumber framework to the target architecture agreed for the project. It is designed to work across different source layouts, build tools, dependency injection libraries, applications, and CI providers.

## 1. Establish the task boundary

- Capture the requested migration scope, target agreement, acceptance criteria, excluded modules, and any maintainer decisions.
- Follow repository instructions and the user-approved scope. Do not infer that an attached design document authorizes unrelated changes.
- Record which commands, live environments, destructive cleanup, or secret-manifest changes have explicit authorization.

## 2. Build the source inventory

- Assign framework-inventory to map the actual build and runner, Java/Cucumber versions, DI and lifecycle, features and step reuse, Selenium UI surfaces, data/auth, cleanup, reporting, CI, retries, and parallelism.
- The analyst is read-only and cites paths, class/config names, facts, inferences, confidence, and unknowns.
- Classify candidates as live, likely dead, or uncertain. A missing search result alone is not evidence that code is dead.
- Hand the inventory to migration-coordinator; do not begin overlapping implementation packets before the shared contracts and dependencies are clear.

## 3. Plan bounded work

- migration-coordinator converts the approved scope and inventory into phases and specialist packets.
- Each packet names one owner, exact source and target scope, prerequisites, acceptance criteria, non-goals, allowed file areas, handoffs, and authorized verification.
- Sequence shared foundation and cross-cutting contracts before dependent feature slices. Do not assign overlapping file edits concurrently.
- Keep implementation with the specialist that owns the layer; route cross-layer questions to the relevant owners.

## 4. Prepare the target foundation and gated changes

- playwright-foundation owns target package, TypeScript settings, Playwright Test and BDD generation, local scripts, and developer tooling.
- dead-code-cleanup first presents an exact evidence-backed removal list. It edits only after explicit user approval of that list.
- vault-wiring first presents an exact redacted reference plan for the approved config, prod, and non-prod scope. It handles names and metadata, never secret values, and waits for approval before edits.
- ci-reporting-port maps existing runner commands, tags, reports, retries, artifacts, and workflow behavior to the target while preserving a rollback path.

## 5. Port application behavior by concern

- fixtures-lifecycle-port maps World, DI, hooks, driver ownership, browser lifecycle, per-worker and per-scenario resources, and teardown into scoped fixtures and typed scenario state.
- data-auth-port maps approved test-data setup, service/API boundaries, cleanup, and test authentication. Mutable data is isolated where the existing system allows it.
- ui-object-port ports assigned Selenium page objects into focused pages and components with stable, action-time locators and Playwright-native waiting.
- bdd-port ports assigned scenarios and thin step glue, reuses existing target steps, preserves scenario identifiers/tags/examples/assertion intent, and reports missing page or fixture contracts to their owners.
- Dispatch these packets in dependency order with clear interface contracts. One specialist owns each bounded area.

## 6. Integrate and prove parity

- Keep source scenario IDs traceable into the target suite.
- Run the agreed dual-run window and compare per-scenario outcomes, meaningful assertion coverage, data/setup, cleanup, tags, and negative paths. The architecture agreement calls for two to three cycles where applicable.
- parity-reviewer independently records matching, missing, duplicate, or untraceable scenarios; weaker assertions; retry/flaky status; evidence gaps; and blockers.
- Compilation, a single run, or a happy path alone does not establish parity. A pass on retry remains flaky.
- Keep Selenium runnable until the agreed parity and rollback criteria are met. Do not retire jobs or change gates without the required approval.

## 7. Triage failures and close work

- failure-triage reads redacted reports/traces, separates evidence from hypotheses, names confidence and alternatives, and recommends the smallest next check and owning specialist.
- The owning specialist implements an authorized fix; triage does not self-heal, edit tests, quarantine cases, weaken assertions, or change verdicts.
- Each packet handoff records source-to-target mapping, files changed, validation actually authorized and performed, risks, unresolved contracts, and remaining parity evidence.
- The coordinator consolidates status and open decisions. Only the maintainer-approved parity and rollback criteria authorize a module sunset.
