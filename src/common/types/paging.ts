/**
 * Page replacement lab - data contracts (Member 1: model and metrics).
 * ---------------------------------------------------------------------------
 * All three algorithms expose `simulate(sequence, frames, algorithm) -> Step[]`;
 * the UI renders only from Step. Statistics are computed solely by
 * `metrics.computeStats` walking the same Step[] so there is no separate trace
 * and statistics path.
 * Source: the group's model and metric definitions in the evidence folder,
 * section 5.
 */

/** The three page-replacement algorithms. */
export type PagingAlgorithm = "fifo" | "lru" | "clock";

/** Result of one access: hit or miss (page fault). */
export type StepResult = "hit" | "fault";

/**
 * One step of the trace. Fields match the Step data contract exactly: every
 * access reports the accessed page, hit/fault, evicted page, and the frame
 * snapshot after the access; Clock also reports reference bits and the pointer.
 */
export interface Step {
  /** 1-based visit number, identical to the trace column number. */
  visit: number;
  /** Accessed page number (non-negative integer, repeats allowed). */
  page: number;
  /** Hit or fault. */
  result: StepResult;
  /** Evicted page number; null when no eviction happened in this step. */
  evictedPage: number | null;
  /** Frame snapshot after the access, indexed 0..F-1; empty frames are null. */
  framesAfter: Array<number | null>;
  /** Clock only: reference bit of each frame after the access (0/1). */
  refBits?: Array<0 | 1>;
  /** Clock only: pointer position after the access (next frame to inspect). */
  pointer?: number;
}

/** Aggregated result for the five metrics. */
export interface PagingStats {
  /** Access count (= sequence length). */
  accesses: number;
  /** Hit count. */
  hits: number;
  /** Fault count. */
  faults: number;
  /** Eviction count (<= fault count). */
  evictions: number;
  /** Fault rate as a 0-1 fraction; use faultRatePercent for display. */
  faultRate: number;
  /** Hit rate as a 0-1 fraction. */
  hitRate: number;
  /** Percentage with two decimal places, e.g. "83.33%". */
  faultRatePercent: string;
  /** Percentage with two decimal places, e.g. "16.67%". */
  hitRatePercent: string;
}

/** Result of one complete run (the unit for JSON export and the compare tab). */
export interface PagingRun {
  algorithm: PagingAlgorithm;
  /** Frame count F (2-5). */
  frames: number;
  /** Access sequence (page numbers). */
  sequence: number[];
  /** Step-by-step trace. */
  steps: Step[];
  /** Aggregated metrics. */
  stats: PagingStats;
}

/** Display names for the algorithms. */
export const ALGORITHM_LABELS: Record<PagingAlgorithm, string> = {
  fifo: "FIFO",
  lru: "LRU",
  clock: "Clock",
};

/** Fixed traversal order for the compare tab and tabs. */
export const PAGING_ALGORITHMS: PagingAlgorithm[] = ["fifo", "lru", "clock"];

/** Experiment bounds: 2-5 frames, at most 30 accesses. */
export const EXPERIMENT_LIMITS = {
  minFrames: 2,
  maxFrames: 5,
  maxSequenceLength: 30,
  /** Hand-derived short examples have at most 12 accesses. */
  maxHandTraceLength: 12,
} as const;

/** Model assumption displayed statically on page A2. */
export interface ModelAssumption {
  id: string;
  title: string;
  detail: string;
}

/** Model assumptions declared by the group for the assignment and report. */
export const MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: "single-process",
    title: "单进程、单道程序",
    detail: "页框只被当前进程使用，不讨论并发、共享页与进程切换。",
  },
  {
    id: "empty-frames",
    title: "页框初始为空",
    detail: "序列开头的缺页是冷启动缺页，不作为算法优劣的依据。",
  },
  {
    id: "page-numbers",
    title: "页号为非负整数",
    detail: "允许重复页号；0 只是合法页号之一，不表示空或无效。",
  },
  {
    id: "frame-range",
    title: "页框数 2–5、序列 ≤ 30 次",
    detail: "人工推演短例不超过 12 次访问；比较时三算法共用同一输入。",
  },
  {
    id: "cost-ignored",
    title: "不计入置换开销",
    detail: "只统计命中、缺页、淘汰次数与缺页率，不建模磁盘 I/O 与写回。",
  },
  {
    id: "local-only",
    title: "全部本地计算",
    detail: "浏览器内完成，不联网、不上传访问序列与结果。",
  },
];
