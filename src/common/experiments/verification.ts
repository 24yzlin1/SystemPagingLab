import type { PagingRun, PagingStats, Step } from "../types/paging.js";

export interface FieldCheck {
  field: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface RunVerification {
  passed: boolean;
  firstMismatchVisit: number | null;
  steps: { visit: number; checks: FieldCheck[]; passed: boolean }[];
  summary: FieldCheck[];
}

function check(field: string, expected: unknown, actual: unknown): FieldCheck {
  const expectedText = JSON.stringify(expected) ?? "未提供";
  const actualText = JSON.stringify(actual) ?? "未提供";
  return {
    field,
    expected: expectedText,
    actual: actualText,
    passed: expectedText === actualText,
  };
}

/** Independent rule replay. Never calls the production algorithms or metrics. */
export function verifyRun(run: PagingRun): RunVerification {
  const slots: Array<number | null> = Array(run.frames).fill(null);
  const loadedAt = Array<number>(run.frames).fill(-1);
  const touchedAt = Array<number>(run.frames).fill(-1);
  const bits: Array<0 | 1> = Array(run.frames).fill(0);
  let hand = 0;
  let faults = 0;
  let evictions = 0;

  const steps = run.sequence.map((page, index) => {
    const resident = slots.indexOf(page);
    let victim: number | null = null;
    let target = resident;
    if (resident === -1) {
      faults += 1;
      target = slots.indexOf(null);
      if (target === -1) {
        if (run.algorithm === "clock") {
          // At most F clears followed by one replacement; bounded even on error.
          for (let scans = 0; scans <= run.frames; scans += 1) {
            if (bits[hand] === 0) {
              break;
            }
            bits[hand] = 0;
            hand = (hand + 1) % run.frames;
          }
          target = hand;
          hand = (hand + 1) % run.frames;
        } else {
          const timestamps = run.algorithm === "fifo" ? loadedAt : touchedAt;
          target = timestamps.indexOf(Math.min(...timestamps));
        }
        victim = slots[target];
        evictions += 1;
      }
      slots[target] = page;
      loadedAt[target] = index;
    }
    touchedAt[target] = index;
    bits[target] = 1;
    const expected: Step = {
      visit: index + 1,
      page,
      result: resident >= 0 ? "hit" : "fault",
      evictedPage: victim,
      framesAfter: [...slots],
    };
    if (run.algorithm === "clock") {
      expected.refBits = [...bits];
      expected.pointer = hand;
    }
    const actual = run.steps[index];
    const checks = Object.entries(expected).map(([field, value]) =>
      check(field, value, actual?.[field as keyof Step]),
    );
    return {
      visit: index + 1,
      checks,
      passed: checks.every((item) => item.passed),
    };
  });

  const accesses = run.sequence.length;
  const hits = accesses - faults;
  const expectedStats: PagingStats = {
    accesses,
    hits,
    faults,
    evictions,
    faultRate: Number((accesses ? faults / accesses : 0).toFixed(4)),
    hitRate: Number((accesses ? hits / accesses : 0).toFixed(4)),
    faultRatePercent: `${(accesses ? (faults / accesses) * 100 : 0).toFixed(2)}%`,
    hitRatePercent: `${(accesses ? (hits / accesses) * 100 : 0).toFixed(2)}%`,
  };
  const summary = [
    check("steps.length", accesses, run.steps.length),
    ...Object.entries(expectedStats).map(([field, value]) =>
      check(field, value, run.stats[field as keyof PagingStats]),
    ),
  ];
  const firstMismatchVisit =
    steps.find((step) => !step.passed)?.visit ??
    (run.steps.length > accesses ? accesses + 1 : null);
  return {
    passed:
      steps.every((step) => step.passed) &&
      summary.every((item) => item.passed),
    firstMismatchVisit,
    steps,
    summary,
  };
}
