/**
 * 页面置换实验 · Clock 规则声明（成员一：规则唯一口径）
 * ---------------------------------------------------------------------------
 * 任务书要求写清 Clock 的初始指针、装入/命中引用位更新、指针移动规则；
 * 本文件把声明结构化为可渲染数据，供页面 A5、README、报告与成员三实现共用。
 * 口径依据：evidence/成员一/02_Clock规则声明.md。
 * 修改本文件 = 修改本组 Clock 口径：必须同步通知成员三（实现）与成员四（复算）。
 */

import type { PagingAlgorithm } from "../types/paging.js";

/** 声明的状态常量：成员三实现时必须使用这些值。 */
export const CLOCK_STATE = {
  /** 页框编号从 0 开始。 */
  firstFrameIndex: 0,
  /** 初始指针位置：0 号页框。 */
  initialPointer: 0,
  /** 初始引用位：全 0。 */
  initialRefBit: 0,
  /** 装入页框时引用位：1（页面刚被访问过）。 */
  loadedRefBit: 1,
  /** 命中时引用位：1（已为 1 则不变）。 */
  hitRefBit: 1,
  /** 命中时指针是否移动：不移动。 */
  movePointerOnHit: false,
  /** 空页框分配：编号最小的空页框。 */
  allocate: "lowest-index-empty-frame",
  /** 置换后指针：被淘汰页框的下一个页框。 */
  pointerAfterReplacement: "next-frame",
} as const;

export interface ClockRule {
  id: string;
  title: string;
  statement: string;
}

/** R1–R7：规则声明正文（页面 A5 与 README 引用）。 */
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

/** 伪代码（页面 A5 / PPT 展示用）。 */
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
 * 常见口径差异：为什么必须声明。
 * 同一名字的 Clock 在不同写法下数字会不同，报告必须写明「按本组声明口径」。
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

/** 成员三实现后的核对清单。 */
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

/** Clock 规则声明的一句话摘要（README / 页脚引用）。 */
export const CLOCK_RULE_SUMMARY =
  "页框初始为空、引用位全 0、指针 P=0；装入与命中均置引用位 1；缺页满框时从 P 循环扫描，1→清 0、0→淘汰并置 1；指针只在扫描中移动，置换后停在淘汰页框的下一位；全 1 时先全部清 0 再扫描淘汰。";

/** 算法是否使用引用位/指针（页面 A5 差异标注使用）。 */
export function usesClockState(
  algorithm: PagingAlgorithm,
): algorithm is "clock" {
  return algorithm === "clock";
}
