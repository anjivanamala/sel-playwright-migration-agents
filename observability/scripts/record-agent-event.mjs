import fs from "node:fs";
import path from "node:path";

function first(...values) {
  for (const value of values) if (value !== undefined && value !== null && value !== "") return value;
  return null;
}

function eventName(value) {
  const key = String(value || "").replace(/[^a-z]/gi, "").toLowerCase();
  const map = {
    sessionstart: "session_start",
    sessionend: "session_end",
    subagentstart: "session_start",
    subagentstop: "session_end",
    pretooluse: "tool_call",
    posttooluse: "tool_result",
    posttoolusefailure: "tool_failure",
    agentstop: "agent_stop",
    erroroccurred: "agent_stop"
  };
  return map[key] || null;
}

function toIso(value) {
  if (typeof value === "number") {
    const millis = value < 100000000000 ? value * 1000 : value;
    return new Date(millis).toISOString();
  }
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function looksSensitive(value) {
  const normalized = value.replace(/\\/g, "/");
  return /(^|\/)(\.env(?:\.[^/]+)?|\.aws|\.ssh|secrets?|credentials?|vault|private[-_]?keys?)(\/|$)/i.test(normalized) ||
    /(^|\/)(id_rsa|id_ed25519|[^/]+\.(pem|p12|pfx|key))$/i.test(normalized);
}

function relativePath(value, cwd) {
  let candidate = String(value).trim();
  if (!candidate || candidate.includes("\n") || candidate.includes("\r")) return null;
  if (candidate.startsWith("file://")) {
    try {
      const parsed = new URL(candidate);
      candidate = decodeURIComponent(parsed.pathname);
      if (/^\/[A-Za-z]:\//.test(candidate)) candidate = candidate.slice(1);
    } catch {
      return null;
    }
  }

  const windowsStyle = /^[A-Za-z]:[\\/]/.test(candidate) || /^[A-Za-z]:[\\/]/.test(cwd);
  let relative;
  if (windowsStyle) {
    const base = String(cwd || process.cwd()).replace(/\//g, "\\");
    const file = candidate.replace(/\//g, "\\");
    if (path.win32.isAbsolute(file)) {
      relative = path.win32.relative(base, file);
      if (path.win32.isAbsolute(relative) || relative === ".." || relative.startsWith("..\\")) return "[outside-workspace]";
    } else {
      relative = path.win32.normalize(file);
      if (relative === ".." || relative.startsWith("..\\")) return "[outside-workspace]";
    }
    relative = relative.replace(/\\/g, "/").replace(/^\.\//, "");
  } else if (path.isAbsolute(candidate)) {
    relative = path.relative(cwd || process.cwd(), candidate);
    if (path.isAbsolute(relative) || relative === ".." || relative.startsWith(".." + path.sep)) return "[outside-workspace]";
    relative = relative.split(path.sep).join("/");
  } else {
    relative = path.posix.normalize(candidate.replace(/\\/g, "/")).replace(/^\.\//, "");
    if (relative === ".." || relative.startsWith("../")) return "[outside-workspace]";
  }

  if (looksSensitive(relative)) return "[redacted-sensitive-path]";
  return relative;
}

function collectPaths(value, cwd, paths = new Set()) {
  const pathKeys = new Set(["path", "filepath", "file_path", "uri", "fileuri", "file", "filename"]);
  if (Array.isArray(value)) {
    for (const item of value) collectPaths(item, cwd, paths);
    return paths;
  }
  if (!value || typeof value !== "object") return paths;

  for (const [key, item] of Object.entries(value)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z]/g, "");
    if (pathKeys.has(normalizedKey) && typeof item === "string") {
      const candidate = relativePath(item, cwd);
      if (candidate) paths.add(candidate);
    } else if ((normalizedKey === "paths" || normalizedKey === "files" || normalizedKey === "filepaths" || normalizedKey === "filenames") && Array.isArray(item)) {
      for (const entry of item) {
        if (typeof entry === "string") {
          const candidate = relativePath(entry, cwd);
          if (candidate) paths.add(candidate);
        } else collectPaths(entry, cwd, paths);
      }
    } else {
      collectPaths(item, cwd, paths);
    }
  }
  return paths;
}

function main() {
  let payload;
  try {
    payload = JSON.parse(fs.readFileSync(0, "utf8"));
  } catch {
    return;
  }

  const hint = first(process.env.MIGRATION_HOOK_EVENT, payload.hook_event_name, payload.event_name);
  let event = eventName(hint);
  const toolName = first(payload.toolName, payload.tool_name);
  if (!event) {
    if (payload.error !== undefined) event = "tool_failure";
    else if (payload.toolResult !== undefined || payload.tool_result !== undefined) event = "tool_result";
    else if (toolName) event = "tool_call";
    else if (payload.reason !== undefined) event = "session_end";
    else event = "session_start";
  }

  const sessionId = first(payload.sessionId, payload.session_id, payload.id);
  const cwd = first(payload.cwd, payload.workingDirectory, payload.working_directory, process.cwd());
  const args = first(payload.toolArgs, payload.tool_input, payload.tool_args, {});
  const reason = first(payload.reason, payload.stopReason, payload.stop_reason, null);
  const agentId = first(payload.agentId, payload.agent_id);
  const defaultRunId = sessionId && agentId ? sessionId + ":" + agentId : sessionId;
  const runId = process.env.MIGRATION_RUN_ID ? process.env.MIGRATION_RUN_ID + ":" + (defaultRunId || "unlinked") : defaultRunId;
  const aimRunId = first(process.env.AIM_MIGRATION_RUN_ID, payload.aimRunId, payload.aim_run_id);
  const businessJourneyId = first(process.env.AIM_BUSINESS_JOURNEY_ID, payload.businessJourneyId, payload.business_journey_id);
  const outcome = event === "tool_failure" ? "failure" :
    event === "tool_result" ? "success" :
    event === "session_end" ? (reason === "complete" ? "completed" : reason || "ended") : null;

  const record = {
    schema_version: 1,
    event,
    timestamp: toIso(first(payload.timestamp, payload.time)),
    run_id: first(runId, sessionId, "unlinked"),
    aim_run_id: aimRunId,
    business_journey_id: businessJourneyId,
    session_id: sessionId,
    task_id: first(process.env.MIGRATION_TASK_ID, payload.taskId, payload.task_id),
    agent_name: first(process.env.MIGRATION_AGENT_NAME, payload.agentName, payload.agent_name, payload.agentType, payload.agent_type),
    agent_id: agentId,
    profile_revision: first(process.env.MIGRATION_PROFILE_REVISION, payload.profileRevision, payload.profile_revision),
    tool_name: toolName,
    tool_outcome: outcome,
    command_tool: Boolean(toolName && /execute|shell|bash|powershell/i.test(toolName)),
    session_reason: event === "session_end" ? reason : null,
    tool_call_id: first(payload.toolCallId, payload.tool_call_id),
    observed_paths: toolName ? Array.from(collectPaths(args, cwd)).sort() : [],
    path_scope: "tool-argument paths only; shell reads may be unobserved"
  };

  const destination = process.env.MIGRATION_TELEMETRY_FILE ||
    path.join(process.cwd(), ".migration-observability", "agent-events.jsonl");
  try {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.appendFileSync(destination, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 0o600 });
    if (process.platform !== "win32") fs.chmodSync(destination, 0o600);
  } catch {
    process.stderr.write("migration telemetry event was not written\n");
    // Telemetry is best-effort and must not change the agent tool's result.
  }
}

main();
