import fs from "node:fs";
import path from "node:path";

const errors = [];
const eventNames = new Set(["session_start", "session_end", "tool_call", "tool_result", "tool_failure", "agent_stop"]);
const runOutcomes = new Set(["completed", "partial", "blocked", "failed", "approval_needed"]);
const reviewOutcomes = new Set(["accepted", "rework", "rejected", "pending"]);
const evaluationOutcomes = new Set(["passed", "failed", "inconclusive", "not_run"]);
const evaluationMethods = new Set(["deterministic", "manual", "llm_judge", "combined"]);
const approvalDecisions = new Set(["accepted", "rework", "rejected", "pending"]);
const usageAttributionLevels = new Set(["agent_execution_exact", "session_level", "estimated_time_window", "unattributed", "unavailable"]);
const scopes = new Set(["in_scope", "out_of_scope", "deferred"]);
const sourceStatuses = new Set(["passed", "failed", "skipped", "not_run", "unknown"]);
const targetStatuses = new Set(["passed", "failed", "skipped", "pending", "not_run", "unknown"]);
const parityStatuses = new Set(["matched", "changed", "not_assessed", "blocked", "not_applicable"]);

function argMap(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith("--")) continue;
    const key = args[i].slice(2);
    out[key] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true;
  }
  return out;
}

function readText(file) {
  if (!file) return null;
  try {
    return fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  } catch (error) {
    errors.push("Cannot read " + file + ": " + error.message);
    return null;
  }
}

function parseJson(file) {
  const text = readText(file);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    errors.push("Invalid JSON in " + file + ": " + error.message);
    return null;
  }
}

function parseJsonl(file) {
  const text = readText(file);
  if (text === null) return [];
  const items = [];
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    let item;
    try {
      item = JSON.parse(line);
    } catch (error) {
      errors.push(file + ":" + (index + 1) + " invalid JSON: " + error.message);
      continue;
    }
    if (item.schema_version !== 1) errors.push(file + ":" + (index + 1) + " expected schema_version 1");
    if (!eventNames.has(item.event)) errors.push(file + ":" + (index + 1) + " has an unsupported event");
    if (!item.run_id && !item.session_id) errors.push(file + ":" + (index + 1) + " needs run_id or session_id");
    for (const field of ["aim_run_id", "business_journey_id"]) {
      if (item[field] !== undefined && item[field] !== null && typeof item[field] !== "string") errors.push(file + ":" + (index + 1) + " has invalid " + field);
    }
    if (!item.timestamp || Number.isNaN(Date.parse(item.timestamp))) errors.push(file + ":" + (index + 1) + " needs an ISO timestamp");
    if ((item.event === "tool_call" || item.event === "tool_result" || item.event === "tool_failure") && !item.tool_name) {
      errors.push(file + ":" + (index + 1) + " tool event needs tool_name");
    }
    if (item.observed_paths !== undefined && (!Array.isArray(item.observed_paths) || item.observed_paths.some(p => typeof p !== "string"))) {
      errors.push(file + ":" + (index + 1) + " observed_paths must be a string array");
    }
    items.push(item);
  }
  return items;
}

function parseCsv(text, file) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some(cell => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (quoted) errors.push(file + " has an unterminated quoted CSV field");
  row.push(field);
  if (row.some(cell => cell.trim() !== "")) rows.push(row);
  if (!rows.length) return [];
  const headers = rows.shift().map(value => value.trim());
  return rows.map((cells, index) => {
    if (cells.length !== headers.length) errors.push(file + " row " + (index + 2) + " has " + cells.length + " columns; expected " + headers.length);
    const object = {};
    headers.forEach((header, i) => object[header] = (cells[i] || "").trim());
    return object;
  });
}

function readCsv(file, requiredHeaders) {
  const text = readText(file);
  if (text === null) return [];
  const rows = parseCsv(text, file);
  const headers = rows.length ? Object.keys(rows[0]) : [];
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) errors.push(file + " is missing column " + header);
  }
  return rows;
}

function safeRelative(value) {
  const normalized = String(value || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (!normalized || normalized.startsWith("/") || /^[A-Za-z]:\//.test(normalized) || normalized.split("/").includes("..")) return null;
  return path.posix.normalize(normalized);
}

function allowed(file, allowedPaths) {
  const target = safeRelative(file);
  if (!target) return false;
  return allowedPaths.some(raw => {
    const entry = String(raw).replace(/\\/g, "/");
    if (entry.endsWith("/**")) {
      const prefix = entry.slice(0, -2);
      return target.startsWith(prefix);
    }
    if (entry.endsWith("/")) return target.startsWith(entry);
    return target === entry;
  });
}

function allowedForPacket(file, packet, allowedPaths) {
  if (!allowed(file, allowedPaths)) return false;
  if (packet.task_type === "cleanup") {
    return (packet.approvals?.dead_code_deletion?.approved_paths || []).some(item => safeRelative(item) === safeRelative(file));
  }
  if (packet.task_type === "vault") {
    return (packet.approvals?.vault_manifest?.approved_paths || []).some(item => safeRelative(item) === safeRelative(file));
  }
  return true;
}

function validatePacket(options) {
  if (!options.packet) {
    errors.push("validate-packet requires --packet FILE");
    return null;
  }
  const packet = parseJson(options.packet);
  if (!packet) return null;
  if (packet.schema_version !== 1) errors.push("packet schema_version must be 1");
  if (!packet.task_id || !packet.agent_name) errors.push("packet requires task_id and agent_name");
  if (!["analysis", "design", "implementation", "cleanup", "vault", "verification"].includes(packet.task_type)) {
    errors.push("packet task_type must be analysis, design, implementation, cleanup, vault, or verification");
  }
  if (!Array.isArray(packet.allowed_paths)) errors.push("packet allowed_paths must be an array");
  const allowedPaths = Array.isArray(packet.allowed_paths) ? packet.allowed_paths : [];
  const writeTask = ["implementation", "cleanup", "vault"].includes(packet.task_type);
  if (writeTask && allowedPaths.length === 0) errors.push("write task requires at least one allowed path");
  for (const entry of allowedPaths) {
    const checked = String(entry).replace(/\/\*\*$/, "/scope");
    if (!safeRelative(checked)) errors.push("packet has an unsafe allowed path: " + entry);
  }
  const approvals = packet.approvals || {};
  if (packet.task_type === "implementation" &&
      (!packet.design_revision || !approvals.target_design || approvals.target_design.status !== "approved" || !approvals.target_design.reference)) {
    errors.push("implementation packet requires an approved target_design status, reference, and design_revision");
  }
  if (packet.task_type === "cleanup" &&
      (!approvals.dead_code_deletion || approvals.dead_code_deletion.status !== "approved" ||
       !approvals.dead_code_deletion.reference || !Array.isArray(approvals.dead_code_deletion.approved_paths) ||
       approvals.dead_code_deletion.approved_paths.length === 0)) {
    errors.push("cleanup packet requires an approved exact deletion list and approval reference");
  }
  if (packet.task_type === "vault" &&
      (!approvals.vault_manifest || approvals.vault_manifest.status !== "approved" ||
       !approvals.vault_manifest.reference || !Array.isArray(approvals.vault_manifest.approved_paths) ||
       approvals.vault_manifest.approved_paths.length === 0)) {
    errors.push("vault packet requires approved exact manifest paths and approval reference");
  }
  if (packet.task_type === "cleanup" && Array.isArray(approvals.dead_code_deletion?.approved_paths)) {
    for (const approvedPath of approvals.dead_code_deletion.approved_paths) {
      if (!allowed(approvedPath, allowedPaths) || String(approvedPath).endsWith("/") || String(approvedPath).endsWith("/**")) {
        errors.push("approved deletion path must be an exact file within packet allowlist: " + approvedPath);
      }
    }
  }
  if (packet.task_type === "vault" && Array.isArray(approvals.vault_manifest?.approved_paths)) {
    for (const approvedPath of approvals.vault_manifest.approved_paths) {
      if (!allowed(approvedPath, allowedPaths) || String(approvedPath).endsWith("/") || String(approvedPath).endsWith("/**")) {
        errors.push("approved vault path must be an exact file within packet allowlist: " + approvedPath);
      }
    }
  }
  const commandStatus = approvals.commands?.status;
  if (!["approved", "not_approved", "not_applicable"].includes(commandStatus)) {
    errors.push("packet must record approvals.commands.status");
  }
  if (commandStatus === "approved" && (!Array.isArray(approvals.commands.authorized_commands) || approvals.commands.authorized_commands.length === 0)) {
    errors.push("approved commands need an explicit authorized_commands list");
  }
  if (packet.task_type === "verification" && commandStatus !== "approved") {
    errors.push("verification packet requires explicitly approved commands");
  }
  if (packet.requires_live_environment === true &&
      (!approvals.live_environment || approvals.live_environment.status !== "approved" ||
       !Array.isArray(approvals.live_environment.environments) || approvals.live_environment.environments.length === 0)) {
    errors.push("live-environment packet requires approved environment names");
  }

  if (options.events) {
    const events = parseJsonl(options.events);
    const commandWasUsed = events.some(item => item.command_tool === true ||
      (item.tool_name && /execute|shell|bash|powershell/i.test(item.tool_name)));
    if (commandWasUsed && commandStatus !== "approved") {
      errors.push("command-tool event observed but task packet does not approve command execution");
    }
  }

  if (options["changed-files"]) {
    const changedText = readText(options["changed-files"]);
    if (changedText !== null) {
      for (const file of changedText.split(/\r?\n/).map(v => v.trim()).filter(Boolean)) {
        if (!allowedForPacket(file, packet, allowedPaths)) errors.push("changed path is outside packet scope or exact approval list: " + file);
      }
    }
  }
  return packet;
}

function validateRows(rows, type) {
  const seen = new Set();
  for (const [index, row] of rows.entries()) {
    const label = type + " row " + (index + 2);
    const id = type === "run" ? row.run_id : row.scenario_id;
    if (!id) errors.push(label + " needs " + (type === "run" ? "run_id" : "scenario_id"));
    if (id && seen.has(id)) errors.push(label + " duplicates ID " + id);
    if (id) seen.add(id);
    if (type === "run") {
      if (row.outcome && !runOutcomes.has(row.outcome)) errors.push(label + " has invalid outcome " + row.outcome);
      if (row.review_outcome && !reviewOutcomes.has(row.review_outcome)) errors.push(label + " has invalid review_outcome " + row.review_outcome);
      if (row.eval_outcome && !evaluationOutcomes.has(row.eval_outcome)) errors.push(label + " has invalid eval_outcome " + row.eval_outcome);
      if (row.eval_method && !evaluationMethods.has(row.eval_method)) errors.push(label + " has invalid eval_method " + row.eval_method);
      if (row.approval_decision && !approvalDecisions.has(row.approval_decision)) errors.push(label + " has invalid approval_decision " + row.approval_decision);
      if (row.usage_attribution && !usageAttributionLevels.has(row.usage_attribution)) errors.push(label + " has invalid usage_attribution " + row.usage_attribution);
      if (row.cost_amount && (!row.cost_currency || !row.cost_source)) errors.push(label + " cost_amount needs cost_currency and cost_source");
      if (row.eval_findings_count && !Number.isInteger(Number(row.eval_findings_count))) errors.push(label + " has invalid eval_findings_count");
      for (const field of ["input_tokens", "output_tokens", "cached_input_tokens", "ai_credits", "cost_amount", "review_minutes", "eval_findings_count"]) {
        if (row[field] && (!Number.isFinite(Number(row[field])) || Number(row[field]) < 0)) errors.push(label + " has invalid " + field);
      }
      for (const field of ["started_at", "ended_at"]) {
        if (row[field] && Number.isNaN(Date.parse(row[field]))) errors.push(label + " has invalid " + field);
      }
    } else {
      if (!scopes.has(row.scope)) errors.push(label + " has invalid scope " + row.scope);
      if (row.source_status && !sourceStatuses.has(row.source_status)) errors.push(label + " has invalid source_status " + row.source_status);
      if (row.target_status && !targetStatuses.has(row.target_status)) errors.push(label + " has invalid target_status " + row.target_status);
      if (row.parity_status && !parityStatuses.has(row.parity_status)) errors.push(label + " has invalid parity_status " + row.parity_status);
      if (row.scope === "in_scope" && (!row.source_status || !row.target_status || !row.parity_status)) {
        errors.push(label + " in-scope scenario needs source_status, target_status, and parity_status; use unknown/not_assessed for evidence gaps");
      }
      if (row.retries && (!Number.isInteger(Number(row.retries)) || Number(row.retries) < 0)) errors.push(label + " has invalid retries");
    }
  }
}

function escapeCell(value) {
  return String(value === undefined || value === null || value === "" ? "—" : value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function durationFor(run, eventGroup) {
  if (run.started_at && run.ended_at) return Math.max(0, (Date.parse(run.ended_at) - Date.parse(run.started_at)) / 1000);
  const starts = eventGroup.filter(item => item.event === "session_start").map(item => Date.parse(item.timestamp)).filter(Number.isFinite);
  const ends = eventGroup.filter(item => item.event === "session_end").map(item => Date.parse(item.timestamp)).filter(Number.isFinite);
  if (starts.length && ends.length) return Math.max(0, (Math.max(...ends) - Math.min(...starts)) / 1000);
  return null;
}

function deriveRuns(events) {
  const groups = new Map();
  for (const item of events) {
    const key = item.run_id || item.session_id || "unlinked";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return Array.from(groups.entries()).map(([runId, group]) => {
    const starts = group.filter(item => item.event === "session_start").map(item => Date.parse(item.timestamp)).filter(Number.isFinite);
    const ends = group.filter(item => item.event === "session_end").map(item => Date.parse(item.timestamp)).filter(Number.isFinite);
    const endEvent = group.filter(item => item.event === "session_end").at(-1);
    const reason = endEvent?.session_reason;
    const outcome = reason === "complete" ? "completed" : reason === "error" ? "failed" : "partial";
    return {
      run_id: runId,
      aim_run_id: group.find(item => item.aim_run_id)?.aim_run_id || "",
      business_journey_id: group.find(item => item.business_journey_id)?.business_journey_id || "",
      task_id: group.find(item => item.task_id)?.task_id || "",
      agent_name: group.find(item => item.agent_name)?.agent_name || "unknown",
      profile_revision: group.find(item => item.profile_revision)?.profile_revision || "",
      design_revision: "",
      model_id: "",
      cached_input_tokens: "",
      ai_credits: "",
      token_source: "",
      usage_attribution: "",
      cost_amount: "",
      cost_currency: "",
      cost_source: "",
      started_at: starts.length ? new Date(Math.min(...starts)).toISOString() : "",
      ended_at: ends.length ? new Date(Math.max(...ends)).toISOString() : "",
      outcome,
      input_tokens: "",
      output_tokens: "",
      review_outcome: "",
      review_minutes: "",
      change_ref: "",
      eval_suite_id: "",
      eval_suite_version: "",
      dataset_id: "",
      dataset_version: "",
      evaluator_version: "",
      eval_method: "",
      eval_outcome: "",
      eval_findings_count: "",
      eval_findings_ref: "",
      approval_decision: ""
    };
  });
}

function buildReport(events, runs, scenarios) {
  if (!runs.length && events.length) runs = deriveRuns(events);
  const groups = new Map();
  for (const item of events) {
    const key = item.run_id || item.session_id || "unlinked";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  for (const run of runs) {
    const eventGroup = groups.get(run.run_id) || [];
    if (!run.aim_run_id) run.aim_run_id = eventGroup.find(item => item.aim_run_id)?.aim_run_id || "";
    if (!run.business_journey_id) run.business_journey_id = eventGroup.find(item => item.business_journey_id)?.business_journey_id || "";
  }
  const rows = [];
  rows.push("# Migration Observability Report", "");
  rows.push("Generated locally from supplied ledgers and Copilot hook events. Durations are wall-clock session spans and can include idle time after resumes. Token totals are shown only when entered in the run ledger from an approved source.", "");
  rows.push("## Agent runs", "");
  rows.push("- Runs recorded: " + runs.length);
  rows.push("- Run outcomes: " + (runs.length ? Array.from(new Set(runs.map(r => r.outcome).filter(Boolean))).map(value => value + " " + runs.filter(r => r.outcome === value).length).join(", ") : "not supplied"));
  const durations = runs.map(run => durationFor(run, groups.get(run.run_id) || [])).filter(value => value !== null).sort((a, b) => a - b);
  const medianDuration = durations.length ? (durations.length % 2 ? durations[(durations.length - 1) / 2] : (durations[durations.length / 2 - 1] + durations[durations.length / 2]) / 2) : null;
  rows.push("- Run duration (median/mean): " + (durations.length ? medianDuration.toFixed(1) + " / " + (durations.reduce((sum, value) => sum + value, 0) / durations.length).toFixed(1) + " seconds across " + durations.length + " measured runs" : "not supplied"));
  rows.push("- Review outcomes: " + ["accepted", "rework", "rejected", "pending"].map(value => value + " " + runs.filter(r => r.review_outcome === value).length).join(", "));
  const evaluatedRuns = runs.filter(r => r.eval_outcome);
  rows.push("- Evaluation outcomes: " + (evaluatedRuns.length ? ["passed", "failed", "inconclusive", "not_run"].map(value => value + " " + evaluatedRuns.filter(r => r.eval_outcome === value).length).join(", ") : "not supplied"));
  const findingsRows = evaluatedRuns.filter(r => r.eval_findings_count !== undefined && r.eval_findings_count !== "");
  rows.push("- Recorded eval findings: " + (findingsRows.length ? findingsRows.reduce((sum, r) => sum + (Number(r.eval_findings_count) || 0), 0) + " across " + findingsRows.length + " runs with a supplied count" : "not supplied"));
  const decidedRuns = runs.filter(r => r.approval_decision);
  rows.push("- Human eval decisions: " + (decidedRuns.length ? ["accepted", "rework", "rejected", "pending"].map(value => value + " " + decidedRuns.filter(r => r.approval_decision === value).length).join(", ") : "not supplied"));
  const reviewMinutes = runs.filter(r => r.review_minutes !== "").reduce((sum, r) => sum + (Number(r.review_minutes) || 0), 0);
  rows.push("- Recorded human review time: " + (runs.some(r => r.review_minutes !== "") ? reviewMinutes + " minutes" : "not supplied"));

  const tokenRows = runs.filter(r => r.input_tokens !== "" || r.output_tokens !== "");
  const exactTokenRows = tokenRows.filter(r => r.usage_attribution === "agent_execution_exact");
  const exactInputTokens = exactTokenRows.reduce((sum, r) => sum + (Number(r.input_tokens) || 0), 0);
  const exactOutputTokens = exactTokenRows.reduce((sum, r) => sum + (Number(r.output_tokens) || 0), 0);
  rows.push("- Exact agent-execution tokens (input/output): " + (exactTokenRows.length ? exactInputTokens + " / " + exactOutputTokens + " across " + exactTokenRows.length + " exact-attributed runs" : "not supplied"));
  const usageRows = runs.filter(r => ["model_id", "input_tokens", "cached_input_tokens", "output_tokens", "ai_credits", "cost_amount"].some(field => r[field] !== undefined && r[field] !== ""));
  const usageLevels = ["agent_execution_exact", "session_level", "estimated_time_window", "unattributed", "unavailable"];
  rows.push("- Usage attribution rows: " + (usageRows.length ? usageLevels.map(level => level + " " + usageRows.filter(r => (r.usage_attribution || "unattributed") === level).length).join(", ") : "not supplied"));
  const tokenSources = Array.from(new Set(tokenRows.map(r => r.token_source).filter(Boolean)));
  if (tokenSources.length) rows.push("- Token sources: " + tokenSources.map(source => source + " " + tokenRows.filter(r => r.token_source === source).length).join(", "));
  const costRows = usageRows.filter(r => r.cost_amount !== undefined && r.cost_amount !== "");
  const creditRows = usageRows.filter(r => r.ai_credits !== undefined && r.ai_credits !== "");
  rows.push("- AI credits/cost evidence: " + (creditRows.length || costRows.length ? creditRows.length + " credit rows; " + costRows.length + " cost rows (raw per-run values, not summed)" : "not supplied"));
  rows.push("");
  rows.push("| AIM run | Journey | Agent execution | Task | Agent | Profile | Design | Outcome | Duration (s) | Input tokens | Output tokens | Usage tier | Eval suite | Dataset | Evaluator | Eval method | Eval | Findings | Approval | Tool events | Command events | Observed read paths |");
  rows.push("| --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- | --- | --- | ---: | --- | ---: | ---: | ---: |");
  for (const run of runs) {
    const group = groups.get(run.run_id) || [];
    const duration = durationFor(run, group);
    const reads = new Set();
    let toolEvents = 0;
    let commandEvents = 0;
    for (const event of group) {
      if (["tool_call", "tool_result", "tool_failure"].includes(event.event)) toolEvents++;
      if (event.command_tool === true || (event.tool_name && /execute|shell|bash|powershell/i.test(event.tool_name))) commandEvents++;
      if (/read|view|grep|search|glob/i.test(event.tool_name || "")) {
        for (const observedPath of event.observed_paths || []) reads.add(observedPath);
      }
    }
    rows.push("| " + [
      run.aim_run_id, run.business_journey_id, run.run_id, run.task_id, run.agent_name, run.profile_revision, run.design_revision, run.outcome,
      duration === null ? "—" : duration.toFixed(1),
      run.input_tokens, run.output_tokens, run.usage_attribution,
      run.eval_suite_id ? run.eval_suite_id + (run.eval_suite_version ? "@" + run.eval_suite_version : "") : "",
      run.dataset_id ? run.dataset_id + (run.dataset_version ? "@" + run.dataset_version : "") : "",
      run.evaluator_version, run.eval_method, run.eval_outcome, run.eval_findings_count, run.approval_decision,
      toolEvents, commandEvents, reads.size
    ].map(escapeCell).join(" | ") + " |");
  }
  if (!runs.length) rows.push("| — | — | — | — | No run ledger supplied | — | — | — | — | — | — | — | — | — | — | — | — | — | — | " + events.filter(e => e.tool_name).length + " | " + events.filter(e => e.command_tool === true || /execute|shell|bash|powershell/i.test(e.tool_name || "")).length + " | — |");

  rows.push("", "## AI usage evidence", "");
  rows.push("Usage values are reported at their supplied attribution level. Only exact agent-execution token rows are totalled above; session/window estimates and cost entries are not combined.", "");
  if (!usageRows.length) {
    rows.push("- No AI usage measurements supplied.");
  } else {
    rows.push("| AIM run | Journey | Agent execution | Model | Attribution | Input tokens | Cached input | Output tokens | AI credits | Cost | Currency | Usage source | Cost source |");
    rows.push("| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |");
    for (const run of usageRows) {
      rows.push("| " + [run.aim_run_id, run.business_journey_id, run.run_id, run.model_id, run.usage_attribution || "unattributed", run.input_tokens, run.cached_input_tokens, run.output_tokens, run.ai_credits, run.cost_amount, run.cost_currency, run.token_source, run.cost_source].map(escapeCell).join(" | ") + " |");
    }
  }

  rows.push("", "## Scenario outcomes", "");
  const inScope = scenarios.filter(s => s.scope === "in_scope");
  rows.push("- Scenarios in scope: " + inScope.length);
  rows.push("- Matched: " + inScope.filter(s => s.parity_status === "matched").length);
  rows.push("- Changed: " + inScope.filter(s => s.parity_status === "changed").length);
  rows.push("- Not assessed or blocked: " + inScope.filter(s => ["not_assessed", "blocked"].includes(s.parity_status)).length);
  rows.push("- Pending target outcome: " + inScope.filter(s => s.target_status === "pending").length);
  rows.push("");
  rows.push("Reports do not prove semantic parity. Review scenario evidence and approved design before closing a migration.");
  return rows.join("\n") + "\n";
}

function printErrors() {
  for (const error of errors) console.error("ERROR: " + error);
}

function main() {
  const command = process.argv[2];
  const options = argMap(process.argv.slice(3));
  if (command === "validate-packet") {
    validatePacket(options);
    if (errors.length) {
      printErrors();
      process.exitCode = 1;
    } else {
      console.log("Task packet is valid for the declared scope and approval gates.");
    }
    return;
  }
  if (command === "report") {
    const events = options.events ? parseJsonl(options.events) : [];
    const runs = options.runs ? readCsv(options.runs, [
      "run_id", "task_id", "agent_name", "profile_revision", "design_revision", "started_at", "ended_at",
      "outcome", "input_tokens", "output_tokens", "token_source", "review_outcome", "review_minutes", "change_ref"
    ]) : [];
    const scenarios = options.scenarios ? readCsv(options.scenarios, [
      "scenario_id", "scope", "source_status", "target_status", "parity_status", "task_id", "owner", "change_ref", "retries"
    ]) : [];
    validateRows(runs, "run");
    validateRows(scenarios, "scenario");
    if (!options.events && !options.runs && !options.scenarios) errors.push("report needs at least one of --events, --runs, or --scenarios");
    const report = buildReport(events, runs, scenarios);
    if (options.out) {
      try {
        fs.mkdirSync(path.dirname(path.resolve(options.out)), { recursive: true });
        fs.writeFileSync(options.out, report, "utf8");
      } catch (error) {
        errors.push("Cannot write report: " + error.message);
      }
    } else {
      process.stdout.write(report);
    }
    if (errors.length) {
      printErrors();
      process.exitCode = 1;
    }
    return;
  }
  console.error("Usage:\n  node observability/scripts/migration-observability.mjs validate-packet --packet FILE [--changed-files FILE] [--events JSONL]\n  node observability/scripts/migration-observability.mjs report [--events JSONL] [--runs CSV] [--scenarios CSV] [--out REPORT.md]");
  process.exitCode = 2;
}

main();
