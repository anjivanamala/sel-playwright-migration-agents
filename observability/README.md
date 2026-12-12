# Migration Observability and Governance Toolkit

This dependency-free AIM toolkit records agent tool metadata, validates bounded task packets, and summarizes migration executions, journeys, scenario outcomes, and supplied AI usage evidence. It uses local files and Node.js built-ins; it makes no GitHub API calls and uses no GitHub or Copilot SDK.

## Requirements and data handling

- Node.js 18 or newer; no package install.
- The hook example is optional and intended for Copilot clients that support repository hooks. Hook events and fields vary by client; the logger is best-effort.
- The logger stores only event metadata, tool names, and path hints found in tool arguments. It never stores prompt text, file contents, tool output, command text, or credentials.
- Hook events can include root and subagent start/stop events when the client supports them. Run IDs distinguish subagents when the runtime supplies an agent ID.
- Sensitive path segments such as `.env`, `.aws`, `.ssh`, secrets, credentials, vault, and private-key files are replaced with `[redacted-sensitive-path]`. Paths outside the workspace are replaced with `[outside-workspace]`.
- Paths are observed from tool arguments only. Shell commands can read files without exposing those reads to this hook; reports must not describe observed paths as a complete access audit.
- Token counts are not available in hook events. Enter them in the run ledger only when a supported Copilot session view or approved telemetry source provides them; otherwise leave them blank and use `unavailable`.
- Keep event logs out of source control. Add the [gitignore snippet](examples/gitignore.snippet) to the target repository. Store logs only in an approved local or CI artifact location with restricted access and a retention period.

## Install the optional Copilot hook

Copy `scripts/record-agent-event.mjs` into `observability/scripts/` in the target workspace. Copy `hooks/copilot-hooks.example.json` to `.github/hooks/migration-telemetry.json`, adjusting the script path if needed. Set these optional environment variables for the session:

- `AIM_MIGRATION_RUN_ID` (groups tasks under an end-to-end AIM migration run)
- `AIM_BUSINESS_JOURNEY_ID` (groups tasks under a business journey)
- `MIGRATION_TASK_ID`
- `MIGRATION_AGENT_NAME`
- `MIGRATION_PROFILE_REVISION`
- `MIGRATION_TELEMETRY_FILE` (otherwise writes to `.migration-observability/agent-events.jsonl`)

AIM correlates `aim_run_id` → `business_journey_id` → `task_id` → `run_id` (one agent execution) → events and evidence. Set the two `AIM_...` values for the higher-level identifiers. By default, each root Copilot session and subagent gets its own `run_id` derived from the session and agent IDs. Use `MIGRATION_TASK_ID` to group executions for one task. If you set `MIGRATION_RUN_ID`, it is used as a prefix, not a replacement. Copy the resulting `run_id` into the run ledger to join tool events to a run. Do not set these variables to secret values.

Hook support differs across Copilot surfaces. Confirm the target client supports the configured events before relying on them; never make a migration approval decision based solely on missing hook events.

## Record run and scenario outcomes

Copy the CSV examples and have the SDET fill one row per agent run and one row per source scenario. Use stable scenario IDs and explicit `unknown`, `pending`, or `not_assessed` values when evidence is unavailable. The run ledger records the hierarchy IDs, model when known, input/cached/output tokens, optional AI credits and cost, usage attribution/source, elapsed time, review outcome, change reference, eval suite/dataset/evaluator versions and result, findings reference, and separate human approval decision. Use one attribution level: `agent_execution_exact`, `session_level`, `estimated_time_window`, `unattributed`, or `unavailable`. Enter numbers only when a supported Copilot view or approved telemetry/billing source supplies them. Mark estimates; do not infer per-agent cost from timing. Keep currency and cost source with every cost amount. The report totals only exact agent-execution tokens; it shows other usage and cost as per-run raw evidence and does not add currencies or billing reconciliations together. Record review and approval from human evidence, not the agent's own completion claim. An eval pass never fills in human approval automatically.

Generate a report with:

```sh
node observability/scripts/migration-observability.mjs report --events .migration-observability/agent-events.jsonl --runs migration-runs.csv --scenarios scenario-ledger.csv --out migration-report.md
```

The report shows AIM-run and journey coverage, agent execution outcomes/durations, exact token totals, per-run lower-confidence usage and cost evidence, review/eval outcomes, human decisions, tool-event counts, observed read-path counts, and scenario parity totals. Git-derived created/modified/deleted file counts, SQLite indexing, dashboards, and OpenTelemetry export are not part of this local toolkit yet. Resumed sessions can include idle time in the wall-clock duration. It does not include path names in the summary.

## Validate approval and file scope

Copy and complete `examples/task-packet.json`. An implementation packet must cite an approved target-design revision. Cleanup and vault packets require separate approval references and exact approved paths. A verification packet must list its explicitly approved commands.

Generate a changed-path list using the team's existing Git/CI process, then run:

```sh
node observability/scripts/migration-observability.mjs validate-packet --packet migration-task.json --changed-files changed-files.txt --events .migration-observability/agent-events.jsonl
```

The command exits nonzero when the packet is incomplete, a required approval is missing, a command tool was observed without command approval, or a changed path falls outside the packet scope. For cleanup and vault tasks, only the exact approved paths are allowed. The hook never captures command text, so this check verifies that command execution was authorized but cannot prove the executed command matches the declared list; review the supported Copilot session evidence for that. Add this command to an existing CI job if the team has permission to configure CI. A local script cannot itself prevent a merge.

Allowed paths are exact repository-relative paths or directory prefixes ending in `/` or `/**`. Do not include absolute paths or parent-directory traversal.

## What the checks mean

- Packet validation checks recorded scope and approval evidence; it cannot prove that a human approval is authentic. Keep the approval reference linked to the actual review or decision record.
- The scenario report measures supplied statuses; it cannot prove semantic parity or SOLID compliance. The SDET and parity-reviewer assess the behavior evidence.
- Tool-event logs are diagnostic metadata, not a complete audit of file access. For Copilot Enterprise environments, an administrator may separately evaluate built-in OpenTelemetry export; capture only the minimum approved data.
- GitHub branch rules and required checks are configured in repository settings, not by these scripts. No GitHub SDK, API token, custom agent, or external telemetry backend is required for local reporting.


New AIM hierarchy, usage, and evaluation columns are optional when reading older run ledgers. Leave unavailable measurements blank or mark attribution unavailable; the report never turns a missing value into a pass or an exact cost.
