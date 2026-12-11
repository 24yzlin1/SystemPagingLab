import { simulateLRU } from "../algorithms/lru.js";
import { simulateClock } from "../algorithms/clock.js";

const sequence = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
const frames = 3;

console.log("=== LRU 运行结果 ===");
console.log(simulateLRU(sequence, frames));

console.log("=== Clock 运行结果 ===");
console.log(simulateClock(sequence, frames));

// Print fault counts directly so they can be checked in the terminal.
const lruFaults = simulateLRU(sequence, frames).filter(
  (step) => step.result === "fault",
).length;
const clockFaults = simulateClock(sequence, frames).filter(
  (step) => step.result === "fault",
).length;

console.log(`LRU 缺页次数: ${lruFaults}`);
console.log(`Clock 缺页次数: ${clockFaults}`);
