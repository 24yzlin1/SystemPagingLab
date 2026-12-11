/**
 * Clock branch: the second-chance algorithm.
 * Implemented strictly against the group's Clock rule declaration in
 * clockRules.ts.
 */

import type { Step, StepResult } from "../types/paging.js";

/**
 * Build the step-by-step Clock trace.
 * @param sequence Access sequence of non-negative page numbers.
 * @param frames Page-frame count in the range 2-5.
 */
export function simulateClock(sequence: number[], frames: number): Step[] {
  const framesAfter: Array<number | null> = Array(frames).fill(null);
  const refBits: Array<0 | 1> = Array(frames).fill(0);
  let pointer = 0; // Initial pointer P = 0.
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
      // R2 hit: set the reference bit to 1; the pointer does not move.
      result = "hit";
      refBits[residentFrame] = 1;
    } else {
      // Fault.
      result = "fault";
      const emptyFrame = framesAfter.indexOf(null);

      if (emptyFrame >= 0) {
        // R3 fault with an empty frame: load into the lowest-index frame and set
        // the reference bit to 1; the pointer does not move.
        framesAfter[emptyFrame] = page;
        refBits[emptyFrame] = 1;
      } else {
        // R4/R5 fault with every frame full: scan from the pointer.
        for (let scan = 0; scan < 2 * frames; scan += 1) {
          if (refBits[pointer] === 0) {
            // Bit 0: evict, load, set the bit to 1, and advance the pointer.
            evictedPage = framesAfter[pointer];
            framesAfter[pointer] = page;
            refBits[pointer] = 1;
            pointer = (pointer + 1) % frames;
            break;
          } else {
            // Bit 1: clear it and advance the pointer.
            refBits[pointer] = 0;
            pointer = (pointer + 1) % frames;
          }
        }
      }
    }

    steps.push({
      visit: accessPosition + 1,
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
