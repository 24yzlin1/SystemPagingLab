/** Belady 反转检测：从同序列、不同页框数的运行结果中找出 faults(F+1) > faults(F) 的情况。 */

import type { PagingRun } from "../types/paging.js";

export interface BeladyReversal {
  /** 较小页框数。 */
  fromFrames: number;
  /** 较大页框数。 */
  toFrames: number;
  /** 较小页框数下的缺页次数。 */
  fromFaults: number;
  /** 较大页框数下的缺页次数。 */
  toFaults: number;
  /** 首次结果差异序号（1-based），方向可能仍是正常的。 */
  firstDifferenceVisit: number | null;
  /** 首次小框命中、大框缺页的序号，即反转出现的时刻。 */
  firstReversedDifferenceVisit: number | null;
}

/** 从按页框数升序排列的同一算法 runs 中找出全部反转。 */
export function findReversals(runs: PagingRun[]): BeladyReversal[] {
  const sorted = [...runs].sort((a, b) => a.frames - b.frames);
  const reversals: BeladyReversal[] = [];

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const small = sorted[i];
    const large = sorted[i + 1];
    if (large.stats.faults <= small.stats.faults) continue;

    let firstDifferenceVisit: number | null = null;
    let firstReversedDifferenceVisit: number | null = null;
    const limit = Math.min(small.steps.length, large.steps.length);
    for (let v = 0; v < limit; v += 1) {
      const a = small.steps[v];
      const b = large.steps[v];
      if (a.result !== b.result && firstDifferenceVisit === null) {
        firstDifferenceVisit = a.visit;
      }
      if (
        a.result === "hit" &&
        b.result === "fault" &&
        firstReversedDifferenceVisit === null
      ) {
        firstReversedDifferenceVisit = a.visit;
      }
    }

    reversals.push({
      fromFrames: small.frames,
      toFrames: large.frames,
      fromFaults: small.stats.faults,
      toFaults: large.stats.faults,
      firstDifferenceVisit,
      firstReversedDifferenceVisit,
    });
  }
  return reversals;
}

/** 返回两次运行首次出现差异的访问序号。 */
export function firstDifferenceVisit(
  a: PagingRun,
  b: PagingRun,
): number | null {
  const limit = Math.min(a.steps.length, b.steps.length);
  for (let i = 0; i < limit; i += 1) {
    if (
      a.steps[i].result !== b.steps[i].result ||
      a.steps[i].evictedPage !== b.steps[i].evictedPage
    ) {
      return a.steps[i].visit;
    }
  }
  return null;
}
