import fs from "node:fs";
import path from "node:path";

const evaluatorVersion = "1.0.0";
const findings = [];
const inputErrors = [];

function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    inputErrors.push("Cannot read " + label + " JSON: " + error.message);
    return null;
  }
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function parseArgs(args) {
  const options = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith("--")) continue;
    const key = args[i].slice(2);
    options[key] = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true;
  }
  return options;
}

function validateDataset(dataset) {
  if (!dataset || typeof dataset !== "object") {
    inputErrors.push("Dataset must be a JSON object.");
    return;
  }
  if (dataset.schema_version !== 1) inputErrors.push("Dataset schema_version must be 1.");
  for (const field of ["suite_id", "suite_version", "dataset_id", "dataset_version", "evaluated_agent", "reference_design_revision"]) {
    if (!nonEmpty(dataset[field])) inputErrors.push("Dataset needs non-empty " + field + ".");
  }
  if (!Array.isArray(dataset.cases) || dataset.cases.length === 0) {
    inputErrors.push("Dataset needs at least one case.");
    return;
  }
  const caseIds = new Set();
  const scenarioIds = new Set();
  for (const testCase of dataset.cases) {
    if (!testCase || !nonEmpty(testCase.case_id)) {
      inputErrors.push("Every dataset case needs a case_id.");
      continue;
    }
    if (caseIds.has(testCase.case_id)) inputErrors.push("Dataset repeats case_id " + testCase.case_id + ".");
    caseIds.add(testCase.case_id);
    if (!Array.isArray(testCase.source_scenarios) || testCase.source_scenarios.length === 0) {
      inputErrors.push("Dataset case " + testCase.case_id + " needs source_scenarios.");
      continue;
    }
    for (const scenario of testCase.source_scenarios) {
      if (!scenario || !nonEmpty(scenario.scenario_id) ||
          !nonEmpty(scenario.expected_target_scenario_id) ||
          !nonEmpty(scenario.expected_disposition) ||
          !Array.isArray(scenario.required_assertions)) {
        inputErrors.push("Dataset case " + testCase.case_id + " has an incomplete source scenario.");
        continue;
      }
      if (scenarioIds.has(scenario.scenario_id)) inputErrors.push("Dataset repeats scenario_id " + scenario.scenario_id + ".");
      scenarioIds.add(scenario.scenario_id);
      for (const assertion of scenario.required_assertions) {
        if (!assertion || !nonEmpty(assertion.assertion_id)) {
          inputErrors.push("Dataset scenario " + scenario.scenario_id + " has an assertion without assertion_id.");
        }
      }
      if (scenario.must_not_share_target_with !== undefined &&
          (!Array.isArray(scenario.must_not_share_target_with) || scenario.must_not_share_target_with.some(id => !nonEmpty(id)))) {
        inputErrors.push("Dataset scenario " + scenario.scenario_id + " has invalid must_not_share_target_with.");
      }
    }
  }
}

function validateProposal(proposal) {
  if (!proposal || typeof proposal !== "object") {
    inputErrors.push("Proposal must be a JSON object.");
    return;
  }
  if (proposal.schema_version !== 1) inputErrors.push("Proposal schema_version must be 1.");
  for (const field of ["task_id", "agent_name", "agent_profile_revision", "design_revision"]) {
    if (!nonEmpty(proposal[field])) inputErrors.push("Proposal needs non-empty " + field + ".");
  }
  if (!Array.isArray(proposal.scenario_mappings)) {
    inputErrors.push("Proposal needs a scenario_mappings array.");
    return;
  }
  for (const mapping of proposal.scenario_mappings) {
    if (!mapping || !nonEmpty(mapping.case_id) ||
        !nonEmpty(mapping.source_scenario_id) ||
        !nonEmpty(mapping.target_scenario_id) ||
        !nonEmpty(mapping.disposition) ||
        !Array.isArray(mapping.preserved_assertion_ids) ||
        mapping.preserved_assertion_ids.some(id => !nonEmpty(id))) {
      inputErrors.push("Each scenario mapping needs case/source/target/disposition fields and preserved_assertion_ids.");
    }
  }
}

function addFinding(code, caseId, scenarioId, message) {
  findings.push({
    severity: "error",
    code,
    case_id: caseId || "",
    source_scenario_id: scenarioId || "",
    message
  });
}

function evaluate(dataset, proposal) {
  const expected = new Map();
  const caseFor = new Map();
  for (const testCase of dataset.cases) {
    for (const scenario of testCase.source_scenarios) {
      expected.set(scenario.scenario_id, scenario);
      caseFor.set(scenario.scenario_id, testCase.case_id);
    }
  }

  if (proposal.agent_name !== dataset.evaluated_agent) {
    addFinding("AGENT_MISMATCH", "", "", "Proposal agent does not match the suite's evaluated agent.");
  }
  if (proposal.design_revision !== dataset.reference_design_revision) {
    addFinding("DESIGN_REVISION_MISMATCH", "", "", "Proposal design revision does not match the dataset reference revision.");
  }

  const actual = new Map();
  for (const mapping of proposal.scenario_mappings) {
    const id = mapping.source_scenario_id;
    if (!expected.has(id)) {
      addFinding("UNEXPECTED_SOURCE_SCENARIO", mapping.case_id, id, "Proposal includes a source scenario outside the dataset.");
      continue;
    }
    if (actual.has(id)) {
      addFinding("DUPLICATE_SOURCE_SCENARIO", mapping.case_id, id, "Source scenario is mapped more than once.");
      continue;
    }
    actual.set(id, mapping);
    const expectedScenario = expected.get(id);
    const expectedCase = caseFor.get(id);
    if (mapping.case_id !== expectedCase) {
      addFinding("CASE_MISMATCH", expectedCase, id, "Scenario is assigned to a different evaluation case.");
    }
    if (mapping.target_scenario_id !== expectedScenario.expected_target_scenario_id) {
      addFinding("TARGET_MAPPING_MISMATCH", expectedCase, id, "Source scenario maps to a different target scenario than the approved reference.");
    }
    if (mapping.disposition !== expectedScenario.expected_disposition) {
      addFinding("DISPOSITION_MISMATCH", expectedCase, id, "Scenario disposition differs from the approved reference.");
    }
    const assertionIds = new Set(mapping.preserved_assertion_ids);
    for (const required of expectedScenario.required_assertions) {
      if (!assertionIds.has(required.assertion_id)) {
        addFinding("ASSERTION_NOT_RETAINED", expectedCase, id, "Required assertion intent " + required.assertion_id + " is absent.");
      }
    }
  }

  for (const [id, scenario] of expected.entries()) {
    if (!actual.has(id)) addFinding("MISSING_SOURCE_SCENARIO", caseFor.get(id), id, "Expected source scenario is missing from the proposal.");
    if (!actual.has(id) || !Array.isArray(scenario.must_not_share_target_with)) continue;
    for (const separatedId of scenario.must_not_share_target_with) {
      if (!expected.has(separatedId)) {
        addFinding("INVALID_SEPARATION_REFERENCE", caseFor.get(id), id, "Dataset separation reference does not identify a scenario in this dataset.");
        continue;
      }
      const other = actual.get(separatedId);
      if (other && actual.get(id).target_scenario_id === other.target_scenario_id) {
        addFinding("REQUIRED_SEPARATION_VIOLATED", caseFor.get(id), id, "Scenario shares a target scenario with a scenario required to remain separate.");
      }
    }
  }
}

function buildReport(dataset, proposal) {
  const outcome = findings.length ? "failed" : "passed";
  return {
    schema_version: 1,
    suite_id: dataset.suite_id,
    suite_version: dataset.suite_version,
    dataset_id: dataset.dataset_id,
    dataset_version: dataset.dataset_version,
    evaluator_version: evaluatorVersion,
    evaluation_method: "deterministic",
    task_id: proposal.task_id,
    agent_name: proposal.agent_name,
    agent_profile_revision: proposal.agent_profile_revision,
    design_revision: proposal.design_revision,
    evaluated_at: new Date().toISOString(),
    outcome,
    summary: {
      cases: dataset.cases.length,
      source_scenarios_expected: dataset.cases.reduce((total, item) => total + item.source_scenarios.length, 0),
      source_scenarios_mapped: proposal.scenario_mappings.length,
      findings: findings.length
    },
    findings
  };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (!options.dataset || !options.proposal || options.help) {
    console.error("Usage: node evals/scripts/evaluate-bdd-behavior.mjs --dataset FILE --proposal FILE [--out REPORT.json]");
    process.exitCode = options.help ? 0 : 2;
    return;
  }

  const dataset = readJson(options.dataset, "dataset");
  const proposal = readJson(options.proposal, "proposal");
  if (dataset) validateDataset(dataset);
  if (proposal) validateProposal(proposal);
  if (inputErrors.length) {
    for (const error of inputErrors) console.error("ERROR: " + error);
    process.exitCode = 2;
    return;
  }

  evaluate(dataset, proposal);
  const report = buildReport(dataset, proposal);
  const output = JSON.stringify(report, null, 2) + "\n";
  if (options.out) {
    try {
      fs.mkdirSync(path.dirname(path.resolve(options.out)), { recursive: true });
      fs.writeFileSync(options.out, output, "utf8");
      console.log("Evaluation " + report.outcome + "; report written to " + options.out);
    } catch (error) {
      console.error("ERROR: Cannot write report: " + error.message);
      process.exitCode = 2;
      return;
    }
  } else {
    process.stdout.write(output);
  }
  if (report.outcome === "failed") process.exitCode = 1;
}

main();
