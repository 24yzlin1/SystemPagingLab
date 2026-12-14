import { simulateAll } from "../algorithms/simulate.js";
import type { PagingRun } from "../types/paging.js";
import { PRESET_CASES } from "./cases.js";
import { verifyRun } from "./verification.js";

export function buildRunEvidence(run: PagingRun) {
  const verification = verifyRun(run);
  const checks = [
    ...verification.steps.flatMap((step) => step.checks),
    ...verification.summary,
  ];
  return {
    ...run,
    verification: {
      method: "independent-rule-replay/v1",
      passed: verification.passed,
      firstMismatchVisit: verification.firstMismatchVisit,
      checkedFields: checks.length,
      failedChecks: checks.filter((check) => !check.passed),
    },
  };
}

/** Finite experiment: 3 cases x 4 frame counts x 3 algorithms = 36 runs. */
export function createExperimentReport() {
  return {
    schema: "os-paging-lab/member4-experiments/v1",
    generatedAt: new Date().toISOString(),
    manualReview: "pending",
    cases: PRESET_CASES,
    runs: PRESET_CASES.flatMap((item) =>
      [2, 3, 4, 5].flatMap((frames) =>
        simulateAll(item.sequence, frames).map((run) => ({
          caseId: item.id,
          ...buildRunEvidence(run),
        })),
      ),
    ),
  };
}
