# Playwright + TypeScript + BDD Framework: Architecture and Decision Log

*Senior AI SDET Architect design, 21 Nov 2026. Replaces the Selenium 4 / Java 21 / Cucumber-JVM Salesforce suite. Stack: Playwright Test, TypeScript, playwright-bdd (Gherkin), GitHub Actions, Microsoft Teams.*

“Top-rated” here means every choice follows what the Playwright team and community recommend (fixtures, user-facing locators, web-first assertions, API-first data, sharded CI), applied to Salesforce. It is not a ranking of products.

## 1. Chosen design pattern

**Component-based Page Object Model, wired through Playwright fixtures (dependency injection), inside a layered ports-and-adapters architecture. AI capabilities sit behind feature toggles (Strategy + Null Object).**

- Salesforce screens are built from repeated Lightning components (combobox, lookup, record form, toast, modal, list view). A component object is written once and reused on every page.
- Fixtures are the native Playwright dependency injection: lazy, scoped to worker or test, composable, with automatic teardown. They replace Cucumber World, PicoContainer and a BaseTest class.
- Layers keep change local: a Salesforce release touches components, a business change touches flows and steps, an AI provider swap touches one adapter.
- Rejected: Screenplay (extra ceremony, Gherkin already gives readability), deep BasePage inheritance, PageFactory/@FindBy (no equivalent, Locators are already lazy), keyword-driven frameworks.
- UI tests cover business journeys only. Validation rules, flows and triggers are asserted through the API; Apex tests stay in the Salesforce pipeline.

Layers, top to bottom (dependencies point downward only; steps never touch `page`):

```
1 Features (Gherkin)     business language and @tags
2 Steps                  thin glue: no logic, no locators
3 Flows (optional)       reusable multi-page tasks
4 Pages + Components     locators and UI behaviour
5 Salesforce services    API client, data builders, auth
6 Core                   fixtures, config, logging, reporters, matchers
7 AI layer               ports, adapters, capabilities (reached via the ai fixture or the MCP server)
```

## 2. Folder structure

```
sf-playwright/
├── AGENTS.md                  # agent rules (+ .github/copilot-instructions.md)
├── .mcp.json                  # MCP clients: playwright, sf-playwright, salesforce-dx (optional)
├── playwright.config.ts       # projects, reporters, trace on first retry
├── tsconfig.json              # strict, aliases @core @sf @ai @mcp
├── .dependency-cruiser.cjs    # enforces the layer rules (section 9)
├── config/
│   ├── env/                   # dev.json qa.json uat.json (no secrets)
│   ├── personas.ts            # persona -> user + storageState file
│   └── feature-flags.ts       # typed flags, precedence, guardrails
├── features/                  # Gherkin, one folder per Salesforce module
│   └── _drafts/               # AI-drafted features awaiting human review
├── src/
│   ├── steps/                 # thin step definitions per domain
│   ├── core/
│   │   ├── fixtures/          # composition root: test + createBdd, session, data, diagnostics
│   │   ├── reporting/         # summary-json reporter, Teams card builder
│   │   └── matchers/ utils/ logging/
│   ├── salesforce/
│   │   ├── ports/             # SalesforceGateway, RecordReader, RecordWriter, SoqlRunner
│   │   ├── api/               # SfRestGateway (adapter): REST, Composite, auth (JWT, frontdoor)
│   │   ├── components/        # Combobox, Lookup, RecordForm, Toast, Modal, Spinner, AppNavigation, ListView
│   │   ├── pages/             # AccountPage, OpportunityPage (composition, no deep inheritance)
│   │   ├── flows/             # CloseWonFlow, ...
│   │   └── data/              # DataFactory (builders), CleanupRegistry
│   ├── ai/
│   │   ├── ports/             # AiPort, Capability, registry
│   │   ├── adapters/          # anthropic, azure-openai, github-models, noop
│   │   ├── capabilities/      # triage, healing, generation, data-synth (each self-registers)
│   │   ├── prompts/           # versioned *.md templates
│   │   ├── redaction/         # masks PII, ids, tokens
│   │   └── context/           # steps-catalog.json, components-index.json (generated)
│   └── mcp/
│       ├── server.ts          # stdio (local) or Streamable HTTP (shared)
│       ├── tools/             # search_steps, run_tests, get_failure, propose_locator_fix, ...
│       ├── resources/         # steps catalog, run summaries, conventions, resolved flags
│       └── prompts/           # write-scenario, triage-failure, port-selenium-test
├── tests-tech/                # plain Playwright specs: API, locator contract, a11y, MCP smoke
├── scripts/                   # janitor, summarize, gen-steps-catalog
├── docs/adr/                  # architecture decision records
├── auth/                      # gitignored storageState files
└── .github/workflows/         # pr-smoke, nightly, release-preview, ai-triage, ai-heal-proposal
```

## 3. Key design elements

### 3.1 Fixtures as the DI container

Worker scope (shared per process): `cfg`, `flags`, `sfApi` (authenticated API client), `ns` (unique data namespace). Test scope (per scenario): `session`, `pages`, `data`, `ctx` (typed scenario state, replaces Cucumber World), `ai`, `diagnostics` (auto). `pages` binds page objects to the page of the active persona.

```ts
// src/core/fixtures/index.ts  (composition root: the only file that names concrete classes)
import { test as base, createBdd } from 'playwright-bdd';

export const test = base.extend<TestFx, WorkerFx>({
  cfg:   [async ({}, use) => use(loadConfig()), { scope: 'worker' }],
  flags: [async ({ cfg }, use) => use(resolveFlags(cfg)), { scope: 'worker' }],
  // steps see the SalesforceGateway interface, never the REST adapter
  sfApi: [async ({ cfg }, use) => use(await SfRestGateway.connect(cfg)), { scope: 'worker' }],
  ns:    [async ({}, use, w) => use(`AUTO_${runId()}_W${w.workerIndex}_`), { scope: 'worker' }],

  session: async ({ browser }, use) => {
    const opened: BrowserContext[] = [];
    await use({ as: async (persona) => { /* new context from storageState; push to opened */ } });
    await Promise.all(opened.map((c) => c.close()));
  },
  data: async ({ sfApi, ns }, use) => {
    const cleanup = new CleanupRegistry(sfApi);       // teardown only
    await use(new DataFactory(sfApi, ns, cleanup));   // builders only
    await cleanup.run();                              // reverse dependency order, through the API
  },
  // pages, ctx, ai, diagnostics follow the same pattern
});
export const { Given, When, Then } = createBdd(test);
```

### 3.2 Components, pages and steps

Pages receive their components through the constructor. There is no deep base class; section 9 explains why.

```ts
// src/salesforce/components/spinner.ts  (one job: wait for Lightning to settle)
export class Spinner {
  constructor(private page: Page) {}
  async waitReady() {
    await this.page.locator('lightning-spinner, .slds-spinner').first().waitFor({ state: 'hidden' });
  }
}

// src/salesforce/components/combobox.ts
export class Combobox {
  constructor(private page: Page, private label: string) {}
  async select(option: string) {
    await this.page.getByRole('combobox', { name: this.label }).click();
    await this.page.getByRole('option', { name: option }).click();
  }
}

// src/salesforce/pages/opportunity.page.ts  (composition: collaborators are injected)
export class OpportunityPage {
  constructor(
    private nav: AppNavigation,
    private form: RecordForm,
    private stage: Combobox,
    private toast: Toast,
    private spinner: Spinner,
  ) {}

  async create(o: OpportunityInput) {
    await this.nav.openTab('Opportunities');
    await this.nav.clickNew();
    await this.spinner.waitReady();
    await this.form.fill({ 'Opportunity Name': o.name, 'Close Date': o.closeDate });
    await this.stage.select(o.stage);
    await this.form.save();
    await expect(this.toast.success).toBeVisible();   // web-first, auto-waits
  }
}

// src/steps/opportunity.steps.ts (thin glue)
Given('I am logged in as {string}', async ({ session, ctx }, persona) => {
  ctx.page = await session.as(persona);
});
When('I create an opportunity named {string}', async ({ pages, data }, name) => {
  await pages.opportunity.create(data.opportunityInput({ name }));
});
```

### 3.3 AI switch layer

```ts
// config/feature-flags.ts
export type Mode = 'off' | 'assist' | 'auto';
export interface AiFlags {
  enabled: boolean;                                    // master kill switch
  provider: 'anthropic' | 'azure-openai' | 'github-models' | 'none';
  modes: Record<CapabilityName, Mode>;   // names come from the capability registry
  budget: { maxCalls: number; maxUsd: number; timeoutMs: number };
  redact: boolean;
}
// precedence, later wins: defaults < env file < env vars < CI input < scenario tag
export function resolveAi(...layers: Partial<AiFlags>[]): AiFlags {
  const f = merge(DEFAULTS_ALL_OFF, ...layers);
  if (!f.enabled) return allOff(f);
  if (process.env.GATING === 'true') capModes(f, 'assist');  // guardrail: no 'auto' in gating runs
  return f;
}

// src/ai/ports
export interface AiPort { complete<T>(req: { system: string; input: unknown; schema: ZodType<T> }): Promise<T> }
export interface Capability<I, O> { readonly name: string; run(input: I): Promise<O> }
```

- Null Object: when a mode is `off`, `ai.<capability>` is a no-op, so steps and tests never contain `if (aiEnabled)`.
- `off` does nothing; `assist` analyses and proposes (reports, patches, PRs); `auto` may apply changes and is allowed only locally or on dev branches.
- One hard rule: AI never changes a verdict. A failing test stays red.

## 4. How one scenario runs

1. `bddgen` turns `.feature` files into Playwright specs; `playwright test` runs them.
2. The worker loads config, resolves flags, connects `sfApi` and claims its data namespace.
3. `Given I am logged in as 'Sales Rep'` opens a context from the saved storageState of that persona, created once per run by the `auth.setup` project through API login, not the UI.
4. Data is created through the API with builders and registered for cleanup.
5. Steps call flows, pages and components; web-first assertions auto-wait.
6. Teardown attaches console and network errors, deletes created data and keeps the trace when the test is retried.
7. CI merges shard reports into HTML and JSON, builds the summary and Teams card, and optionally runs AI triage (non-gating).

## 5. Decision log: every question answered

Entries follow the order of the earlier checklist, then the TypeScript, BDD and AI-switch follow-ups.

### A. Strategy and scope

- **Problem and success metrics:** Remove flaky Lightning waits, cut maintenance, speed up feedback. Targets are in section 7.
- **Big-bang or side-by-side:** Side-by-side (strangler). Selenium keeps running until each module reaches parity; migrate smoke first, then module by module.
- **What is still alive:** Port only live features, step definitions and page objects. Finish the dead-code cleanup first so nothing obsolete is rewritten.
- **Owner, timeline, skills:** One framework owner plus a champion per module. Two to three weeks of TypeScript and Playwright ramp-up through a paired pilot. The roadmap in section 6 assumes about five months; adjust to team size.

### B. Language and runner

- **Java or TypeScript:** TypeScript with strict mode. It gives the full Playwright Test runner (fixtures, projects, sharding, trace tooling) and is where the Playwright AI tooling is native.
- **Keep Cucumber:** Yes, through playwright-bdd on the Playwright runner (not the cucumber-js runner), so fixtures, sharding and traces stay intact. Hybrid by design: Gherkin for business journeys, plain Playwright specs in `tests-tech/` for API, locator-contract and accessibility checks. If nobody outside QA reads the feature files, keep them for traceability and reuse but write them declaratively.
- **AI tooling support:** Native in TypeScript (MCP, test agents). Optional dev-time tools, never inside gating runs.
- **Build and dependencies:** npm with lockfile, exact-pinned Playwright, `.nvmrc` for the current Node LTS, browsers installed with `playwright install --with-deps` and cached in CI, Dependabot weekly. Playwright upgrades get their own PR (browsers and agent definitions change).

### C. Framework design

- **PageFactory and @FindBy replacement:** Locators as readonly properties in component and page classes. They are lazy and re-resolved on every action, so there is no factory, no init call and no stale element.
- **Lifecycle and shared state:** One BrowserContext per scenario, created by the `session` fixture. A typed `ctx` fixture carries scenario state (record ids) instead of Cucumber World. Hooks become fixtures (auto fixtures for cross-cutting work).
- **Thread safety:** Workers are separate processes, so tests share nothing by accident. Shared resources live only in worker-scoped fixtures (config, API client, namespace).
- **Config:** Typed and validated (zod). Layers: defaults, `config/env/<env>.json` (no secrets), env vars and secrets, CI inputs. Secrets only in GitHub Secrets or a gitignored `.env`.
- **UI only or UI plus API:** UI plus API. REST, Composite and SOQL for setup, verification and cleanup; UI only for the behaviour under test.

### D. Salesforce specifics

- **Locators and shadow DOM:** Priority: `getByRole`, `getByLabel`, `getByText`, then stable Salesforce attributes where present (for example data-target-selection-name on record fields) or data attributes you control, then scoped CSS. Playwright CSS and text locators pierce open shadow DOM; XPath does not, so convert XPath locators. Ban Aura-generated ids and positional selectors through a lint rule and review.
- **Login, MFA, SSO:** An `auth.setup` project logs in once per persona and saves storageState. Preferred path: OAuth token from a connected app (JWT bearer or client credentials), then the frontdoor URL, which starts a UI session without an MFA prompt. Fallback: UI login with an MFA-exempt integration user in sandboxes. A fixture re-authenticates on expiry. Confirm against your org session, IP and MFA policies.
- **Test data and org strategy:** API-first builders (Account, Contact, Opportunity). Every worker prefixes records `AUTO_<runId>_W<n>_`, teardown deletes in reverse dependency order, and a nightly janitor removes leftover `AUTO_*` records older than 24 hours. No shared seed data except immutable reference data. Use the Composite API to save API calls. Dedicated sandboxes for regression; scratch orgs only if the pipeline already owns SFDX.
- **Iframes, spinners, toasts, modals, uploads, console apps:** One component object each (`Toast`, `Modal`, `Spinner`, `FilePicker` using setInputFiles, `ConsoleTabs`). `frameLocator` for Visualforce and Classic. A single `waitReady()` in `Spinner` waits for the spinner to be hidden. No sleeps.
- **Seasonal releases:** Run smoke plus a regression subset weekly on the sandbox preview during the preview window. A small locator-contract suite in `tests-tech/` checks that every component locator still resolves, so SLDS changes show up in minutes, not after the full regression.

### E. Waiting and stability

- **Waits:** Delete WebDriverWait, Thread.sleep and fluent waits. Rely on auto-wait and web-first assertions. Keep exactly one custom wait: the Lightning spinner in `waitReady()`. `networkidle` is banned.
- **Assertions:** `expect(locator)` web-first, `expect.soft` for multi-field checks, custom matchers (`toHaveSuccessToast`, `toHaveFieldValue`). No manual boolean assertions.
- **Retry, quarantine, flaky rate:** One retry in CI, none locally, trace on first retry. A test that passes on retry is reported as flaky. `@quarantine` tests are excluded from gates but still run nightly, with a 5-working-day fix SLA. Flaky rate is tracked per scenario from the JSON report.

### F. Parallelism and execution

- **Workers, shards, org limits:** Everything is fully parallel and scenarios are independent. Start with 4 workers per shard and 4 shards nightly (1 to 2 shards for PR smoke), then tune using org API limits and record-lock errors as the signal. Data isolation per worker removes most collisions.
- **Where tests run:** Local for development, GitHub-hosted runners for CI. No cloud grid unless Safari or real-device coverage becomes a requirement.
- **Browsers:** Chromium gates everything. Nightly Firefox and WebKit smoke projects for compatibility. No mobile emulation unless responsive or mobile views are in scope.

### G. CI/CD, reporting, debugging

- **GitHub Actions:** Workflows: PR smoke (`@smoke`), nightly regression (sharded matrix), manual run (inputs: env, tags, shards, AI modes), release-preview. Cache npm and browsers. Each shard emits a blob report and a `report` job merges them.
- **Report formats and Teams:** Blob reports merge into HTML (humans) and JSON (machines). A summary script reads the JSON to build the regression summary dashboard and a Teams Workflows webhook Adaptive Card: pass rate, flaky count, top failures, run link. Optional Cucumber HTML for business readers.
- **Capture and retention:** Trace on first retry, screenshot on failure, video off (on for debug runs), console and failed-request attachments always. Keep artifacts 14 days; keep summary history in the dashboard store.
- **Quality gates and test management:** PR: 100% of `@smoke`. Nightly: pass rate at or above the agreed threshold (for example 95%) with quarantine excluded and no new flaky test. Traceability through `@JIRA-123` style tags and a reporter adapter for Xray or TestRail if you use them.

### H. Migration mechanics

- **Mapping rules:** WebElement → Locator; WebDriverWait → auto-wait and `expect`; Actions → `hover`, `dragTo`, `keyboard`; Select → `selectOption`; alerts → `page.on('dialog')`; windows → `context.waitForEvent('page')`; JavascriptExecutor → `evaluate`; frames → `frameLocator`; downloads and uploads → download event and `setInputFiles`; PageFactory → component and page classes; Cucumber World and DI → fixtures.
- **Utilities to port:** Data readers become builders, DB utilities become API and SOQL calls, listeners become fixtures or reporters, retry analyzers become Playwright retries. Drop whatever Playwright makes redundant.
- **Parity proof:** Each migrated scenario keeps its ID tag. Dual-run both suites for 2 to 3 cycles and compare pass or fail and assertion coverage per ID. Human review on every AI-assisted port.
- **Sunset and rollback:** Retire a module after 2 stable cycles at parity. Keep the Selenium job runnable (disabled workflow) until the last module moves; rollback means re-enabling it.

### I. TypeScript and BDD

- **Fixture graph:** See 3.1. Worker: `cfg`, `flags`, `sfApi`, `ns`. Test: `session`, `pages`, `data`, `ctx`, `ai`, `diagnostics`.
- **Tags to projects and grep:** `@smoke`, `@regression`, `@module-<name>`, `@quarantine`, `@ai-off`. CI selects with `--grep` and `--grep-invert`. Projects: `setup`, `chromium`, `firefox-smoke`, `webkit-smoke`.
- **Step style and reuse:** Declarative business wording, not clicks. One domain step calls one flow or page method. Search the steps catalog before adding a step. Scenario Outline for data variation. Roughly 7 steps or fewer per scenario.
- **Reporting:** Playwright blob, HTML and JSON as in G, plus an optional Cucumber report for BDD readers.
- **TypeScript standards:** `strict` and `noUncheckedIndexedAccess`, ESLint with typescript-eslint and eslint-plugin-playwright, Prettier, path aliases (`@core`, `@sf`, `@ai`), Husky pre-commit running lint, `tsc --noEmit` and `bddgen`.

### J. AI switches and the AI-assisted layer

- **Where AI helps most:** (1) failure triage, (2) Gherkin generation from stories reusing existing steps, (3) porting Java step definitions to TypeScript during migration, (4) healing proposals. Lowest value and highest risk: in-flight self-healing and AI assertions as gates.
- **Which capabilities get a switch:** Five: `triage`, `healing`, `generation`, `dataSynth`, `aiAssert`. Dev-time MCP and agents sit outside the runtime. Day one: triage. Next: generation, then healing proposals.
- **Precedence:** Defaults, env file, env vars, CI input, scenario tag. Later wins, but guardrails always win.
- **Output format:** AI writes Gherkin that reuses existing steps (from the generated steps catalog); a missing step is flagged for human implementation. Native agent output (plain specs) is allowed only in an `exploratory/` folder, never in the gating suite.
- **Healing policy:** Out-of-band only, never in-flight, so the failing test stays red. `assist` produces a patch or PR for human review. `auto` is allowed only locally or on dev branches.
- **Guardrails:** AI never changes a verdict. Any AI-authored test or patch needs human review. `GATING=true` caps every capability at `assist`. Redaction on, budgets enforced, every AI action logged to `ai-audit.jsonl` and shown in the report. `@ai-off` opts a scenario out.
- **Provider abstraction:** `AiPort` with adapters for Anthropic, Azure OpenAI, GitHub Models and a Noop adapter. Keys from secrets, per-run budgets (calls, USD, timeout). Noop keeps tests deterministic when AI is off or unavailable. Redaction masks Salesforce PII, record ids and credentials before anything leaves; only trimmed DOM, error text, step text and trace summaries are sent.
- **Repo instruction files:** `AGENTS.md` and `.github/copilot-instructions.md` define layers, naming, locator priority, steps-catalog-first, and forbidden patterns (raw locators in steps, sleeps, XPath).
- **Upkeep:** Pin Playwright and regenerate agent definitions in the same PR as each Playwright upgrade; the framework owner approves. Prompts are versioned files, changed only after running a golden set of past failures.

### K. Governance and non-functionals

- **Secrets:** GitHub Secrets (or a vault via OIDC). storageState files are gitignored, generated per run, excluded from artifact uploads and treated as credentials. Least-privilege test users; rotate connected-app keys.
- **Visual, accessibility, performance:** Lightly in scope. axe-core accessibility smoke on key pages (non-gating at first). Visual snapshots only for stable custom components, not whole Lightning pages. Page-load timings recorded as metrics, no gates yet.
- **Standards and onboarding:** `CONTRIBUTING.md` with a definition of done for a test, an ADR folder, a 30-minute quickstart, CODEOWNERS per module, and templates for a new component, page and step.

## 6. Migration roadmap (adjust to team size)

- **Phase 0 (weeks 1-2):** Dead-code cleanup, scenario inventory and priority tags, repo skeleton, CI, first ADRs.
- **Phase 1 (weeks 3-6):** Core, auth, data kit, ten Lightning components, three pilot scenarios, sharded CI with Teams summary, read-only MCP tools (steps, components, runs), AI triage in `assist` mode.
- **Phase 2 (weeks 7-10):** Migrate `@smoke`, dual-run against Selenium, AI-assisted porting with human review.
- **Phase 3 (weeks 11-22):** Regression module by module, release-preview job, Gherkin generation through the MCP draft tool.
- **Phase 4 (weeks 23+):** Healing proposals, Selenium sunset, shard tuning.

## 7. KPIs

Flaky rate under 2%; PR smoke under 10 minutes; nightly regression under 45 minutes (sharded); triage time per failure halved; steps-catalog reuse ratio; triage accuracy on the golden failure set; healing-proposal acceptance rate; AI cost per run within budget.

## 8. Main risks and mitigations

- **Salesforce release churn:** preview-sandbox runs and locator-contract tests.
- **Org limits and record locks under parallelism:** per-worker namespaces, Composite API, tuned workers.
- **MFA and session policies:** API token plus frontdoor, integration users, confirmed with the org admin.
- **Gherkin generation step and IDE friction:** `bddgen` in pre-commit and watch mode, Cucumber IDE plugin.
- **AI cost and data exposure:** Noop default, redaction, budgets, approved provider.
- **Skill ramp-up:** paired pilot and templates.

## 9. SOLID audit and fixes

Partly. The layering, fixtures and AI ports follow SOLID, but five spots did not, and SOLID had not been stated or checked. All five are fixed in sections 2, 3.1 and 3.2 and in the rules below.

- **S, Single Responsibility.** Followed: steps are glue only, each component wraps one widget, each AI capability does one job, reporters only report. Broken: the `LightningPage` base class mixed navigation, forms, toasts and spinner waits, and `DataKit` mixed builders, cleanup and API calls. Fix: small components (`AppNavigation`, `RecordForm`, `Toast`, `Spinner`) injected into pages; `DataKit` split into `DataFactory` (builders) and `CleanupRegistry` (teardown).
- **O, Open/Closed.** Followed: a new component, flow, AI adapter or capability is a new file. Risk: the closed list of capability names in `AiFlags` and a hand-maintained `pages` fixture would need edits to existing code for every addition. Fix: capabilities self-register with their own name and gating cap (code below), and each page module registers its own factory with the `pages` fixture.
- **L, Liskov Substitution.** Risk: deep page inheritance lets a subclass change base behaviour, for example a console-app page with no standard header. Fix: composition instead of inheritance. Wherever an interface exists, every implementation must pass the same contract test: `AiPort` (Anthropic, Azure OpenAI, GitHub Models and the Noop adapter all return typed results and never throw on a disabled call) and `SalesforceGateway` (the real adapter and an in-memory fake).
- **I, Interface Segregation.** Followed: `AiPort` and `Capability` each have one method. Broken: steps and builders saw the whole API client. Fix: narrow role interfaces `RecordReader`, `RecordWriter` and `SoqlRunner`; each step, builder or MCP tool depends only on the role it uses.
- **D, Dependency Inversion.** Followed: the AI layer depends on `AiPort`, never on a vendor SDK. Broken: fixtures instantiated the concrete API client. Fix: a `SalesforceGateway` port with an `SfRestGateway` adapter; `src/core/fixtures/index.ts` is the single composition root where concrete classes are named.

```ts
// src/salesforce/ports/gateway.ts
export interface RecordReader { get(object: string, id: string): Promise<Record<string, unknown>>; }
export interface SoqlRunner   { query<T>(soql: string): Promise<T[]>; }
export interface RecordWriter { create(object: string, data: object): Promise<string>; remove(object: string, id: string): Promise<void>; }
export interface SalesforceGateway extends RecordReader, SoqlRunner, RecordWriter {}

// src/ai/capabilities/triage/index.ts  (adding a capability edits no existing file)
registerCapability({
  name: 'triage',
  maxModeInGating: 'assist',   // each capability declares its own guardrail
  create: (ai, flags) => new TriageCapability(ai, flags),
});
```

Enforcement:

- `dependency-cruiser` rules in CI: steps may import fixtures, flows and pages; pages import components and ports; `core` imports neither `salesforce` nor `ai`; `ai` never imports pages or steps; `mcp` imports capabilities and services only.
- Contract tests run against every adapter and fake (above).
- Smell guards: ESLint `max-lines` and complexity limits, plus a PR checklist line: one reason to change per class.
- Do not over-abstract: add a port only where a second implementation or a test double exists. Page objects stay concrete classes.

## 10. MCP server layer

Yes, now included: two MCP servers side by side plus one optional. The Playwright MCP server gives agents eyes and hands on the live Lightning UI; our own `sf-playwright` server gives them the steps, rules and run history of the framework. MCP sits outside the test runtime: tests never call it.

### 10.1 The servers and who does what

- **`playwright` (`@playwright/mcp`).** Lets an agent drive a browser through accessibility snapshots, for exploration and locator discovery. Start it with `--isolated` and `--storage-state=auth/<persona>.json` so the agent begins logged in without credentials. It includes a tool that runs arbitrary code in the server process, so enable it only for trusted clients and never expose it on a network. Restrict the hosts it may reach to your sandbox (check `--help` for the current flags).
- **`sf-playwright` (ours, `src/mcp/`).** Exposes steps, components, features, runs and flags. Details in 10.2.
- **`salesforce-dx` (`@salesforce/mcp`, optional).** Org metadata and data access, for accurate field and picklist names. It supports org allowlisting and toolsets, so allow only the QA sandbox, enable `orgs`, `metadata` and `data`, and leave deploy tools off. Salesforce labels it beta in its repository, so confirm its status before depending on it.

### 10.2 The sf-playwright server

In the hexagonal design MCP is a driving adapter: it calls the same capabilities and services as CI, so no logic is duplicated.

Tools:

- `search_steps(query)`: read-only; finds existing steps so agents reuse them before writing new ones.
- `list_components()` and `describe_component(name)`: read-only; the public API of component and page objects.
- `list_features(tag?, module?)` and `read_feature(path)`: read-only.
- `describe_object(name)`: read-only field and picklist metadata through the gateway.
- `draft_feature(story)`: needs `generation` at `assist` or higher; writes only to `features/_drafts/` and validates that every step resolves by running `bddgen`.
- `run_tests({ grep, project, env })`: allowlisted environments only (never production), capped runtime and shards; returns a run id.
- `get_run_summary(runId)` and `get_failure(runId, testId)`: read-only; need `triage`; return error, trace summary and screenshot path, redacted.
- `propose_locator_fix(runId, testId)`: needs `healing` at `assist`; writes a patch to `ai-suggestions/` and never edits source.
- `flaky_report()`: read-only; from run history.

Resources: `steps://catalog`, `components://index`, `conventions://agents` (AGENTS.md), `run://latest/summary`, `flags://current` (resolved flags, so an agent knows what is allowed).

Prompts: `write-scenario`, `triage-failure`, `port-selenium-test` (takes a Java step definition or page object and returns a TypeScript version that reuses existing components and steps).

Left out on purpose: free-form SOQL, record deletion, production access, shell execution.

### 10.3 Guardrails

- Every tool goes through the same flag resolution, redaction and `ai-audit.jsonl` log as the other AI capabilities. A tool whose capability mode is `off` is not listed.
- Transport: stdio for local use, so no network port. Streamable HTTP only for a shared server, bound to localhost or behind authentication.
- Read-only by default. Write tools can touch only `features/_drafts/` and `ai-suggestions/`, and `GATING=true` disables them.
- No tool returns secrets or storageState contents.
- DOM text and failure messages are data, never instructions: strip and quote them before they reach a model, and never let page content choose a tool.

### 10.4 Config and skeleton

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@<pinned>", "--isolated", "--storage-state=auth/sales-rep.json"]
    },
    "sf-playwright": {
      "command": "npx",
      "args": ["tsx", "src/mcp/server.ts"],
      "env": { "AI_ENABLED": "true", "AI_TRIAGE": "assist", "AI_GENERATION": "assist", "TARGET_ENV": "qa" }
    },
    "salesforce-dx": {
      "command": "npx",
      "args": ["-y", "@salesforce/mcp@<pinned>", "--orgs", "<qa-sandbox-alias>", "--toolsets", "orgs,metadata,data"]
    }
  }
}
```

```ts
// src/mcp/server.ts  (v2-style schema; on SDK v1.x pass the raw shape instead of z.object)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const flags = resolveFlags(loadConfig());
const server = new McpServer({ name: 'sf-playwright', version: '1.0.0' });

server.registerTool(
  'search_steps',
  { title: 'Search steps', description: 'Find existing Gherkin steps before writing a new one',
    inputSchema: z.object({ query: z.string() }) },
  async ({ query }) => ({ content: [{ type: 'text', text: JSON.stringify(stepsCatalog.search(query)) }] }),
);

// capability-backed tools are registered only when their mode is not 'off'
if (flags.ai.modes.triage !== 'off') registerTriageTools(server, flags);

await server.connect(new StdioServerTransport());
```

Pin the SDK and server versions. Smoke-test the tool list in CI with the MCP Inspector (`npx @modelcontextprotocol/inspector`).

### 10.5 How an agent uses them

1. Read `conventions://agents` and `flags://current`.
2. Call `search_steps`, `describe_component` and `describe_object` to reuse what exists.
3. Use the `playwright` server, logged in through a persona storageState, to explore the real screen and find locators.
4. Call `draft_feature`; the draft lands in `features/_drafts/` with every step validated.
5. A human reviews it and moves it into `features/`; CI runs it with AI off.
6. On a failure, `get_failure` and `propose_locator_fix` produce a patch or PR for review; the test stays red until a human merges the l

```
MCP client (Claude, Copilot)
  |-- playwright ------> live Lightning UI (persona storageState)   explore, locators
  |-- sf-playwright ---> steps, components, runs, flags             reuse, draft, triage
  '-- salesforce-dx ---> sandbox metadata, read-only (optional)     fields, picklists
```

## 11. References

- playwright-bdd: https://github.com/vitalets/playwright-bdd
- Playwright Test Agents: https://playwright.dev/docs/test-agents

* Playwright MCP server: https://github.com/mcp/microsoft/playwright-mcp
* Salesforce DX MCP Server: https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-mcp.html
* MCP TypeScript SDK server guide: https://ts.sdk.modelcontextprotocol.io/server

