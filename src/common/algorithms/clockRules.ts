/**
 * Page replacement lab - Clock rule declaration (Member 1: single source of
 * truth).
 * ---------------------------------------------------------------------------
 * The assignment requires explicit Clock rules for the initial pointer,
 * reference-bit updates on load/hit, and pointer movement. This file turns the
 * declaration into renderable data shared by page A5, the README, the report, and
 * Member 3's implementation.
 * Source: the group's Clock rule declaration in the evidence folder.
 * Changing this file changes the group's Clock definition: notify Member 3
 * (implementation) and Member 4 (recalculation).
 */

import type { PagingAlgorithm } from "../types/paging.js";

/** State constants the implementation must use. */
export const CLOCK_STATE = {
  /** Frame indices start at 0. */
  firstFrameIndex: 0,
  /** Initial pointer position: frame 0. */
  initialPointer: 0,
  /** Initial reference bit: all zeros. */
  initialRefBit: 0,
  /** Reference bit when a page is loaded: 1 (just accessed). */
  loadedRefBit: 1,
  /** Reference bit on a hit: 1 (unchanged if already 1). */
  hitRefBit: 1,
  /** Whether a hit moves the pointer: no. */
  movePointerOnHit: false,
  /** Empty-frame allocation: the lowest-index empty frame. */
  allocate: "lowest-index-empty-frame",
  /** Pointer after replacement: the frame after the evicted one. */
  pointerAfterReplacement: "next-frame",
} as const;

export interface ClockRule {
  id: string;
  title: string;
  statement: string;
}

/** R1-R7: rule statements referenced by page A5 and the README. */
export const CLOCK_RULES: ClockRule[] = [
  {
    id: "R1",
    title: "初始状态",
    statement:
      "页框全部为空，引用位全为 0，指针 P 指向 0 号页框（P = 0）。页框数变化或重置时回到本状态。",
  },
  {
    id: "R2",
    title: "命中",
    statement:
      "访问页已驻留：页框内容不变，命中页引用位置 1，指针 P 不移动，本次记为命中。",
  },
  {
    id: "R3",
    title: "缺页且存在空页框",
    statement:
      "装入编号最小的空页框，新页引用位置 1，指针 P 不移动，本次记为缺页（装入空框），不发生淘汰。",
  },
  {
    id: "R4",
    title: "缺页且页框已满：循环扫描",
    statement:
      "从 P 开始按页框编号递增扫描：引用位为 0 ⇒ 淘汰该页框中的页、装入访问页、引用位置 1，指针移到被淘汰页框的下一个页框；引用位为 1 ⇒ 清 0（第二次机会）并后移指针，继续扫描。",
  },
  {
    id: "R5",
    title: "引用位全 1 的边界",
    statement:
      "若一轮扫描走完 F 个页框仍未遇到 0（全 1），则扫描过程中已全部清 0；继续扫描，必在下一个被检查的页框淘汰该页。禁止跳过「先清位、再淘汰」。",
  },
  {
    id: "R6",
    title: "每步输出快照",
    statement:
      "每次访问结束后输出页框内容、引用位数组与指针位置；三个字段统一取「本次访问结束后」的快照。",
  },
  {
    id: "R7",
    title: "指针移动的唯一时机",
    statement:
      "指针只在缺页置换扫描中移动；命中与装入空框都不移动指针。置换成功后指针停在淘汰页框的下一位。",
  },
];

/** Pseudocode for page A5 / slides. */
export const CLOCK_PSEUDO_CODE = `frames = [null]*F; refBits = [0]*F; P = 0
for page in sequence:
    if page in frames:            # 命中
        refBits[index(page)] = 1
        record(hit, evicted=null)
        continue
    free = frames.indexOf(null)
    if free != -1:                # 缺页，有空框
        frames[free] = page
        refBits[free] = 1
        record(fault, evicted=null)
        continue
    for _ in range(2*F):          # 缺页且满框
        if refBits[P] == 0:
            victim = frames[P]
            frames[P] = page
            refBits[P] = 1
            P = (P + 1) % F
            record(fault, evicted=victim)
            break
        refBits[P] = 0            # 第二次机会
        P = (P + 1) % F`;

/**
 * Common definition differences: why the rules must be declared.
 * The same Clock name produces different numbers under different conventions;
 * the report must state which definition it uses.
 */
export const CLOCK_RULE_DIFFERENCES: Array<{
  point: string;
  alternatives: string;
  chosen: string;
  reason: string;
}> = [
  {
    point: "指针初值",
    alternatives: "0 号框 / 1 号框 / 第一个空框",
    chosen: "P = 0 号框",
    reason: "页框从 0 编号，最自然的第一格",
  },
  {
    point: "装入时引用位",
    alternatives: "置 1 / 置 0",
    chosen: "置 1",
    reason: "页面刚被访问过",
  },
  {
    point: "命中时引用位",
    alternatives: "置 1 / 保持原值",
    chosen: "置 1（已为 1 则不变）",
    reason: "与「最近访问过」一致",
  },
  {
    point: "命中是否移动指针",
    alternatives: "移动 / 不移动",
    chosen: "不移动",
    reason: "指针只在扫描中移动，便于逐格核对",
  },
  {
    point: "空页框分配",
    alternatives: "任意空框 / 指针所指空框 / 最小号空框",
    chosen: "最小号空框",
    reason: "结果确定，便于人工核对",
  },
  {
    point: "置换后指针",
    alternatives: "指向被淘汰框 / 指向下一个框",
    chosen: "指向下一个框",
    reason: "与「下一个被检查页框」语义自洽",
  },
  {
    point: "全 1 处理",
    alternatives: "直接淘汰第一个框 / 全部清零后再扫描",
    chosen: "先全部清零、再扫描淘汰",
    reason: "与「第二次机会」规则一致，不留歧义",
  },
  {
    point: "引用位输出时机",
    alternatives: "扫描中 / 访问结束后",
    chosen: "每次访问结束后快照",
    reason: "与轨迹逐格核对口径一致",
  },
];

/** Checklist for Member 3 after implementation. */
export const CLOCK_IMPLEMENTATION_CHECKLIST: string[] = [
  "初始指针为 0 号页框，初始引用位全 0，页面显示与声明一致",
  "装入空页框时引用位置 1、指针不动",
  "命中时引用位置 1、指针不动",
  "缺页且满框时从指针位置开始扫描：1→清 0，0→淘汰并置 1",
  "置换成功后指针 = 被淘汰页框的下一个页框",
  "引用位全 1 时先全部清零、再淘汰（F=3 第 4 次访问、F=4 第 7 次访问可核对）",
  "每一步轨迹都输出引用位数组与指针，且与页框格子同宽对齐",
  "页框数或序列变化后重置指针与引用位",
  "实现代码与本声明 R1–R7 逐条对应，差异记录写进报告",
];

/** One-line Clock summary for the README / footer. */
export const CLOCK_RULE_SUMMARY =
  "页框初始为空、引用位全 0、指针 P=0；装入与命中均置引用位 1；缺页满框时从 P 循环扫描，1→清 0、0→淘汰并置 1；指针只在扫描中移动，置换后停在淘汰页框的下一位；全 1 时先全部清 0 再扫描淘汰。";

/** Whether the algorithm uses reference bits and a pointer (page A5 annotations). */
export function usesClockState(
  algorithm: PagingAlgorithm,
): algorithm is "clock" {
  return algorithm === "clock";
}
