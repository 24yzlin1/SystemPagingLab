/**
 * LRU branch: maintain recency order and evict the least recently used page when
 * every frame is full. A hit moves the page to the most-recent end; a new page
 * goes into the lowest-index empty frame; the function only returns Step[].
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * Build the step-by-step LRU trace.
 * @param sequence Access sequence of non-negative page numbers.
 * @param frames Page-frame count in the range 2-5.
 */
export function simulateLRU(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  /** Recency queue: head = least recently used, tail = most recently used. */
  const recentlyUsed: number[] = [];
  const steps: Step[] = [];

  for (
    let accessPosition = 0;
    accessPosition < sequence.length;
    accessPosition += 1
  ) {
    const page = sequence[accessPosition];
    let result: StepResult;
    let evictedPage: number | null = null;

    const residentFrame = framesAfter.indexOf(page);
    if (residentFrame >= 0) {
      // Hit: refresh the recency queue.
      result = "hit";
      const recentPosition = recentlyUsed.indexOf(page);
      if (recentPosition >= 0) {
        recentlyUsed.splice(recentPosition, 1);
        recentlyUsed.push(page);
      }
    } else {
      // Fault.
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);
      if (emptyFrame >= 0) {
        // An empty frame is available.
        framesAfter[emptyFrame] = page;
        recentlyUsed.push(page);
      } else {
        // All frames are full: evict the least recently used (queue head).
        evictedPage = recentlyUsed.shift() ?? null;
        const victimFrame = framesAfter.indexOf(evictedPage);
        framesAfter[victimFrame] = page;
        recentlyUsed.push(page);
      }
    }

    steps.push({
      visit: accessPosition + 1,
      page,
      result,
      evictedPage,
      framesAfter: [...framesAfter],
    });
  }

  return steps;
}
