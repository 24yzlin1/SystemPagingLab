/**
 * Clock 分支：第二次机会算法。
 * 严格对照 evidence/成员一/02_Clock规则声明.md 与 clock-rules.ts 实现。
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * Clock 逐步轨迹。
 * @param sequence 访问序列（非负整数）
 * @param frames 页框数（2–5）
 */
export function simulateClock(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  const refBits: Array<0 | 1> = Array(frames).fill(0);
  let pointer = 0; // 初始指针 P = 0
  const steps: Step[] = [];

  for (let i = 0; i < sequence.length; i += 1) {
    const page = sequence[i];
    let result: StepResult;
    let evictedPage: number | null = null;

    const residentFrame = framesAfter.indexOf(page);

    if (residentFrame >= 0) {
      // R2 命中：引用位置 1，指针不动
      result = "hit";
      refBits[residentFrame] = 1;
    } else {
      // 缺页
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);

      if (emptyFrame >= 0) {
        // R3 缺页有空框：装入最小空框，引用位置 1，指针不动
        framesAfter[emptyFrame] = page;
        refBits[emptyFrame] = 1;
      } else {
        // R4/R5 缺页无空框：循环扫描
        for (let scan = 0; scan < 2 * frames; scan += 1) {
          if (refBits[pointer] === 0) {
            // 找到 0：淘汰、装入、置 1、指针后移
            evictedPage = framesAfter[pointer];
            framesAfter[pointer] = page;
            refBits[pointer] = 1;
            pointer = (pointer + 1) % frames;
            break;
          } else {
            // 找到 1：清 0，指针后移
            refBits[pointer] = 0;
            pointer = (pointer + 1) % frames;
          }
        }
      }
    }

    steps.push({
      visit: i + 1,
      page,
      result,
      evictedPage,
      framesAfter: [...framesAfter],
      refBits: [...refBits],
      pointer,
    });
  }

  return steps;
}
