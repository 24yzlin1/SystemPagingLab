/**
 * FIFO branch: keep the load order in a queue and evict the earliest loaded page
 * when every frame is full. Hits leave the queue unchanged; a new page goes into
 * the lowest-index empty frame; the function only returns Step[].
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * Build the step-by-step FIFO trace.
 * @param sequence Access sequence of non-negative page numbers.
 * @param frames Page-frame count in the range 2-5.
 */
export function simulateFIFO(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  /** Load queue; the first element is the earliest loaded page. */
  const queue: number[] = [];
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
      // A hit leaves the load queue unchanged.
      result = "hit";
    } else {
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);
      if (emptyFrame >= 0) {
        // Load into the lowest-index empty frame.
        framesAfter[emptyFrame] = page;
        queue.push(page);
      } else {
        // All frames are full: evict the queue head and reuse its frame.
        evictedPage = queue.shift() ?? null;
        const victimFrame = framesAfter.indexOf(evictedPage);
        framesAfter[victimFrame] = page;
        queue.push(page);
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
