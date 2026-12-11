/**
 * LRU 分支：按最近使用顺序维护，满框时淘汰最久未使用的页。
 * 命中时把该页移到最近使用端；新页装入最小编号空框；只产出 Step[]。
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * LRU 逐步轨迹。
 * @param sequence 访问序列（非负整数）
 * @param frames 页框数（2–5）
 */
export function simulateLRU(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  /** 最近使用队列，首元素为最久未使用（LRU），尾元素为最近使用（MRU）。 */
  const recentlyUsed: number[] = [];
  const steps: Step[] = [];

  for (let i = 0; i < sequence.length; i += 1) {
    const page = sequence[i];
    let result: StepResult;
    let evictedPage: number | null = null;

    const residentFrame = framesAfter.indexOf(page);
    if (residentFrame >= 0) {
      // 命中：更新最近使用队列
      result = "hit";
      const idx = recentlyUsed.indexOf(page);
      if (idx >= 0) {
        recentlyUsed.splice(idx, 1);
        recentlyUsed.push(page);
      }
    } else {
      // 缺页
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);
      if (emptyFrame >= 0) {
        // 有空框
        framesAfter[emptyFrame] = page;
        recentlyUsed.push(page);
      } else {
        // 满框：淘汰最久未使用的（队首）
        evictedPage = recentlyUsed.shift() ?? null;
        const victimFrame = framesAfter.indexOf(evictedPage);
        framesAfter[victimFrame] = page;
        recentlyUsed.push(page);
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
