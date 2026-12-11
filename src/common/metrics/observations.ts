/**
 * 页面置换实验 · A6「观察要点」生成（成员一）
 * ---------------------------------------------------------------------------
 * 观察要点按「编号 = 轨迹区访问序号」组织：运行后从 Step[] 中找出关键步
 * （首次装入空框、首次淘汰、首次命中），生成可逐格对照的观察项。
 * 未运行时展示通用观察原则（编号为原则序号，不与访问序号混用）。
 * 口径依据：evidence/成员一/03_12步手推表.md 第 2 节手推方法。
 */

import { computeStats } from "./metrics.js";
import {
  ALGORITHM_LABELS,
  type PagingAlgorithm,
  type Step,
} from "../types/paging.js";

export type ObservationKind =
  "cold-fault" | "fault-no-evict" | "first-hit" | "first-eviction" | "summary";

export interface ObservationPoint {
  id: string;
  /** 对应轨迹区访问序号；通用原则为 null。 */
  visit: number | null;
  /** 条目标题。 */
  title: string;
  /** 具体观察内容（含本步实际页号/淘汰页）。 */
  detail: string;
  kind: ObservationKind;
}

/** 通用观察原则：未运行或没有结果时展示，编号为原则序号而不是访问序号。 */
export const GENERAL_OBSERVATIONS: ObservationPoint[] = [
  {
    id: "G1",
    visit: null,
    title: "冷启动缺页不是算法缺陷",
    detail:
      "页框初始为空：序列开头若访问新页，必然缺页。核对页框从空变为装入，且未发生淘汰。",
    kind: "cold-fault",
  },
  {
    id: "G2",
    visit: null,
    title: "命中：页框内容不变",
    detail:
      "访问页已在页框中 ⇒ 命中；核对本步页框数组与上一步完全相同、淘汰页为「—」。",
    kind: "first-hit",
  },
  {
    id: "G3",
    visit: null,
    title: "缺页 ≠ 淘汰",
    detail: "缺页但仍有空页框 ⇒ 只装入、不淘汰：缺页次数 +1，淘汰次数不变。",
    kind: "fault-no-evict",
  },
  {
    id: "G4",
    visit: null,
    title: "淘汰页必须「访问前在、访问后不在」",
    detail:
      "缺页且页框已满 ⇒ 恰好一次淘汰；核对淘汰页访问前驻留、访问后离开，且不等于当前访问页。",
    kind: "first-eviction",
  },
  {
    id: "G5",
    visit: null,
    title: "比较必须同输入",
    detail:
      "三算法对照时序列与页框数必须相同；页框数变化后从第 1 次访问重新核对，不能沿用上一步状态。",
    kind: "summary",
  },
];

/**
 * 从逐步轨迹生成观察要点。返回按访问序号升序的 3–4 条，编号即轨迹列号。
 * 序列为空时返回空数组（页面显示通用原则）。
 */
export function buildObservations(
  steps: Step[],
  algorithm: PagingAlgorithm,
): ObservationPoint[] {
  if (steps.length === 0) {
    return [];
  }
  const algorithmLabel = ALGORITHM_LABELS[algorithm];
  const points: ObservationPoint[] = [];

  const firstEmptyLoad = steps.find(
    (step) => step.result === "fault" && step.evictedPage === null,
  );
  if (firstEmptyLoad) {
    points.push({
      id: "cold-fault",
      visit: firstEmptyLoad.visit,
      title: "首次缺页：冷启动装入空页框",
      detail: `第 ${firstEmptyLoad.visit} 次访问页 ${firstEmptyLoad.page}：页框有空位，直接装入，不产生淘汰；缺页次数 +1、淘汰次数不变。`,
      kind: "cold-fault",
    });
  }

  const firstEviction = steps.find((step) => step.evictedPage !== null);
  if (firstEviction) {
    const evictionRule =
      algorithm === "fifo"
        ? "FIFO 淘汰最早装入的页"
        : algorithm === "lru"
          ? "LRU 淘汰最久未使用的页"
          : "Clock 从指针处扫描，淘汰第一个引用位为 0 的页框";
    points.push({
      id: "first-eviction",
      visit: firstEviction.visit,
      title: `首次淘汰：核对 ${algorithmLabel} 的淘汰决策`,
      detail: `第 ${firstEviction.visit} 次访问页 ${firstEviction.page}，淘汰页 ${firstEviction.evictedPage}（${evictionRule}）；核对淘汰页访问前驻留、访问后离开，且 ≠ 当前访问页。`,
      kind: "first-eviction",
    });
  }

  const firstHit = steps.find((step) => step.result === "hit");
  if (firstHit) {
    points.push({
      id: "first-hit",
      visit: firstHit.visit,
      title: "首次命中：页框内容不变",
      detail: `第 ${firstHit.visit} 次访问页 ${firstHit.page}：已在页框中，页框数组与上一步相同、无淘汰；缺页次数不增加。`,
      kind: "first-hit",
    });
  }

  const stats = computeStats(steps);
  points.push({
    id: "summary",
    visit: steps[steps.length - 1].visit,
    title: `本序列小结（${algorithmLabel}）`,
    detail: `共 ${stats.accesses} 次访问：命中 ${stats.hits} 次、缺页 ${stats.faults} 次、淘汰 ${stats.evictions} 次，缺页率 ${stats.faultRatePercent}。指标关系核对：命中 + 缺页 = 访问次数，淘汰 ≤ 缺页。`,
    kind: "summary",
  });

  return points.sort((left, right) => (left.visit ?? 0) - (right.visit ?? 0));
}
