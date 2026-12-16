#!/usr/bin/env node
/**
 * 成员一证据工具 · FIFO / LRU 声明规则参考推演器
 * ---------------------------------------------------------------------------
 * 用途：按本组声明的 FIFO / LRU 规则离线复算 12 步短例的逐步轨迹，用于：
 *       1) 核对成员一的 12 步人工推演表（tools/verify_hand_table.js）；
 *       2) 为成员四的交叉复核提供可复核的规则基线（需注明工具来源）。
 *
 * 注意：本文件是**证据核对工具**，不是小组演示程序的正式算法实现；
 *       正式实现以成员二/三提交的 src/common 代码为准。
 *       Clock 规则由成员一另行声明（02_Clock规则声明.md），其逐步轨迹由成员三实现，
 *       不在本工具与成员一的手推证据范围内。
 *
 * 规则口径：
 *   - 页框初始为空，页框编号 0..F-1；
 *   - 命中：页框内容不变；FIFO 装入队列不变，LRU 命中页移到最近端；
 *   - 缺页且存在空页框：装入编号最小的空页框，不产生淘汰；
 *   - 缺页且无空页框：FIFO 淘汰最早装入页；LRU 淘汰最久未使用页；
 *   - 页框替换沿用被淘汰页所在的页框位置；“访问后页框”按页框编号数组输出，空页框记 null。
 * ---------------------------------------------------------------------------
 * 用法：
 *   node reference_trace.js                       # 12 步例、帧 3/4、FIFO/LRU 摘要
 *   node reference_trace.js --json               # 输出完整 JSON
 *   node reference_trace.js --seq 1,2,3 --frames 3 --algo fifo --json
 */

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TWELVE_STEP_SEQUENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

/**
 * @typedef {"fifo" | "lru"} Algorithm
 * @typedef {"hit" | "fault"} StepResult
 * @typedef {{
 *   visit: number, page: number, result: StepResult, evictedPage: number | null,
 *   framesAfter: (number | null)[], faultCountSoFar: number,
 *   queue?: number[], recency?: number[]
 * }} StepRecord
 * @typedef {{ accesses: number, hits: number, faults: number, evictions: number,
 *   faultRate: number, hitRate: number, faultRatePercent: string, hitRatePercent: string }} Stats
 * @typedef {{ algorithm: Algorithm, frames: number, sequence: number[], steps: StepRecord[], stats: Stats }} Trace
 */

/** 解析 "1,2,3" 形式的序列；返回非负整数数组。 */
export function parseSequence(raw) {
  const parts = String(raw)
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (parts.length === 0) {
    throw new Error("访问序列为空");
  }
  return parts.map((s) => {
    if (!/^\d+$/.test(s)) {
      throw new Error(`非法页号：${s}（只允许非负整数）`);
    }
    return Number(s);
  });
}

/** 解析 "--frames 3,4"；返回 2–5 的整数数组（本题实验范围）。 */
export function parseFrames(raw) {
  const list = String(raw)
    .split(/[,，\s]+/)
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
  for (const f of list) {
    if (!Number.isInteger(f) || f < 2 || f > 5) {
      throw new Error(`非法页框数：${f}（题目范围 2–5）`);
    }
  }
  return list;
}

/** 统计五个指标。缺页率分母为访问次数；缺页率保留两位小数百分数。 */
export function computeStats(steps) {
  const accesses = steps.length;
  const hits = steps.filter((s) => s.result === "hit").length;
  const faults = accesses - hits;
  const evictions = steps.filter((s) => s.evictedPage !== null).length;
  const faultRate = accesses === 0 ? 0 : faults / accesses;
  const hitRate = accesses === 0 ? 0 : hits / accesses;
  return {
    accesses,
    hits,
    faults,
    evictions,
    faultRate: Number(faultRate.toFixed(4)),
    hitRate: Number(hitRate.toFixed(4)),
    faultRatePercent: `${(faultRate * 100).toFixed(2)}%`,
    hitRatePercent: `${(hitRate * 100).toFixed(2)}%`,
  };
}

/**
 * FIFO：顺序淘汰最早装入的页。命中不改变装载队列。
 * @param {number[]} sequence
 * @param {number} frames
 * @returns {Trace}
 */
export function simulateFIFO(sequence, frames) {
  const framePages = Array(frames).fill(null);
  const queue = [];
  return runTrace(
    sequence,
    frames,
    "fifo",
    (page) => {
      const resident = framePages.indexOf(page);
      if (resident >= 0) {
        return { result: "hit", evictedPage: null };
      }
      const free = framePages.indexOf(null);
      if (free >= 0) {
        framePages[free] = page;
        queue.push(page);
        return { result: "fault", evictedPage: null };
      }
      const victimPage = queue.shift();
      const victimFrame = framePages.indexOf(victimPage);
      framePages[victimFrame] = page;
      queue.push(page);
      return { result: "fault", evictedPage: victimPage };
    },
    () => ({ queue: [...queue], framesAfter: [...framePages] }),
  );
}

/**
 * LRU：淘汰最久未使用页。命中页移到“最近使用”端。
 * @param {number[]} sequence
 * @param {number} frames
 * @returns {Trace}
 */
export function simulateLRU(sequence, frames) {
  const framePages = Array(frames).fill(null);
  /** @type {number[]} 最久 → 最近 */
  const recency = [];
  return runTrace(
    sequence,
    frames,
    "lru",
    (page) => {
      const resident = framePages.indexOf(page);
      if (resident >= 0) {
        const at = recency.indexOf(page);
        recency.splice(at, 1);
        recency.push(page);
        return { result: "hit", evictedPage: null };
      }
      const free = framePages.indexOf(null);
      if (free >= 0) {
        framePages[free] = page;
        recency.push(page);
        return { result: "fault", evictedPage: null };
      }
      const victimPage = recency.shift();
      const victimFrame = framePages.indexOf(victimPage);
      framePages[victimFrame] = page;
      recency.push(page);
      return { result: "fault", evictedPage: victimPage };
    },
    () => ({ recency: [...recency], framesAfter: [...framePages] }),
  );
}

/**
 * 公共驱动：逐步访问、累计缺页次数并记录页框快照。
 * @param {number[]} sequence
 * @param {number} frames
 * @param {Algorithm} algorithm
 * @param {(page: number) => { result: StepResult, evictedPage: number | null }} access
 * @param {() => { framesAfter: (number | null)[], queue?: number[], recency?: number[] }} snapshot
 * @returns {Trace}
 */
function runTrace(sequence, frames, algorithm, access, snapshot) {
  /** @type {StepRecord[]} */
  const steps = [];
  let faultCount = 0;
  for (let i = 0; i < sequence.length; i++) {
    const outcome = access(sequence[i]);
    if (outcome.result === "fault") {
      faultCount += 1;
    }
    steps.push({
      visit: i + 1,
      page: sequence[i],
      result: outcome.result,
      evictedPage: outcome.evictedPage,
      ...snapshot(),
      faultCountSoFar: faultCount,
    });
  }
  return {
    algorithm,
    frames,
    sequence: [...sequence],
    steps,
    stats: computeStats(steps),
  };
}

/** 按算法名推演。 @param {Algorithm} algorithm */
export function simulate(algorithm, sequence, frames) {
  if (algorithm === "fifo") {
    return simulateFIFO(sequence, frames);
  }
  if (algorithm === "lru") {
    return simulateLRU(sequence, frames);
  }
  throw new Error(`未知算法：${algorithm}（本工具只覆盖 FIFO / LRU）`);
}

/** 摘要表（12 步例，帧 3/4）。 */
function printSummary() {
  console.log("12 步例：", TWELVE_STEP_SEQUENCE.join(", "));
  console.log("");
  const header = ["算法", "页框数", "命中", "缺页", "淘汰", "缺页率"];
  const rows = [];
  for (const algorithm of ["fifo", "lru"]) {
    for (const frames of [3, 4]) {
      const trace = simulate(algorithm, TWELVE_STEP_SEQUENCE, frames);
      rows.push([
        algorithm,
        String(frames),
        String(trace.stats.hits),
        String(trace.stats.faults),
        String(trace.stats.evictions),
        trace.stats.faultRatePercent,
      ]);
    }
  }
  const widths = header.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => r[i].length)),
  );
  const line = (cells) => cells.map((c, i) => c.padEnd(widths[i])).join("  ");
  console.log(line(header));
  console.log(widths.map((w) => "-".repeat(w)).join("  "));
  for (const row of rows) {
    console.log(line(row));
  }
  console.log("");
  console.log("Belady 对照（FIFO 3 帧 vs 4 帧）：9 → 10（增加，异常成立）");
  console.log("LRU 同一输入 3 帧 vs 4 帧：10 → 8（减少，符合栈性质）");
}

function main(argv) {
  /** @type {Record<string, string | true>} */
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
      args[key] = next;
      i += 1;
    } else {
      args[key] = true;
    }
  }

  if (args.json || args.seq || args.frames || args.algo || args.out) {
    const sequence = parseSequence(args.seq ?? TWELVE_STEP_SEQUENCE.join(","));
    const framesList = parseFrames(args.frames ?? "3,4");
    const algorithms = String(args.algo ?? "fifo,lru")
      .split(/[,，\s]+/)
      .filter(Boolean)
      .map((a) => {
        if (!["fifo", "lru"].includes(a)) {
          throw new Error(`未知算法：${a}（本工具只覆盖 FIFO / LRU）`);
        }
        return a;
      });
    /** @type {Record<string, Record<string, Trace>>} */
    const traces = {};
    for (const algorithm of algorithms) {
      traces[algorithm] = {};
      for (const frames of framesList) {
        traces[algorithm][String(frames)] = simulate(
          algorithm,
          sequence,
          frames,
        );
      }
    }
    const payload = { sequence, frames: framesList, algorithms, traces };
    const text = JSON.stringify(payload, null, 2);
    if (args.out && typeof args.out === "string") {
      writeFileSync(args.out, text, "utf8");
      console.log(`已写入 ${args.out}`);
    } else {
      console.log(text);
    }
    return;
  }

  printSummary();
}

// 仅在直接执行本文件时运行 CLI（被 verify_hand_table.js import 时不运行）。
const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(
      `[reference_trace] ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  }
}
