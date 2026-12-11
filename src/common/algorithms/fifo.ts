/**
 * FIFO 分支：按装入顺序维护队列，满框时淘汰最早装入的页。
 * 命中不改变队列；新页装入最小编号空框；只产出 Step[]。
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * FIFO 逐步轨迹。
 * @param sequence 访问序列（非负整数）
 * @param frames 页框数（2–5）
 */
export function simulateFIFO(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  /** 装入队列，首元素为最早装入的页。 */
  const queue: number[] = [];
  const steps: Step[] = [];

  for (let i = 0; i < sequence.length; i += 1) {
    const page = sequence[i];
    let result: StepResult;
    let evictedPage: number | null = null;

    const residentFrame = framesAfter.indexOf(page);
    if (residentFrame >= 0) {
      // 命中不改队列
      result = "hit";
    } else {
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);
      if (emptyFrame >= 0) {
        // 装入最小编号空框
        framesAfter[emptyFrame] = page;
        queue.push(page);
      } else {
        // 满框：淘汰队首，在它原来的位置装入新页
        evictedPage = queue.shift() ?? null;
        const victimFrame = framesAfter.indexOf(evictedPage);
        framesAfter[victimFrame] = page;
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

  return steps;
}
