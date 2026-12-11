/**
 * 页面置换实验 · 数据契约（成员一：模型与指标）
 * ---------------------------------------------------------------------------
 * 三算法统一实现 `simulate(序列, 页框数, 算法) → Step[]`，UI 只按 Step 渲染；
 * 统计只由 `metrics.computeStats` 遍历 Step 得出，避免「轨迹一套、统计另一套」。
 * 口径依据：evidence/成员一/01_模型与指标口径.md 第 5 节。
 */

/** 三种页面置换算法。 */
export type PagingAlgorithm = "fifo" | "lru" | "clock";

/** 单次访问的结果：命中或未命中（缺页）。 */
export type StepResult = "hit" | "fault";

/**
 * 单步轨迹。字段与 `Step` 数据契约严格一致：
 * 每次访问输出访问页、命中/缺页、淘汰页、访问后页框；Clock 另列引用位与指针。
 */
export interface Step {
  /** 1-based 访问序号，与轨迹列号一致。 */
  visit: number;
  /** 本次访问的页号（非负整数，允许重复）。 */
  page: number;
  /** 命中或缺页。 */
  result: StepResult;
  /** 淘汰页号；本步未发生淘汰时为 null。 */
  evictedPage: number | null;
  /** 访问后的页框快照，按页框编号 0..F-1，空页框为 null。 */
  framesAfter: Array<number | null>;
  /** 仅 Clock：访问后各页框的引用位（0/1）。 */
  refBits?: Array<0 | 1>;
  /** 仅 Clock：访问后指针位置（下一个被检查的页框编号）。 */
  pointer?: number;
}

/** 五个指标的汇总结果。 */
export interface PagingStats {
  /** 访问次数（= 序列长度）。 */
  accesses: number;
  /** 命中次数。 */
  hits: number;
  /** 缺页次数。 */
  faults: number;
  /** 淘汰次数（≤ 缺页次数）。 */
  evictions: number;
  /** 缺页率，0–1 小数；展示用 faultRatePercent。 */
  faultRate: number;
  /** 命中率，0–1 小数。 */
  hitRate: number;
  /** 保留两位小数的百分数，如 "83.33%"。 */
  faultRatePercent: string;
  /** 保留两位小数的百分数，如 "16.67%"。 */
  hitRatePercent: string;
}

/** 一次完整运行的结果（导出 JSON 与对照区的数据单位）。 */
export interface PagingRun {
  algorithm: PagingAlgorithm;
  /** 页框数 F（2–5）。 */
  frames: number;
  /** 访问序列（页号数组）。 */
  sequence: number[];
  /** 逐步轨迹。 */
  steps: Step[];
  /** 汇总指标。 */
  stats: PagingStats;
}

/** 算法展示名。 */
export const ALGORITHM_LABELS: Record<PagingAlgorithm, string> = {
  fifo: "FIFO",
  lru: "LRU",
  clock: "Clock",
};

/** 算法遍历顺序（对照区与 Tabs 固定顺序）。 */
export const PAGING_ALGORITHMS: PagingAlgorithm[] = ["fifo", "lru", "clock"];

/** 本题实验范围：页框 2–5，序列不超过 30 次访问。 */
export const EXPERIMENT_LIMITS = {
  minFrames: 2,
  maxFrames: 5,
  maxSequenceLength: 30,
  /** 人工推演短例不超过 12 次访问。 */
  maxHandTraceLength: 12,
} as const;

/** 模型假设（页面 A2 指标口径卡的静态内容）。 */
export interface ModelAssumption {
  id: string;
  title: string;
  detail: string;
}

/** 任务书背景下本组声明使用的模型假设，报告与页面共用。 */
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
