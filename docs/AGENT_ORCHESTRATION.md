# Agent Orchestration

This is the end-to-end operating flow for the migration agent team. Solid arrows show work or evidence handoffs. Dotted arrows show coordination or shared contracts. The coordinator plans and dispatches; it does not implement, run commands, or declare parity.

```mermaid
flowchart TD
    USER["SDET / maintainer<br/>sets scope, target agreement, acceptance criteria"]
    COORD["migration-coordinator<br/>plans and dispatches only"]
    INVQ{"Completed inventory available?"}
    ANALYST["framework-inventory<br/>read-only source map"]
    INVENTORY["Inventory handoff<br/>entry points, risks, live/dead/uncertain, baseline artifacts"]
    BASE["ci-reporting-port<br/>normalizes existing Selenium results by scenario ID"]
    BASEQ{"Usable source baseline available?"}
    BASEAUTH{"User authorizes a baseline run?"}
    BASERUN["CI/reporting collects Selenium outcomes<br/>only after authorization"]
    BASEGAP["Record baseline gap<br/>no parity claim until evidence or approved exception"]
    PACKETS["Bounded work packets<br/>one owner per concern; non-overlapping paths"]

    USER --> COORD --> INVQ
    INVQ -->|No| ANALYST --> INVENTORY --> COORD
    INVQ -->|Yes| BASE
    COORD --> BASE
    BASE --> BASEQ
    BASEQ -->|Yes| PACKETS
    BASEQ -->|No| BASEAUTH
    BASEAUTH -->|Yes| BASERUN --> PACKETS
    BASEAUTH -->|No| BASEGAP --> PACKETS

    subgraph GATED["Human approval gates"]
        CLEANPROPOSE["dead-code-cleanup<br/>proposes exact candidates and evidence"]
        CLEANAPPROVE{"Approve exact deletion list?"}
        CLEANEDIT["dead-code-cleanup<br/>removes only approved candidates"]
        CLEANHOLD["No approval<br/>leave candidates unchanged"]
        VAULTPLAN["vault-wiring<br/>redacted manifest/reference plan"]
        VAULTAPPROVE{"Approve exact manifest scope?"}
        VAULTEDIT["vault-wiring<br/>edits approved names/references only"]
        VAULTHOLD["No approval<br/>do not edit manifests"]
    end

    subgraph BUILD["Target foundation and bounded migration"]
        FOUNDATION["playwright-foundation<br/>toolchain + local layer/contract checks"]
        CONTRACTS["Shared target contracts<br/>createBdd(test), typed ctx, ports, check commands"]
        FIXTURES["fixtures-lifecycle-port<br/>owns BrowserContext/session lifecycle"]
        AUTH["authentication-port<br/>identity/auth provider contract"]
        DATA["test-data-port<br/>builders, isolation, cleanup"]
        UI["ui-object-port<br/>pages, components, locators"]
        BDD["bdd-port<br/>thin Gherkin step glue"]
        CI["ci-reporting-port<br/>CI gates, reports, artifacts, rollback"]
        REVIEW["Human change review<br/>inspect bounded agent diffs"]
    end

    PACKETS --> CLEANPROPOSE --> CLEANAPPROVE
    CLEANAPPROVE -->|Approve| CLEANEDIT --> REVIEW
    CLEANAPPROVE -->|Decline| CLEANHOLD

    PACKETS --> FOUNDATION --> CONTRACTS
    PACKETS --> VAULTPLAN --> VAULTAPPROVE
    VAULTAPPROVE -->|Approve| VAULTEDIT --> CI
    VAULTAPPROVE -->|Decline| VAULTHOLD

    CONTRACTS --> FIXTURES
    CONTRACTS --> AUTH
    CONTRACTS --> DATA
    CONTRACTS --> UI
    CONTRACTS --> CI
    AUTH -. auth provider/state contract .-> FIXTURES
    FIXTURES -. shared fixture and typed context .-> BDD
    DATA -. approved data contract .-> BDD
    UI -. page/flow contract .-> BDD

    FIXTURES --> REVIEW
    AUTH --> REVIEW
    DATA --> REVIEW
    UI --> REVIEW
    BDD --> REVIEW
    FOUNDATION --> REVIEW
    CI --> REVIEW

    REVIEW --> RUNAUTH{"User authorizes target and dual-run checks?"}
    RUNAUTH -->|No| WAIT["Hold execution<br/>report unverified checks and evidence gaps"]
    RUNAUTH -->|Yes| DUAL["CI runs target + Selenium suites<br/>for the agreed 2-3 cycles"]
    DUAL --> PARITY["parity-reviewer<br/>read-only scenario, assertion, and architecture review"]
    PARITY --> RESULT{"Review outcome?"}
    RESULT -->|Criteria met| SUNSET{"Maintainer approves module sunset?"}
    SUNSET -->|Yes| RETIRE["Retire only that approved module<br/>keep remaining Selenium path runnable"]
    SUNSET -->|No| KEEP["Keep both paths; retain rollback option"]
    RESULT -->|Runtime failure| TRIAGE["failure-triage<br/>read-only evidence and next-check advice"]
    TRIAGE --> ROUTE["migration-coordinator<br/>routes finding to owning specialist"]
    ROUTE --> FIX["Owning specialist makes bounded fix"]
    FIX --> REVIEW
    RESULT -->|Evidence or architecture gap| GAP["Report the exact gap<br/>CI gathers authorized evidence or foundation fixes rule"]
    GAP --> ROUTE

    classDef approval fill:#fff3cd,stroke:#a87900,color:#222;
    classDef readonly fill:#e8f1ff,stroke:#3267a8,color:#222;
    class CLEANAPPROVE,VAULTAPPROVE,BASEAUTH,RUNAUTH,SUNSET approval;
    class ANALYST,PARITY,TRIAGE readonly;
```

## How to read the flow

- Inventory and baseline collection happen before parity claims. The inventory agent never runs the source suite; CI/reporting uses existing artifacts or waits for user authorization.
- Foundation, UI, fixture, data, and authentication work can overlap only when the coordinator assigns non-overlapping paths and compatible contracts. The BDD port consumes the agreed page, data, and fixture contracts.
- Approval gates apply to exact dead-code deletion lists and exact secret-manifest plans. Secret values never enter agent prompts or handoffs.
- Local architecture checks are defined by playwright-foundation, wired into CI by ci-reporting-port, and reviewed as evidence by parity-reviewer.
- A failed run loops through read-only triage, coordinator routing, an owning specialist's fix, human review, and an authorized rerun.
- Passing evidence does not retire a module by itself. The maintainer approves each sunset; Selenium remains runnable for modules still migrating.
