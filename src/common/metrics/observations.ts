/**
 * Page replacement lab - A6 observation-point generation (Member 1).
 * ---------------------------------------------------------------------------
 * Observation points are organized by "number = visit number in the trace".
 * After a run, key steps are extracted from Step[] (first load into an empty
 * frame, first eviction, first hit) to produce items that map one-to-one to trace
 * columns. Before a run, generic principles are shown with principle numbers
 * instead of visit numbers.
 * Source: the group's 12-step hand-trace table, section 2.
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
  /** Visit number in the trace; null for generic principles. */
  visit: number | null;
  /** Item title. */
  title: string;
  /** Concrete observation text (page numbers and evicted page included). */
  detail: string;
  kind: ObservationKind;
}

/**
 * Generic observation principles shown when there is no run yet; the index is a
 * principle number, not a visit number.
 */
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
 * Build observation points from a step trace. Returns 3-4 items sorted by visit
 * number; the number is the trace column number. An empty sequence returns an
 * empty array (the page shows generic principles instead).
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
