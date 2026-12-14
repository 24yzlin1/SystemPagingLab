import { EXPERIMENT_LIMITS } from "../types/paging.js";

export interface ExperimentCase {
  id: string;
  label: string;
  description: string;
  sequence: number[];
}

export const PRESET_CASES: ExperimentCase[] = [
  {
    id: "cyclic",
    label: "循环",
    description: "四页反复循环，观察工作集能否装入页框。",
    sequence: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
  },
  {
    id: "locality",
    label: "局部集中",
    description: "热页 1、2 反复访问，夹杂冷页 3、4，观察最近使用信息的作用。",
    sequence: [1, 2, 3, 1, 2, 1, 2, 4, 1, 2, 1, 2],
  },
  {
    id: "scan",
    label: "局部夹杂一次性扫描",
    description:
      "先访问页 1、2、3，再在热页 1、2 之间插入页 4–6 的一次性扫描。",
    sequence: [1, 2, 3, 1, 2, 4, 5, 6, 1, 2, 1, 2],
  },
];

export const BELADY_CASE: ExperimentCase = {
  id: "belady",
  label: "Belady 短例",
  description: "经典 12 步反例：比较 3、4 页框下的缺页次数与逐步差异。",
  sequence: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5],
};

export const EXPERIMENT_CASES = [...PRESET_CASES, BELADY_CASE];

export function findExperimentCase(
  sequence: number[],
): ExperimentCase | undefined {
  return EXPERIMENT_CASES.find(
    (item) =>
      item.sequence.length === sequence.length &&
      item.sequence.every((page, index) => page === sequence[index]),
  );
}

export function parseSequence(text: string): {
  sequence: number[];
  error: string | null;
} {
  const tokens = text
    .trim()
    .split(",")
    .map((token) => token.trim());
  if (!text.trim()) {
    return { sequence: [], error: "请至少输入一个页号。" };
  }
  if (tokens.some((token) => !/^\d+$/.test(token))) {
    return { sequence: [], error: "请用英文逗号分隔非负整数，不可留空项。" };
  }
  if (tokens.length > EXPERIMENT_LIMITS.maxSequenceLength) {
    return { sequence: [], error: "访问序列最多允许 30 次访问。" };
  }
  const sequence = tokens.map(Number);
  if (sequence.some((page) => !Number.isSafeInteger(page))) {
    return { sequence: [], error: "页号超出可精确表示的整数范围。" };
  }
  return { sequence, error: null };
}
