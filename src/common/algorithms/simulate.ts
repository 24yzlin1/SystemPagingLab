/**
 * 统一模拟入口：校验输入、按算法分派、调用 computeStats 算统计并组装 PagingRun。
 * 三个算法分支均返回 Step[]，实现分别在 fifo.ts / lru.ts / clock.ts。
 * 数据类型见 types.ts，统计口径见 metrics.ts。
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

/** 返回问题描述，空数组表示校验通过。 */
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
  for (let i = 0; i < sequence.length; i += 1) {
    const page = sequence[i];
    if (!Number.isInteger(page) || page < 0) {
      problems.push(`第 ${i + 1} 个页号非法：${page}（只允许非负整数）。`);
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

/** 按算法名分派到对应分支。 */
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

/** 运行一次模拟并返回 PagingRun，统计由 computeStats 从同一份 Step[] 算出。 */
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

/** 用同一序列和页框数跑完三种算法，供对照与导出使用。 */
export function simulateAll(sequence: number[], frames: number): PagingRun[] {
  return PAGING_ALGORITHMS.map((algorithm) =>
    simulate(sequence, frames, algorithm),
  );
}
