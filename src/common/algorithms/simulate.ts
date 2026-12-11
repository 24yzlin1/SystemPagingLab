/**
 * Unified simulation entry: validate input, dispatch by algorithm, compute stats
 * with computeStats, and assemble a PagingRun. Every branch returns Step[]; the
 * implementations live in fifo.ts / lru.ts / clock.ts. Data contracts are in
 * types.ts, metric definitions in metrics.ts.
 */

import {
  EXPERIMENT_LIMITS,
  PAGING_ALGORITHMS,
  type PagingAlgorithm,
  type PagingRun,
  type Step,
} from "../types/paging.js";
import { computeStats } from "../metrics/metrics.js";
import { simulateFIFO } from "./fifo.js";
import { simulateLRU } from "./lru.js";
import { simulateClock } from "./clock.js";

/** Return problem descriptions; an empty array means validation passed. */
export function validateInput(
  sequence: number[],
  frames: number,
  algorithm?: PagingAlgorithm,
): string[] {
  const problems: string[] = [];

  if (!Array.isArray(sequence)) {
    problems.push("访问序列必须是数组。");
    return problems;
  }
  if (sequence.length === 0) {
    problems.push("访问序列为空：请至少输入一个页号。");
  }
  if (sequence.length > EXPERIMENT_LIMITS.maxSequenceLength) {
    problems.push(
      `访问序列过长：最多 ${EXPERIMENT_LIMITS.maxSequenceLength} 次访问，当前 ${sequence.length} 次。`,
    );
  }
  for (
    let sequencePosition = 0;
    sequencePosition < sequence.length;
    sequencePosition += 1
  ) {
    const page = sequence[sequencePosition];
    if (!Number.isInteger(page) || page < 0) {
      problems.push(
        `第 ${sequencePosition + 1} 个页号非法：${page}（只允许非负整数）。`,
      );
    }
  }
  if (!Number.isInteger(frames)) {
    problems.push(`页框数必须是整数，当前 ${frames}。`);
  } else if (
    frames < EXPERIMENT_LIMITS.minFrames ||
    frames > EXPERIMENT_LIMITS.maxFrames
  ) {
    problems.push(
      `页框数超出范围：允许 ${EXPERIMENT_LIMITS.minFrames}–${EXPERIMENT_LIMITS.maxFrames}，当前 ${frames}。`,
    );
  }
  if (algorithm !== undefined && !PAGING_ALGORITHMS.includes(algorithm)) {
    problems.push(`未知算法：${algorithm}。`);
  }
  return problems;
}

/** Dispatch to the algorithm branch by name. */
export function runAlgorithm(
  sequence: number[],
  frames: number,
  algorithm: PagingAlgorithm,
): Step[] {
  switch (algorithm) {
    case "fifo":
      return simulateFIFO(sequence, frames);
    case "lru":
      return simulateLRU(sequence, frames);
    case "clock":
      return simulateClock(sequence, frames);
  }
}

/**
 * Run one simulation and return a PagingRun; stats are derived from the same
 * Step[] via computeStats.
 */
export function simulate(
  sequence: number[],
  frames: number,
  algorithm: PagingAlgorithm,
): PagingRun {
  const problems = validateInput(sequence, frames, algorithm);
  if (problems.length > 0) {
    throw new Error(`输入校验失败：${problems.join(" ")}`);
  }
  const steps = runAlgorithm(sequence, frames, algorithm);
  return {
    algorithm,
    frames,
    sequence: [...sequence],
    steps,
    stats: computeStats(steps),
  };
}

/** Run all three algorithms on the same sequence and frame count. */
export function simulateAll(sequence: number[], frames: number): PagingRun[] {
  return PAGING_ALGORITHMS.map((algorithm) =>
    simulate(sequence, frames, algorithm),
  );
}
