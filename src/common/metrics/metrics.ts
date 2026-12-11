/**
 * 页面置换实验 · 指标定义与统计（成员一：模型与指标）
 * ---------------------------------------------------------------------------
 * 五个指标的唯一口径：命中、缺页、淘汰、缺页次数、缺页率。
 * 页面 A2 指标卡、导出 JSON、报告核对表都从这里取定义与计算结果。
 * 口径依据：evidence/成员一/01_模型与指标口径.md 第 2–5 节。
 */

import type {
  PagingAlgorithm,
  PagingRun,
  PagingStats,
  Step,
} from "../types/paging.js";
import { ALGORITHM_LABELS } from "../types/paging.js";

/** 指标的业务定义（静态内容，不随运行变化）。 */
export interface MetricDefinition {
  id: "hit" | "fault" | "eviction" | "faultCount" | "faultRate";
  /** 展示名。 */
  name: string;
  /** 逐次标记 / 汇总指标。 */
  kind: "逐次标记" | "汇总指标";
  /** 一句话定义。 */
  summary: string;
  /** 判定规则。 */
  rule: string;
  /** 公式（若有）。 */
  formula?: string;
  /** 对应轨迹标记的 Badge 语义。 */
  badgeVariant?: "secondary" | "destructive" | "outline";
  badgeLabel?: string;
  /** 在 Step / Stats 中对应的字段。 */
  recordField: string;
}

/**
 * 五个指标的定义。页面 A2 逐条渲染；核对报告时与轨迹标记一一对应。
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

/** 指标关系与核对判据（M1–M8），页面 A6 人工核对栏与报告可直接引用。 */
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

/** 保留两位小数的百分数。 */
export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(2)}%`;
}

/**
 * 只遍历 Step[] 计算五个指标。
 * 统计口径：缺页率分母为访问次数；空序列缺页率/命中率均为 0。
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
 * 校验一条运行结果是否满足指标关系 M1–M6，返回违反项（空数组 = 通过）。
 * 用于导出 JSON 前的断言，避免把不自洽的数据当作证据。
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

/** 导出 JSON 的固定结构（成员五 C3 导出区使用）。 */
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
 * 构造导出 JSON。序列、页框数、三算法结果与生成时间由调用方组装；
 * 本函数只负责单次运行的结构与算法标签，不生成假数据。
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
