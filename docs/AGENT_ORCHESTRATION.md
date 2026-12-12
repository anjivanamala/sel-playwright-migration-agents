# Agent Orchestration

This is the end-to-end operating flow for the migration agent team. Solid arrows show work or evidence handoffs. Dotted arrows show coordination or shared contracts. The coordinator plans and dispatches; it does not implement, run commands, or declare parity.

```mermaid
flowchart TD
    USER["SDET / maintainer<br/>sets scope, target agreement, acceptance criteria"]
    COORD["migration-coordinator<br/>plans and dispatches only"]
    INVQ{"Completed source inventory available?"}
    ANALYST["framework-inventory<br/>read-only source behavior map"]
    INVENTORY["Inventory handoff<br/>entry points, scenarios, risks, unknowns"]
    BASE["ci-reporting-port<br/>normalizes existing Selenium outcomes by scenario ID"]
    BASEQ{"Usable source baseline available?"}
    BASEAUTH{"User authorizes a baseline run?"}
    BASERUN["CI/reporting collects Selenium outcomes<br/>only after authorization"]
    BASEGAP["Record baseline gap<br/>no parity claim without evidence or approved exception"]
    DESIGN["target-design-analyst<br/>read-only behavior-first target design"]
    DESIGNOUT["PROPOSED design<br/>TypeScript examples, SOLID rationale, contracts, behavior map"]
    DESIGNAPPROVE{"SDET/maintainer approves design?"}
    DESIGNREVISE["Revise proposal<br/>resolve feedback and open decisions"]
    PACKETS["Bounded implementation packets<br/>one owner per concern; non-overlapping paths"]

    subgraph OBS["SDK-free observability and governance"]
        PACKETMETA["Task packet<br/>task ID, design revision, approvals, allowed paths"]
        AGENTRUN["Copilot agent session<br/>root agent or subagent"]
        HOOK["Optional Copilot hooks<br/>session and tool metadata"]
        CHANGED["Changed-path list<br/>from local Git or existing CI"]
        GOVCHECK["Packet/path validator<br/>local or existing CI job; no GitHub SDK/API"]
        EVENTLOG["Sanitized JSONL<br/>no prompts, file contents, or command text"]
        RUNLEDGER["Run ledger<br/>outcome, human review, available token counts"]
        SCENARIOLEDGER["Normalized scenario ledger<br/>Selenium/target outcomes by stable ID"]
        REPORTER["Local report script<br/>wall-clock span, tokens, tool counts, parity"]
    end

    subgraph EVALS["Role-specific evaluations"]
        EVALSELECT["SDET selects an applicable suite<br/>or records an eval coverage gap"]
        EVALHANDOFF["SDET captures structured agent handoff<br/>against the versioned reference"]
        EVALRUNNER["Local deterministic evaluator<br/>checks declared contracts"]
        EVALREPORT["Versioned eval report<br/>suite, dataset, evaluator, profile revisions"]
        EVALDECISION{"SDET / maintainer decision?"}
        EVALHOLD["Rejected or incomplete<br/>hold and record the reason"]
        EVALRUNNER --> EVALREPORT --> EVALDECISION
    end

    USER --> COORD --> INVQ
    INVQ -->|No| ANALYST --> INVENTORY --> COORD
    INVQ -->|Yes| BASE
    COORD -. dispatch baseline collection .-> BASE
    BASE --> BASEQ
    BASEQ -->|Yes| DESIGN
    BASEQ -->|No| BASEAUTH
    BASEAUTH -->|Yes| BASERUN --> DESIGN
    BASEAUTH -->|No| BASEGAP --> DESIGN
    COORD -. dispatch design analysis .-> DESIGN
    DESIGN --> DESIGNOUT --> DESIGNAPPROVE
    DESIGNAPPROVE -->|Approve| PACKETS
    DESIGNAPPROVE -->|Request changes| DESIGNREVISE --> DESIGN

    subgraph GATED["Independent human approval gates"]
        CLEANPROPOSE["dead-code-cleanup<br/>proposes exact candidates and evidence"]
        CLEANAPPROVE{"Approve exact deletion list?"}
        CLEANEDIT["dead-code-cleanup<br/>removes only approved candidates"]
        CLEANHOLD["No approval<br/>leave candidates unchanged"]
        VAULTPLAN["vault-wiring<br/>redacted manifest/reference plan"]
        VAULTAPPROVE{"Approve exact manifest scope?"}
        VAULTEDIT["vault-wiring<br/>edits approved names/references only"]
        VAULTHOLD["No approval<br/>do not edit manifests"]
    end

    subgraph BUILD["Approved target design implementation"]
        FOUNDATION["playwright-foundation<br/>toolchain + local layer/contract checks"]
        CONTRACTS["Approved target contracts<br/>createBdd(test), typed ctx, ports, checks"]
        FIXTURES["fixtures-lifecycle-port<br/>owns BrowserContext/session lifetime"]
        AUTH["authentication-port<br/>identity/auth provider contract"]
        DATA["test-data-port<br/>builders, isolation, cleanup"]
        UI["ui-object-port<br/>pages, components, locators"]
        BDD["bdd-port<br/>thin Gherkin step glue"]
        CI["ci-reporting-port<br/>CI gates, reports, artifacts, rollback"]
        REVIEW["Human change review<br/>review diffs against approved design"]
    end

    PACKETS --> PACKETMETA
    PACKETMETA --> EVALSELECT
    EVALSELECT --> AGENTRUN
    AGENTRUN -. if an eval suite was selected .-> EVALHANDOFF
    EVALREPORT --> RUNLEDGER
    EVALDECISION -->|Accept| GOVCHECK
    EVALDECISION -->|Rework| ROUTE
    EVALDECISION -->|Reject| EVALHOLD
    AGENTRUN --> HOOK
    PACKETMETA --> GOVCHECK
    CHANGED --> GOVCHECK
    PACKETS --> CLEANPROPOSE --> CLEANAPPROVE
    CLEANAPPROVE -->|Approve| CLEANEDIT --> GOVCHECK
    CLEANAPPROVE -->|Decline| CLEANHOLD

    PACKETS --> FOUNDATION --> CONTRACTS
    PACKETS --> VAULTPLAN --> VAULTAPPROVE
    VAULTAPPROVE -->|Approve| VAULTEDIT --> GOVCHECK
    VAULTEDIT --> CI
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

    FIXTURES --> GOVCHECK
    AUTH --> GOVCHECK
    DATA --> GOVCHECK
    UI --> GOVCHECK
    BDD --> GOVCHECK
    FOUNDATION --> GOVCHECK
    CI --> GOVCHECK
    GOVCHECK -->|Packet approvals and changed paths pass| REVIEW
    GOVCHECK -->|Missing approval or out-of-scope path| ROUTE

    HOOK --> EVENTLOG
    PACKETMETA --> RUNLEDGER
    USER -. records outcome, review, and available token source .-> RUNLEDGER
    CI -. produces changed-path list when configured .-> CHANGED
    CI --> SCENARIOLEDGER
    DUAL --> SCENARIOLEDGER
    EVENTLOG --> REPORTER
    RUNLEDGER --> REPORTER
    SCENARIOLEDGER --> REPORTER
    REPORTER --> PARITY

    REVIEW --> RUNAUTH{"User authorizes target and dual-run checks?"}
    RUNAUTH -->|No| WAIT["Hold execution<br/>report unverified checks and evidence gaps"]
    RUNAUTH -->|Yes| DUAL["CI runs target + Selenium suites<br/>for the agreed 2-3 cycles"]
    DUAL --> PARITY["parity-reviewer<br/>read-only behavior, assertion, and architecture review"]
    PARITY --> RESULT{"Review outcome?"}
    RESULT -->|Criteria met| SUNSET{"Maintainer approves module sunset?"}
    SUNSET -->|Yes| RETIRE["Retire only that approved module<br/>keep remaining Selenium path runnable"]
    SUNSET -->|No| KEEP["Keep both paths; retain rollback option"]
    RESULT -->|Runtime failure| TRIAGE["failure-triage<br/>read-only evidence and next-check advice"]
    TRIAGE --> ROUTE["migration-coordinator<br/>routes finding to owning specialist"]
    ROUTE --> FIX["Owning specialist makes bounded fix<br/>using approved design"]
    FIX --> REVIEW
    RESULT -->|Evidence or architecture gap| GAP["Report exact gap<br/>CI gathers authorized evidence or design is revised"]
    GAP --> ROUTE

    classDef approval fill:#fff3cd,stroke:#a87900,color:#222;
    classDef readonly fill:#e8f1ff,stroke:#3267a8,color:#222;
    classDef evidence fill:#e9f7ef,stroke:#37845b,color:#222;
    class DESIGNAPPROVE,CLEANAPPROVE,VAULTAPPROVE,BASEAUTH,RUNAUTH,SUNSET,EVALDECISION approval;
    class ANALYST,DESIGN,PARITY,TRIAGE readonly;
    class PACKETMETA,AGENTRUN,GOVCHECK,HOOK,EVENTLOG,RUNLEDGER,SCENARIOLEDGER,CHANGED,REPORTER,EVALHANDOFF,EVALRUNNER,EVALREPORT evidence;
```

## How to read the flow

- Inventory maps source behavior; target-design-analyst proposes a new target structure and representative TypeScript. The Java class tree is not the design blueprint.
- No implementation packet is issued until the SDET/maintainer approves the target design. Rejected designs return to the analyst for revision.
- Baseline collection uses existing artifacts or waits for run authorization; absent baseline evidence is recorded as a gap.
- Specialist work can overlap only on non-overlapping paths and approved contracts. The BDD agent consumes the agreed page, data, and fixture contracts.
- Cleanup deletion, manifest editing, live access, and test execution each retain separate approval gates.
- Local architecture checks are defined by playwright-foundation, wired into CI by ci-reporting-port, and reviewed as evidence by parity-reviewer.
- A failed run loops through read-only triage, coordinator routing, a bounded fix, human review, and an authorized rerun.
- The optional toolkit validates task approval references and changed-path scope locally or in existing CI; GitHub settings still govern merge enforcement.
- Evals are selected by agent responsibility. The local runner checks only declared deterministic contracts; the SDET reviews semantics, and records the human decision separately. The eval system makes no model or GitHub API calls and does not auto-approve a change.
- Optional hooks record metadata and observed path hints, not prompts, contents, or command text. Shell reads may be missed; token counts come only from supported session or approved telemetry data.
- The local report combines run and scenario ledgers with hook events; it informs parity review but does not prove semantic parity or approval authenticity.
- Passing evidence does not retire a module by itself. The maintainer approves each sunset; Selenium remains runnable for modules still migrating.
