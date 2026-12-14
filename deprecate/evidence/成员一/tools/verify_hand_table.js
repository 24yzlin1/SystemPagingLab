#!/usr/bin/env node
/**
 * 成员一证据工具 · 12 步手推表逐格核对器
 * ---------------------------------------------------------------------------
 * 用途：读取 data/hand_traces.json（成员一人工推演记录的机器可读版本），
 *       按 03_12步手推表.md 第 2 节声明的 FIFO / LRU 规则独立复算，逐格比对：
 *         - 每次访问：访问序号 / 访问页 / 命中或缺页 / 淘汰页 / 访问后页框 / 累计缺页次数
 *         - FIFO 的装入队列、LRU 的最近使用顺序
 *         - 五个指标：命中次数、缺页次数、淘汰次数、缺页率、命中率
 *       并检查必须成立的结构性不变量（见 checkInvariants）。
 *
 * 结论如何写进证据：控制台输出 PASS/FAIL 与不一致明细；退出码 0=PASS，1=FAIL。
 * 说明：本核对器与推演器共用同一套“声明规则”实现，属于规则一致性自检；
 *       任务书要求的第三方交叉复核由成员四使用正式程序的原始输出完成。
 * ---------------------------------------------------------------------------
 * 用法：node evidence/成员一/tools/verify_hand_table.js [jsonPath]
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { simulate } from "./reference_trace.js";

const here = dirname(fileURLToPath(import.meta.url));
const defaultPath = resolve(here, "../data/hand_traces.json");
const handPath = process.argv[2]
  ? resolve(process.cwd(), process.argv[2])
  : defaultPath;

const hand = JSON.parse(readFileSync(handPath, "utf8"));
const sequence = hand.meta.sequence;

let failures = 0;
let checks = 0;

/** @param {boolean} condition @param {string} message */
function expect(condition, message) {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.log(`  ✗ ${message}`);
  }
}

/** @param {unknown} actual @param {unknown} expected @param {string} label */
function expectDeepEqual(actual, expected, label) {
  checks += 1;
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    failures += 1;
    console.log(`  ✗ ${label}\n      手推记录: ${a}\n      规则复算: ${b}`);
  }
}

const STAT_KEYS = [
  "accesses",
  "hits",
  "faults",
  "evictions",
  "faultRate",
  "hitRate",
  "faultRatePercent",
  "hitRatePercent",
];

console.log(`手推记录：${handPath}`);
console.log(`12 步序列：${sequence.join(", ")}`);
console.log("");

for (const [algorithm, byFrames] of Object.entries(hand.traces)) {
  for (const [framesKey, recorded] of Object.entries(byFrames)) {
    const frames = Number(framesKey);
    const reference = simulate(algorithm, sequence, frames);
    const label = `${algorithm.toUpperCase()} · ${frames} 帧`;

    // 1) 指标逐项
    for (const key of STAT_KEYS) {
      expectDeepEqual(
        recorded.stats[key],
        reference.stats[key],
        `${label} · 指标 ${key}`,
      );
    }

    // 2) 步数
    expectDeepEqual(
      recorded.steps.length,
      reference.steps.length,
      `${label} · 步数`,
    );

    // 3) 逐格
    const checksBefore = checks;
    const stepCount = Math.min(recorded.steps.length, reference.steps.length);
    for (let i = 0; i < stepCount; i++) {
      const a = recorded.steps[i];
      const b = reference.steps[i];
      const previous = i === 0 ? null : recorded.steps[i - 1];
      const stepLabel = `${label} · 第 ${i + 1} 次访问（页 ${b.page}）`;
      for (const key of [
        "visit",
        "page",
        "result",
        "evictedPage",
        "framesAfter",
        "faultCountSoFar",
      ]) {
        expectDeepEqual(a[key], b[key], `${stepLabel} · ${key}`);
      }
      for (const extraKey of ["queue", "recency"]) {
        if (a[extraKey] !== undefined || b[extraKey] !== undefined) {
          expectDeepEqual(
            a[extraKey],
            b[extraKey],
            `${stepLabel} · ${extraKey}`,
          );
        }
      }
      checkInvariants(a, previous, sequence, frames, stepLabel);
    }

    // 4) 统计与逐步记录的一致性（防止手推表内部自相矛盾）
    const faultSteps = recorded.steps.filter(
      (s) => s.result === "fault",
    ).length;
    const hitSteps = recorded.steps.filter((s) => s.result === "hit").length;
    const evictionSteps = recorded.steps.filter(
      (s) => s.evictedPage !== null,
    ).length;
    expectDeepEqual(
      faultSteps,
      recorded.stats.faults,
      `${label} · 缺页次数与逐步记录一致`,
    );
    expectDeepEqual(
      hitSteps,
      recorded.stats.hits,
      `${label} · 命中次数与逐步记录一致`,
    );
    expectDeepEqual(
      evictionSteps,
      recorded.stats.evictions,
      `${label} · 淘汰次数与逐步记录一致`,
    );

    console.log(
      `${label}：按声明规则复算 ${reference.stats.faults} 次缺页 / ${reference.stats.evictions} 次淘汰 · 本表核对 ${checks - checksBefore} 项`,
    );
  }
}

/** 结构性不变量：即使记录被改动，也必须满足这些页置换基本性质。 */
function checkInvariants(step, previous, seq, frames, label) {
  expect(step.page === seq[step.visit - 1], `${label} · 访问页与序列一致`);

  if (step.result === "hit") {
    expect(step.evictedPage === null, `${label} · 命中不得发生淘汰`);
    expect(step.framesAfter.includes(step.page), `${label} · 命中页必须驻留`);
  } else {
    expect(step.framesAfter.includes(step.page), `${label} · 缺页页必须已装入`);
    if (step.evictedPage !== null) {
      expect(
        step.evictedPage !== step.page,
        `${label} · 淘汰页不能是当前访问页`,
      );
      expect(
        !step.framesAfter.includes(step.evictedPage),
        `${label} · 淘汰页必须离开页框`,
      );
    }
    if (previous !== null) {
      expect(
        step.evictedPage === null ||
          previous.framesAfter.includes(step.evictedPage),
        `${label} · 淘汰页必须此前驻留`,
      );
    }
  }

  expect(step.framesAfter.length === frames, `${label} · 页框数组长度`);
  expect(
    step.framesAfter.every((p) => p === null || Number.isInteger(p)),
    `${label} · 页框内容必须是页号或 null`,
  );
  const resident = step.framesAfter.filter((p) => p !== null);
  expect(
    new Set(resident).size === resident.length,
    `${label} · 页框内页号不得重复`,
  );

  const expectedFaults =
    (previous === null ? 0 : previous.faultCountSoFar) +
    (step.result === "fault" ? 1 : 0);
  expect(
    step.faultCountSoFar === expectedFaults,
    `${label} · 累计缺页次数应为 ${expectedFaults}，记录为 ${step.faultCountSoFar}`,
  );
}

console.log("");
console.log(`核对项：${checks}，失败：${failures}`);
if (failures === 0) {
  console.log("PASS：手推记录与声明规则的逐格复算完全一致。");
} else {
  console.log("FAIL：存在不一致，请按上面的明细修正手推记录或规则声明。");
  process.exitCode = 1;
}
