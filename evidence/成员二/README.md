# 成员二 · 交付说明与证据索引

> 责任人：成员二（FIFO + Belady + 实验面板与对比图 + 公共入口），
> 路径以仓库根目录为基准，相对本文件的路径按 `evidence/成员二/` 计算。

---

## 1. 交付清单与证据索引

| 类别       | 文件                                                                             | 说明                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 公共入口   | `../../src/common/algorithms/simulate.ts`                                        | 校验输入 → 按算法分派 → 调 `computeStats` → 组装 `PagingRun`；导出 `simulate` / `simulateAll` / `validateInput` / `runAlgorithm`  |
| FIFO 实现  | `../../src/common/algorithms/fifo.ts`                                            | `simulateFIFO(sequence, frames): Step[]`，只做置换与记录，不另算统计                                                              |
| 反转检测   | `../../src/common/algorithms/belady.ts`                                          | `findReversals` / `firstDifferenceVisit`，识别"多给页框反而缺页更多"的格子                                                        |
| 实验面板   | `../../src/pages/lab/PagingPanel.svelte`                                         | 接收 `algorithm / pageFrameCount / sequence / currentStepIndex`，调 `simulate` 算 `Step[]`，渲染页框图、命中/淘汰提示与历史记录表 |
| 算法页签   | `../../src/pages/lab/FifoPanel.svelte` / `LruPanel.svelte` / `ClockPanel.svelte` | 三个实验页签，各自把算法名传给 `PagingPanel`                                                                                      |
| 页框组件   | `../../src/pages/lab/FrameCell.svelte`                                           | 单个页框格子，普通/命中/装入三态着色，Clock 附引用位与指针；状态区与历史表共用                                                    |
| 对比图组件 | `../../src/pages/compare/CompareChart.svelte`                                    | 页框 2–5 × 三算法共 12 条横条，反转项加文字标记；在对照页接入                                                                     |
| 对照页     | `../../src/pages/compare/CompareTab.svelte`                                      | 按页框 2–5 跑 `simulateAll`，结果交给 `CompareChart.svelte`                                                                       |
| 样式变量   | `../../src/app.css`                                                              | `--hit`、`--chart-1/2/3` 语义色及 `@theme` 注册                                                                                   |
| 表格组件   | `../../src/lib/components/ui/table/`                                             | shadcn-svelte Table，历史记录表使用                                                                                               |
| 个人分析   | `../../individual/何思媚（成员二）个人分析_FIFO与Belady.md`                      | 按"我最初怎么判断 → 亲手推了哪次 → 核验后修正了什么"写                                                                            |
| 证据截图   | `成员二_证据截图1.png`                                                           | 对照页截图：红框标出 FIFO 3 帧 9 次、4 帧 10 次与「反转」标记                                                                     |
| 证据截图   | `成员二_证据截图2.png`                                                           | 实验页截图：红框标出第 5、8、12 次访问在 3 帧与 4 帧下的结果                                                                      |

> LRU 与 Clock 的正式实现位于 `src/common/algorithms/lru.ts` 与 `clock.ts`（成员三提供），由 `simulate.ts` 一并按算法名分派；Clock 规则声明见 `src/common/algorithms/clockRules.ts`。

---

## 2. 接口约定

三个分支统一签名，只返回 `Step[]`，不计算统计、不组装 `PagingRun`：

```ts
simulateFIFO (sequence: number[], frames: number): Step[]
simulateLRU  (sequence: number[], frames: number): Step[]
simulateClock(sequence: number[], frames: number): Step[]
```

`Step` 字段使用 `src/common/types/paging.ts`：`visit / page / result / evictedPage / framesAfter`；Clock 另加 `refBits / pointer`。Clock 实现逐条对照 `src/common/algorithms/clockRules.ts` 的 R1–R7，不改口径。

统一入口 `simulate(sequence, frames, algorithm)` 返回 `PagingRun`，统计由 `src/common/metrics/metrics.ts` 的 `computeStats(steps)` 从同一份 `Step[]` 得出；`simulateAll(sequence, frames)` 用同一序列跑完三种算法，供对照页与导出使用。

---

## 3. 页面接入

实验页的三个页签各自把算法名传给通用面板，页框数、序列、当前步由共享状态 `src/common/stores/paging.svelte.ts` 提供：

```svelte
<script lang="ts">
  import PagingPanel from "./PagingPanel.svelte";

  let {
    pageFrameCount,
    sequence,
    currentStepIndex,
  }: {
    pageFrameCount: number;
    sequence: number[];
    currentStepIndex: number;
  } = $props();
</script>

<PagingPanel algorithm="fifo" {pageFrameCount} {sequence} {currentStepIndex} />
```

`LruPanel` 与 `ClockPanel` 结构相同，只把 `algorithm` 换成 `"lru"` / `"clock"`。`PagingPanel` 内部调 `simulate(sequence, pageFrameCount, algorithm).steps`，按 `currentStepIndex` 定位当前步。

对照页按页框 2–5 跑一遍三算法，结果交给对比组件：

```svelte
<script lang="ts">
  import { simulateAll } from "@/common/algorithms/simulate";
  import CompareChart from "./CompareChart.svelte";

  const runs = $derived.by(() => {
    const results = [];
    for (let frames = 2; frames <= 5; frames += 1) {
      results.push(...simulateAll(paging.sequence, frames));
    }
    return results;
  });
</script>

<CompareChart {runs} />
```

序列与页框数在设置抽屉里修改，播放/单步/重置由底部播放条控制，页面骨架负责整体高度与布局。

---

## 4. 在网页里怎么看

序列 `1,2,3,4,1,2,5,1,2,3,4,5`（12 次访问，符合短例 ≤12），在设置抽屉里填入后：

- **对照页**：页框 2–5 帧与三算法共 12 条横条并列显示，FIFO 与 Clock 的 4 帧行是 10 次、3 帧行是 9 次，4 帧行标有「反转」；LRU 是栈算法，不会出现该标记。
- **实验页**：选 FIFO 页签，在设置抽屉把页框切到 3 帧和 4 帧分别查看，或用底部播放条逐次前进，第 12 次访问时 4 帧累计缺页超过 3 帧。

| 页框数 | 缺页次数 | 缺页率 |
| ------ | -------- | ------ |
| 3 帧   | 9        | 75.00% |
| 4 帧   | 10       | 83.33% |

**反转判定**：4 帧缺页次数（10）大于 3 帧（9），Belady 异常成立；对照页在该行标注「反转」。

**三个关键访问序号**：

| 序号     | 含义                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| 第 5 次  | 首次结果差异：3 帧缺页、4 帧命中，方向正常（多给框更好）                                      |
| 第 8 次  | 首次单步反向差异：3 帧命中、4 帧缺页；累计 4 帧 6 次 < 3 帧 7 次，4 帧仍领先，尚未构成 Belady |
| 第 12 次 | 累计缺页数 4 帧首次超过 3 帧（10 vs 9），Belady 按总数定义在此成立                            |

**结论边界**：上述反转只在本次序列、页框 2–5 范围内观察到，不证明 FIFO 普遍更差，也不证明多给页框一定更少。

上述两页的截图见第 1 节交付清单。

---

## 5. 统计口径（与成员一一致）

- 缺页次数 = `result === "fault"` 的访问次数；
- 缺页率 = 缺页次数 / 访问次数，保留两位小数百分数；
- 统计只由 `computeStats(steps)` 从 Step[] 遍历得出，不另写一套；
- 淘汰次数 = `evictedPage !== null` 的步数，前 3 次装入空框不算淘汰。

本组 3 帧：9 次缺页、6 次淘汰（前 3 次冷启动装入空框不淘汰）。

---

## 6. 边界声明

- 上述反转只在**本次序列、页框 2–5** 范围内观察到；
- 不证明"FIFO 普遍更差"，也不证明"多给页框一定更少"；
- LRU 有栈性质，同输入下不应出现反转（轨迹与解释见成员三交付）；
- Clock 表现依赖本组声明的引用位更新规则（成员一 `02_Clock规则声明.md`）。

---

## 7. 备注

- 统计只由成员一 `computeStats(steps)` 从 `Step[]` 遍历得出，不另写第二套。
- 三算法共用同一序列与页框数，保证可比性。
- 全部计算在浏览器本地完成，不联网、不上传访问序列与结果。

---

## 8. 交付与接入小结

- FIFO、Belady、公共入口分别位于 `src/common/algorithms/` 下的 `fifo.ts`、`belady.ts`、`simulate.ts`；LRU 与 Clock 实现同目录，由成员三提供。
- 实验页三个算法页签通过 `src/pages/lab/PagingPanel.svelte` 渲染，序列与页框数取共享状态，播放与单步由底部播放条控制。
- 对照页 `src/pages/compare/CompareTab.svelte` 按页框 2–5 跑 `simulateAll`，结果交给 `CompareChart.svelte`。
- 接口签名与页面接法见本文件第 2、3 节。
