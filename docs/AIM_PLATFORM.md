# AIM — Automation Intelligence & Modernisation Platform

## Purpose

AIM is a reusable, AI-powered agentic engineering platform for modernising legacy test automation into maintainable, target-native automation. Its first mission is Selenium + Java 21 + Cucumber frameworks. It discovers each consuming framework and application through bounded inventory work, then proposes a modern design instead of translating Java classes and methods one to one.

The platform name used here is **AIM — Automation Intelligence & Modernisation Platform**. “AI-powered legacy automation modernisation” describes its mission; AIM is the product identity.

The current default target agreement is **Playwright Test + TypeScript + playwright-bdd (Gherkin)**. This keeps Gherkin on the Playwright runner. It does not mean migrating to the separate cucumber-js runner. The linked decision log includes Salesforce-specific examples; apply those app details only when the consuming application profile approves them. Each consuming application supplies its own standards and profile. AIM's central agent toolkit does not assume Salesforce, a particular data store, Sauce Labs, or a fixed repository layout.

## Engineering principles

- Migrate a business journey or related feature group as a coherent slice.
- Preserve business behavior, scenario traceability, negative cases, and meaningful assertion intent.
- Redesign weak source architecture for the target; do not preserve legacy class boundaries just to make a translation easy.
- Use shared analysis artifacts and explicit contracts so agents do not repeat broad discovery.
- Assign one owner to each concern and one bounded set of write paths.
- Require human review for AI-authored changes and human approval for consequential decisions.
- Treat the source code as evidence. Classify each in-scope component as **RETAIN**, **REFACTOR**, **REDESIGN**, or **DISCARD**, with evidence and a proposed rationale. DISCARD is a proposal until the exact deletion scope is approved.

## Logical work areas and current agent ownership

AIM separates its platform services from its migration agents. The 14 concrete Copilot roles are narrower than the broad work areas in the leadership model. The names below describe logical capabilities; the stable agent IDs remain in the roster and profile files.

| AIM work area | Current owner(s) | Boundary |
| --- | --- | --- |
| Framework discovery | framework-inventory | Read-only map of source structure, behavior, dependencies, data, lifecycle, and CI. |
| Gherkin analysis and consolidation | target-design-analyst proposes; bdd-port implements approved changes | Compare behavior and duplication, then consolidate only where approved mappings preserve each source ID and assertion intent. No separate gherkin-consolidation agent is needed for the current workflow. |
| Target architecture and standards | target-design-analyst; playwright-foundation | Analyst proposes the design; foundation implements approved shared toolchain and architecture contracts. |
| Feature modernization | bdd-port | Modernizes approved Gherkin behavior for a bounded journey. |
| Step-definition modernization | bdd-port | Keeps thin step glue with its feature slice to preserve a single scenario-family owner. |
| Page objects and UI components | ui-object-port | Implements focused Playwright pages/components from approved contracts. |
| Lifecycle and hooks | fixtures-lifecycle-port | Owns typed fixtures, scenario isolation, BrowserContext/session lifetime, and cleanup hooks. |
| Test data | test-data-port | Owns builders/readers, schema-backed data, isolation, and cleanup. If Excel is found, treat it as a migration source; target data should use the approved schema/provider rather than require Excel at runtime. |
| Authentication, configuration, and secrets | authentication-port; playwright-foundation; vault-wiring | Keep identity, general configuration, and secret-reference wiring as separate concerns. Vault work handles names/references only. |
| Execution infrastructure and reporting | ci-reporting-port | Owns authorized baseline capture, runner/CI wiring, results, retries, and artifacts; use a cloud grid such as Sauce Labs only when the app profile requires it. |
| Independent quality review | parity-reviewer | Read-only review of behavior, assertions, architecture evidence, and parity. |

Supporting roles cover coordination and safeguards: migration-coordinator plans and dispatches, dead-code-cleanup executes only an approved deletion list, and failure-triage provides read-only diagnostics. These roles support the logical work areas; they do not turn the shared platform capabilities into extra agents.

Feature and step files often change together for one journey, so bdd-port owns that bounded behavior slice. If a future migration demonstrates stable independent work and non-overlapping contracts, the roster can be revisited; the current design does not create agents just to mirror file types.

## Migration lifecycle

1. **Discover:** map the actual framework, application profile, source components, dependencies, scenarios, data, lifecycle, and available baseline evidence.
2. **Understand:** trace business journeys and assertions; identify duplication and component dispositions with evidence.
3. **Architect:** propose target-native layers, contracts, standards, reusable steps, data/auth boundaries, and representative TypeScript. Keep the result PROPOSED until approved.
4. **Plan:** turn the approved design into bounded, non-overlapping work packets.
5. **Modernize:** implement the approved journey across BDD, UI, fixtures, data, authentication, configuration, and CI responsibilities.
6. **Evaluate and validate:** run the applicable agent evaluation, authorized static/runtime checks, and source-to-target behavioral comparison.
7. **Review and accept:** resolve critical findings, record human acceptance, and sunset only the approved source module after parity and rollback criteria are met.

A DISCARD recommendation never removes code by itself. The dead-code-cleanup agent requires approval of the exact files/symbols and their listed references.

## Four shared platform capabilities

These capabilities are platform services, not new migration agents.

### Orchestration

Coordinates task dependencies, contracts, shared artifacts, ownership, retries, and migration state. The migration-coordinator handles planning and dispatch but cannot edit source files or run commands.

### Governance

Defines permissions, allowed paths, coding standards, privacy rules, repository controls, and approval gates. Deterministic checks and access controls enforce policy where available; agent instructions alone are not an enforcement mechanism.

### Evaluation

Provides versioned reference cases, role-specific manual rubrics, deterministic evaluators, runtime evidence, independent review, and human acceptance. Evaluation is required for every accepted agent task. Until a deterministic suite exists for a role, use the catalog's role-specific manual criteria and record the result; missing evidence is not a pass.

AIM must not use a composite average to hide a critical behavior or security failure. Critical failures block acceptance. A separately prompted LLM judge can provide a secondary semantic signal using the [judge prompt](../evals/prompts/semantic-judge.md), but it remains advisory and cannot overrule deterministic critical checks or human review.

### Observability

Connects migration runs, business journeys, tasks, agent executions, events, usage, decisions, and evidence. The current toolkit uses optional JSONL hooks and CSV ledgers, with fields for AIM run, business journey, task, and per-agent execution IDs plus supplied model/token/credit/cost evidence. It does not call GitHub APIs or require a GitHub SDK. Hook-observed paths are incomplete metadata, not a full access audit.

## Evaluation and evidence policy

Every agent has role-specific evaluation dimensions in the [catalog](../evals/catalog.json). For the current rollout:

- A manual review against the agent's catalog dimensions is required when no deterministic suite is available.
- The BDD behavior-preservation suite is the first deterministic pilot. It checks scenario IDs, exact target grouping/disposition, required assertion IDs, and restricted-access separation.
- That BDD evaluator checks a structured handoff; it does not parse or execute the target code.
- Authorized generation, type, architecture, Playwright, CI, and dual-run evidence remain separate checks.
- The evaluator report and the human acceptance decision are separate records. A passed evaluation never auto-approves a change.

## Observability and AI FinOps

Use the correlation hierarchy:

**AIM migration run → business journey → task → agent execution → events, usage, and evidence.**

Record usage only when a supported client or approved source exposes it. Identify its attribution level as one of:

1. Exact agent-execution attribution.
2. Session-level attribution.
3. Estimated time-window allocation.
4. Unattributed or unavailable.

Do not label estimates as exact per-agent cost. Treat billing data as reconciliation evidence, avoid double-counting it with runtime usage, and keep currency/model/source metadata beside any cost figure. Cost per accepted journey is meaningful only when its attribution and acceptance evidence are recorded.

Current reporting provides local run/journey/scenario summaries, hook metadata, available token data, supplied credits/cost with attribution, eval outcomes, and human decisions. File paths visible to hooks can be incomplete. SQLite indexing, executive dashboards, broader file-change classification, and OpenTelemetry-compatible export are future options, not current capabilities.

## Data and security

- Inventory actual data sources; do not assume Excel or an API is present.
- If Excel-based data is found, map it to a reviewed, schema-validated target dataset and provider. Excel is a migration input, not a target runtime dependency unless an approved app design explicitly requires it.
- Keep ordinary test data in approved restricted storage. Keep credentials and secret values in approved vault mechanisms; Vault is not bulk test-data storage.
- Do not place passwords, tokens, cookies, storage state, personal data, raw Vault responses, prompts, or source contents in telemetry or eval artifacts.
- Use application profiles for app-specific settings, CI, environments, and cloud execution; keep the reusable AIM agent toolkit generic.

## Leadership measures

AIM reports outcomes from complete migration units, not raw agent activity alone.

| Outcome | Measure |
| --- | --- |
| Modernization throughput | Accepted, validated business journeys per elapsed time and SDET effort. |
| Behavior preservation | Source scenarios with reviewed target outcomes and assertion intent, including negative and restricted-access cases. |
| Reliability | Target pass/fail, retries, flaky rate, and defect escape evidence; report source and target runs over the agreed window. |
| Maintainability | Architecture-check results, component dispositions, and reviewer findings by severity. |
| Reduced duplication | Approved redundant Gherkin steps/scenarios consolidated with all source IDs still traceable. |
| Governance | Applicable evaluation and human-approval coverage, critical failures, policy violations, and overdue decisions. |
| AI efficiency | Tokens, credits, or cost per accepted journey only when the measurement source and attribution tier are shown. |

Do not use an average evaluation score or agent completion count as a quality claim. Interpret throughput and AI efficiency alongside behavior coverage, critical findings, defect outcomes, and human effort. Billing reconciliation is a separate source and must not be added to runtime usage without a deduplication rule.

## Current implementation and next increments

**Implemented in this toolkit:** focused GitHub Copilot agent profiles/skills/prompts, a bounded migration workflow, approval-aware task validation, optional sanitized event hooks, run/scenario CSV ledgers, local reporting, and a deterministic BDD behavior-preservation pilot.

**Still to build or connect:** deterministic suites for the other agent roles, broader task/journey correlation in the rollout workspace, approved usage/cost sources, file create/modify/delete classification, authorized runtime/CI evaluation, dashboard or SQLite indexing, and any OpenTelemetry integration. The leadership proposal mentions six consuming application repositories; that is rollout planning context, not a hard-coded limit in agent behavior.

The initial platform should stay repository-friendly and avoid unnecessary services, SDKs, or subscriptions. Add infrastructure only when the operating scale or evidence requirements justify it.
