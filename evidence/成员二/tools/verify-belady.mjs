#!/usr/bin/env node
/**
 * FIFO Belady 自测：同一序列在 3 帧 / 4 帧下各跑一次，核对缺页次数并把结果写入 JSON。
 * 运行：node evidence/成员二/tools/verify-belady.mjs
 * 输出：evidence/成员二/data/belady_fifo_runs.json
 * 用纯 JS 实现与 fifo.ts 相同的规则，便于无 TS 环境下直接执行。
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../data/belady_fifo_runs.json");

const SEQUENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const EXPECTED = { 3: 9, 4: 10 };

/** FIFO 逐步轨迹，规则与 fifo.ts 一致。 */
function simulateFIFO(sequence, frames) {
  const framesAfter = Array(frames).fill(null);
  const queue = [];
  const steps = [];
  for (let i = 0; i < sequence.length; i += 1) {
    const page = sequence[i];
    let result = "hit";
    let evictedPage = null;
    if (framesAfter.indexOf(page) >= 0) {
      result = "hit";
    } else {
      result = "fault";
      const empty = framesAfter.indexOf(null);
      if (empty >= 0) {
        framesAfter[empty] = page;
        queue.push(page);
      } else {
        evictedPage = queue.shift() ?? null;
        framesAfter[framesAfter.indexOf(evictedPage)] = page;
        queue.push(page);
      }
    }
    steps.push({
      visit: i + 1,
      page,
      result,
      evictedPage,
      framesAfter: [...framesAfter],
    });
  }
  const accesses = steps.length;
  const hits = steps.filter((s) => s.result === "hit").length;
  const faults = accesses - hits;
  const evictions = steps.filter((s) => s.evictedPage !== null).length;
  return {
    algorithm: "fifo",
    frames,
    sequence: [...sequence],
    steps,
    stats: {
      accesses,
      hits,
      faults,
      evictions,
      faultRate: Number((faults / accesses).toFixed(4)),
      faultRatePercent: `${((faults / accesses) * 100).toFixed(2)}%`,
    },
  };
}

const run3 = simulateFIFO(SEQUENCE, 3);
const run4 = simulateFIFO(SEQUENCE, 4);

let firstDifferenceVisit = null;
let firstReversedDifferenceVisit = null;
for (let i = 0; i < SEQUENCE.length; i += 1) {
  const small = run3.steps[i];
  const large = run4.steps[i];
  if (small.result !== large.result && firstDifferenceVisit === null) {
    firstDifferenceVisit = small.visit;
  }
  // 反向差异：小框命中而大框缺页，即反转出现的那一步
  if (
    small.result === "hit" &&
    large.result === "fault" &&
    firstReversedDifferenceVisit === null
  ) {
    firstReversedDifferenceVisit = small.visit;
  }
}

// 累计缺页首次出现 4 帧多于 3 帧的访问序号
let cumulativeCrossoverVisit = null;
let faults3 = 0;
let faults4 = 0;
for (let i = 0; i < SEQUENCE.length; i += 1) {
  if (run3.steps[i].result === "fault") faults3 += 1;
  if (run4.steps[i].result === "fault") faults4 += 1;
  if (faults4 > faults3 && cumulativeCrossoverVisit === null) {
    cumulativeCrossoverVisit = run3.steps[i].visit;
  }
}

const payload = {
  schema: "os-paging-lab/member2-belady/v1",
  generatedAt: new Date().toISOString(),
  note: "FIFO Belady 双页框数对照，本组程序实跑，规则与 src/common/algorithms/fifo.ts 一致。",
  sequence: SEQUENCE,
  algorithm: "fifo",
  runs: [run3, run4],
  expected: EXPECTED,
  reversal: {
    fromFrames: 3,
    toFrames: 4,
    fromFaults: run3.stats.faults,
    toFaults: run4.stats.faults,
    confirmed: run4.stats.faults > run3.stats.faults,
    firstDifferenceVisit,
    firstReversedDifferenceVisit,
    cumulativeCrossoverVisit,
  },
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(payload, null, 2) + "\n", "utf8");

console.log("=== 成员二 · FIFO Belady 自测 ===");
console.log(`序列: ${SEQUENCE.join(",")}`);
console.log(`3 帧: ${run3.stats.faults} 次缺页（期望 ${EXPECTED[3]}）`);
console.log(`4 帧: ${run4.stats.faults} 次缺页（期望 ${EXPECTED[4]}）`);
console.log(`反转确认: ${payload.reversal.confirmed ? "PASS" : "FAIL"}`);
console.log(
  `首次结果差异: 第 ${firstDifferenceVisit} 次访问（3 帧缺页、4 帧命中，方向正常）`,
);
console.log(
  `首次反向差异: 第 ${firstReversedDifferenceVisit} 次访问（3 帧命中、4 帧缺页，累计 4 帧仍领先）`,
);
console.log(
  `累计缺页反超: 第 ${cumulativeCrossoverVisit} 次访问（4 帧累计首次超过 3 帧）`,
);
console.log(`原始 JSON 已写入: ${OUT}`);

if (run3.stats.faults !== EXPECTED[3] || run4.stats.faults !== EXPECTED[4]) {
  process.exitCode = 1;
}
