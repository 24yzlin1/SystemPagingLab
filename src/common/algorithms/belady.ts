/**
 * Belady reversal detection: find faults(F + 1) > faults(F) across runs of the
 * same sequence with different frame counts.
 */

import type { PagingRun } from "../types/paging.js";

export interface BeladyReversal {
  /** Smaller frame count. */
  fromFrames: number;
  /** Larger frame count. */
  toFrames: number;
  /** Fault count with the smaller frame count. */
  fromFaults: number;
  /** Fault count with the larger frame count. */
  toFaults: number;
  /** First differing visit (1-based); the direction may still be normal. */
  firstDifferenceVisit: number | null;
  /** First visit where the smaller run hits and the larger run faults. */
  firstReversedDifferenceVisit: number | null;
}

/** Find every reversal from runs of the same algorithm sorted by frame count. */
export function findReversals(runs: PagingRun[]): BeladyReversal[] {
  const sorted = [...runs].sort(
    (leftRun, rightRun) => leftRun.frames - rightRun.frames,
  );
  const reversals: BeladyReversal[] = [];

  for (let runPosition = 0; runPosition < sorted.length - 1; runPosition += 1) {
    const smallerRun = sorted[runPosition];
    const largerRun = sorted[runPosition + 1];
    if (largerRun.stats.faults <= smallerRun.stats.faults) continue;

    let firstDifferenceVisit: number | null = null;
    let firstReversedDifferenceVisit: number | null = null;
    const limit = Math.min(smallerRun.steps.length, largerRun.steps.length);
    for (let visitPosition = 0; visitPosition < limit; visitPosition += 1) {
      const smallerStep = smallerRun.steps[visitPosition];
      const largerStep = largerRun.steps[visitPosition];
      if (
        smallerStep.result !== largerStep.result &&
        firstDifferenceVisit === null
      ) {
        firstDifferenceVisit = smallerStep.visit;
      }
      if (
        smallerStep.result === "hit" &&
        largerStep.result === "fault" &&
        firstReversedDifferenceVisit === null
      ) {
        firstReversedDifferenceVisit = smallerStep.visit;
      }
    }

    reversals.push({
      fromFrames: smallerRun.frames,
      toFrames: largerRun.frames,
      fromFaults: smallerRun.stats.faults,
      toFaults: largerRun.stats.faults,
      firstDifferenceVisit,
      firstReversedDifferenceVisit,
    });
  }
  return reversals;
}

/** Return the first differing visit between two runs. */
export function firstDifferenceVisit(
  firstRun: PagingRun,
  secondRun: PagingRun,
): number | null {
  const limit = Math.min(firstRun.steps.length, secondRun.steps.length);
  for (let visitPosition = 0; visitPosition < limit; visitPosition += 1) {
    if (
      firstRun.steps[visitPosition].result !==
        secondRun.steps[visitPosition].result ||
      firstRun.steps[visitPosition].evictedPage !==
        secondRun.steps[visitPosition].evictedPage
    ) {
      return firstRun.steps[visitPosition].visit;
    }
  }
  return null;
}
