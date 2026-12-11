/**
 * Page replacement lab - metric definitions and statistics (Member 1).
 * ---------------------------------------------------------------------------
 * Single source of truth for five metrics: hit, fault, eviction, fault count, and
 * fault rate. The page A2 metric card, exported JSON, and the report check table
 * all read definitions and results from this module.
 * Source: the group's model and metric definitions in the evidence folder,
 * sections 2-5.
 */

import type {
  PagingAlgorithm,
  PagingRun,
  PagingStats,
  Step,
} from "../types/paging.js";
import { ALGORITHM_LABELS } from "../types/paging.js";

/** Business definition of a metric (static; does not change at runtime). */
export interface MetricDefinition {
  id: "hit" | "fault" | "eviction" | "faultCount" | "faultRate";
  /** Display name. */
  name: string;
  /** Per-visit marker or aggregate metric. */
  kind: "逐次标记" | "汇总指标";
  /** One-sentence definition. */
  summary: string;
  /** Decision rule. */
  rule: string;
  /** Formula when applicable. */
  formula?: string;
  /** Badge semantics for the matching trace marker. */
  badgeVariant?: "secondary" | "destructive" | "outline";
  badgeLabel?: string;
  /** Field in Step / Stats that stores the value. */
  recordField: string;
}

/**
 * The five metric definitions. Page A2 renders them; the check table maps each
 * one to a trace marker.
 */
export const METRIC_DEFINITIONS: MetricDefinition[] = [
  {
    id: "hit",
    name: "命中（Hit）",
    kind: "逐次标记",
    summary: "访问页号已存在于某个页框中，无需装入新页。",
    rule: "访问前页号在页框内容集合内 ⇒ 本次访问是命中；页框内容不变，缺页次数不增加，不产生淘汰。",
    badgeVariant: "secondary",
    badgeLabel: "命中",
    recordField: 'Step.result = "hit"，Step.evictedPage = null',
  },
  {
    id: "fault",
    name: "缺页（Page Fault）",
    kind: "逐次标记",
    summary: "访问页号不在任何页框中，必须把该页装入。",
    rule: "访问前页号不在页框内容集合内 ⇒ 本次访问是缺页。缺页不一定淘汰：页框未满时直接装入空页框。",
    badgeVariant: "destructive",
    badgeLabel: "缺页",
    recordField: 'Step.result = "fault"',
  },
  {
    id: "eviction",
    name: "淘汰（Eviction）",
    kind: "逐次标记",
    summary: "缺页且全部页框已被占用时，按算法规则移出一个驻留页。",
    rule: "本次缺页且访问前页框已满 ⇒ 必须发生且仅发生一次淘汰；淘汰页不能等于当前访问页。",
    badgeVariant: "outline",
    badgeLabel: "淘汰 #页号",
    recordField:
      "Step.evictedPage（页号）/ 淘汰次数 = evictedPage 非 null 的步数",
  },
  {
    id: "faultCount",
    name: "缺页次数（Fault Count）",
    kind: "汇总指标",
    summary: "一条序列中 result = fault 的访问次数。",
    rule: "缺页次数 = 访问次数 − 命中次数 = 装入空页框次数 + 淘汰次数。",
    formula: "faults = accesses − hits",
    recordField: "Stats.faults",
  },
  {
    id: "faultRate",
    name: "缺页率（Fault Rate）",
    kind: "汇总指标",
    summary: "缺页次数占访问次数的比例，衡量访问中有多少需要装入页面。",
    rule: "分母是本序列访问次数；仅在相同序列、相同页框数下可直接比较；保留两位小数百分数。",
    formula: "faultRate = faults / accesses × 100%",
    recordField: "Stats.faultRate / Stats.faultRatePercent",
  },
];

/** Metric relations and check criteria (M1-M8) for the A6 manual check column. */
export const METRIC_INVARIANTS: Array<{
  id: string;
  statement: string;
  usage: string;
}> = [
  {
    id: "M1",
    statement: "命中次数 + 缺页次数 = 访问次数",
    usage: "检查统计漏计/重复计",
  },
  {
    id: "M2",
    statement: "命中率 + 缺页率 = 100%",
    usage: "检查百分比舍入自洽",
  },
  {
    id: "M3",
    statement: "淘汰次数 ≤ 缺页次数 ≤ 访问次数",
    usage: "检查淘汰标记误加到命中步",
  },
  {
    id: "M4",
    statement: "缺页次数 = 装入空页框次数 + 淘汰次数",
    usage: "区分缺页与淘汰",
  },
  {
    id: "M5",
    statement: "每次访问恰有一个结果：命中或缺页",
    usage: "禁止既命中又淘汰",
  },
  {
    id: "M6",
    statement: "淘汰页 ≠ 当前访问页，且访问前驻留、访问后离开",
    usage: "检查置换是否真的发生",
  },
  {
    id: "M7",
    statement: "同序列同页框数下三算法共享同一访问序列",
    usage: "保证对照实验可比",
  },
  {
    id: "M8",
    statement: "冷启动缺页不当作算法缺陷",
    usage: "避免误读空页框初始状态",
  },
];

/** Format a rate as a percentage with two decimal places. */
export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(2)}%`;
}

/**
 * Compute the five metrics from Step[] only.
 * Fault-rate denominator is the access count; an empty sequence yields 0.
 */
export function computeStats(steps: Step[]): PagingStats {
  const accesses = steps.length;
  const hits = steps.filter((step) => step.result === "hit").length;
  const faults = accesses - hits;
  const evictions = steps.filter((step) => step.evictedPage !== null).length;
  const faultRate = accesses === 0 ? 0 : faults / accesses;
  const hitRate = accesses === 0 ? 0 : hits / accesses;
  return {
    accesses,
    hits,
    faults,
    evictions,
    faultRate: Number(faultRate.toFixed(4)),
    hitRate: Number(hitRate.toFixed(4)),
    faultRatePercent: formatPercent(faultRate),
    hitRatePercent: formatPercent(hitRate),
  };
}

/**
 * Validate a run against M1-M6 and return the violated items (empty = pass).
 * Used as an assertion before exporting JSON so inconsistent data is not treated
 * as evidence.
 */
export function validateRun(run: PagingRun): string[] {
  const problems: string[] = [];
  const { steps, stats } = run;
  if (steps.length === 0) {
    problems.push("序列为空：不存在可校验的运行结果。");
    return problems;
  }
  const faultSteps = steps.filter((step) => step.result === "fault").length;
  const hitSteps = steps.filter((step) => step.result === "hit").length;
  const evictionSteps = steps.filter(
    (step) => step.evictedPage !== null,
  ).length;
  const loadedIntoEmptySteps = steps.filter(
    (step) => step.result === "fault" && step.evictedPage === null,
  ).length;

  if (hitSteps + faultSteps !== steps.length) {
    problems.push("M1 不成立：命中次数 + 缺页次数 ≠ 访问次数。");
  }
  if (
    stats.faults !== faultSteps ||
    stats.hits !== hitSteps ||
    stats.evictions !== evictionSteps
  ) {
    problems.push("Stats 与逐步记录不一致：统计必须只遍历 Step[] 得出。");
  }
  if (evictionSteps > faultSteps) {
    problems.push("M3 不成立：淘汰次数大于缺页次数。");
  }
  if (faultSteps !== loadedIntoEmptySteps + evictionSteps) {
    problems.push("M4 不成立：缺页次数 ≠ 装入空页框次数 + 淘汰次数。");
  }
  if (Math.abs(stats.faultRate + stats.hitRate - 1) > 0.0002) {
    problems.push("M2 不成立：命中率 + 缺页率 ≠ 100%。");
  }
  for (const step of steps) {
    if (step.result === "hit" && step.evictedPage !== null) {
      problems.push(`M5/M6 不成立：第 ${step.visit} 次访问命中却发生淘汰。`);
    }
    if (step.evictedPage !== null) {
      if (step.evictedPage === step.page) {
        problems.push(
          `M6 不成立：第 ${step.visit} 次访问淘汰页等于当前访问页。`,
        );
      }
      if (step.framesAfter.includes(step.evictedPage)) {
        problems.push(`M6 不成立：第 ${step.visit} 次访问后淘汰页仍在页框中。`);
      }
    }
    if (!step.framesAfter.includes(step.page)) {
      problems.push(`第 ${step.visit} 次访问后，访问页 ${step.page} 未驻留。`);
    }
  }
  return problems;
}

/** Fixed JSON structure for the export section (Member 5 C3). */
export interface RunExportPayload {
  schema: "os-paging-lab/run-export/v1";
  generatedAt: string;
  sequence: number[];
  frames: number;
  algorithm: PagingAlgorithm;
  algorithmLabel: string;
  steps: Step[];
  stats: PagingStats;
}

/**
 * Build the export JSON. The caller assembles the sequence, frame count,
 * algorithm results, and timestamp; this function only structures one run and
 * does not generate fake data.
 */
export function buildRunExport(
  run: PagingRun,
  generatedAt = new Date().toISOString(),
): RunExportPayload {
  return {
    schema: "os-paging-lab/run-export/v1",
    generatedAt,
    sequence: run.sequence,
    frames: run.frames,
    algorithm: run.algorithm,
    algorithmLabel: ALGORITHM_LABELS[run.algorithm],
    steps: run.steps,
    stats: run.stats,
  };
}
