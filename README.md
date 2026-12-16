# 页面置换实验 (SystemPagingLab)

在浏览器里逐步推演 **FIFO / LRU / Clock** 三种页面置换算法：选一组访问序列，设定页框数，逐次查看命中、缺页与淘汰，再把三种算法放到同一张对照图里比较缺页次数。

![介绍、实验、对照三个 Tab 的界面](./splash.png)

左：介绍 Tab；中：实验 Tab (FIFO)；右：对照 Tab 的缺页次数对比图。

> 单页应用，无后端；所有计算、轨迹与统计都在浏览器本地完成，不联网、不上传访问序列。

## 功能概览

- **三种算法**：FIFO (先进先出)、LRU (最近最少使用)、Clock (时钟置换 / 第二次机会)。
- **逐步轨迹**：播放、暂停、上一步、下一步、重置；当前页框状态与完整历史记录表同步高亮。
- **Clock 状态**：每个页框额外显示引用位与指针位置，规则与 `clockRules.ts` 的 R1–R7 一致。
- **对照图**：同一序列下页框 2–5 × 三算法的缺页次数横条图，自动标出 Belady 反转。
- **统一指标**：命中、缺页、淘汰、缺页次数、缺页率；统计只从同一份 `Step[]` 遍历得出。
- **输入设置**：页框数 2–5、自定义访问序列 (非负整数)；实验与对照共用同一份输入。
- **本地导出**：导出当前输入参数与当前步索引 JSON，便于复现与留证。
- **响应式单页**：移动端优先，内容宽度 844px，支持深浅色。

## 快速开始

### 前置要求

- Node.js ≥ 20.19.0 (推荐 22.12+)
- npm (仓库自带 `package-lock.json`)

### 安装与开发

```bash
npm install
npm run dev
```

打开 http://localhost:5173。

### 其他命令

| 命令              | 作用                           |
| ----------------- | ------------------------------ |
| `npm run build`   | 生产构建                       |
| `npm run preview` | 预览生产构建                   |
| `npm run check`   | svelte-check + TypeScript 检查 |
| `npm run lint`    | ESLint                         |
| `npm run format`  | Prettier 格式化                |

## 页面结构

| Tab  | 内容                                                                |
| ---- | ------------------------------------------------------------------- |
| 介绍 | 三步开始实验、实验原理与五个指标、三种算法、观察要点                |
| 实验 | FIFO / LRU / Clock 三个算法页签；状态区、历史记录、播放条与设置抽屉 |
| 对照 | 页框 2–5 × 三算法的缺页次数对比图，反转项带文字标记                 |
| 证据 | 结论与边界、验证方法、本地复现                                      |

使用流程：

1. 在实验 Tab 点左下角齿轮打开设置抽屉，输入访问序列、调整页框数。
2. 在 FIFO / LRU / Clock 之间切换，用底部播放条播放或单步。
3. 观察当前页框、命中 / 缺页 / 淘汰标记与历史记录表。
4. 切到对照 Tab，比较同一输入下三种算法的缺页次数；红色「反转」表示增加页框反而缺页更多。
5. 需要留证时，在实验 Tab 底部导出 JSON。

## 算法与指标

### 三种算法

| 算法  | 淘汰规则                                                          | 关键性质                                 |
| ----- | ----------------------------------------------------------------- | ---------------------------------------- |
| FIFO  | 淘汰最早装入页框的页，命中不改变装入顺序                          | 实现简单；页框增加时可能出现 Belady 异常 |
| LRU   | 淘汰最久没有被访问的页，命中时把该页移到最近使用端                | 具有栈性质，页框增加时缺页次数不会上升   |
| Clock | 页框围成环，指针扫描；引用位为 0 的页被淘汰，为 1 的页清 0 后跳过 | 用引用位近似 LRU；规则依赖明确声明       |

### 五个指标

| 指标     | 定义                                                     |
| -------- | -------------------------------------------------------- |
| 命中     | 访问页已在页框中，页框内容不变，无需装入新页             |
| 缺页     | 访问页不在任何页框中，必须装入；有空页框时只装入、不淘汰 |
| 淘汰     | 缺页且页框已满时，按当前算法移出一个驻留页               |
| 缺页次数 | 整条序列中发生缺页的次数 = 装入空页框次数 + 淘汰次数     |
| 缺页率   | 缺页次数 ÷ 访问次数 × 100%                               |

统计关系：命中次数 + 缺页次数 = 访问次数；淘汰次数 ≤ 缺页次数；所有数字都从同一份 `Step[]` 遍历得出，避免「轨迹一套、统计另一套」。

### 默认示例

默认序列 `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5` (12 次访问，3 帧)。在 3 → 4 帧时：

- FIFO：缺页 9 → 10，出现 Belady 反转 (多给页框反而缺页更多)。
- LRU：缺页 10 → 8，符合栈性质 (页框增加，缺页不增加)。

反转只在本次序列与页框 2–5 范围内成立，不代表算法普遍优劣。

## 实验边界与模型假设

- 单进程、单道程序；页框只被当前进程使用。
- 页框初始为空；序列开头的缺页属于冷启动，不作为算法优劣依据。
- 页号为非负整数，允许重复；0 是合法页号。
- 设计范围：页框数 2–5，序列不超过 30 次访问；人工推演短例不超过 12 次。
- 只统计命中、缺页、淘汰次数与缺页率，不建模磁盘 I/O、写回与置换开销。
- 全部计算在浏览器本地完成，不联网、不上传访问序列与结果。

## 项目结构

```text
SystemPagingLab/
├── src/
│   ├── App.svelte                  # 单页壳：顶栏 + 四个 Tab
│   ├── app.css                     # Tailwind + shadcn 主题变量
│   ├── main.ts
│   ├── pages/
│   │   ├── introduce/              # 介绍 Tab
│   │   │   ├── IntroduceTab.svelte
│   │   │   ├── ExperimentSteps.svelte
│   │   │   ├── MetricGlossary.svelte
│   │   │   ├── AlgorithmOverview.svelte
│   │   │   └── ObservationPoints.svelte
│   │   ├── lab/                    # 实验 Tab
│   │   │   ├── LabTab.svelte
│   │   │   ├── PagingPanel.svelte
│   │   │   ├── FrameCell.svelte
│   │   │   ├── FifoPanel.svelte
│   │   │   ├── LruPanel.svelte
│   │   │   └── ClockPanel.svelte
│   │   ├── compare/                # 对照 Tab
│   │   │   ├── CompareTab.svelte
│   │   │   └── CompareChart.svelte
│   │   └── evidence/
│   │       ├── EvidenceTab.svelte
│   │       ├── ConclusionAndBoundaries.svelte
│   │       ├── VerificationMethod.svelte
│   │       └── Reproduce.svelte
│   ├── common/
│   │   ├── algorithms/             # fifo / lru / clock / clockRules / simulate / belady
│   │   ├── metrics/                # 指标定义与观察要点
│   │   ├── stores/paging.svelte.ts # 共享输入与播放状态
│   │   ├── types/paging.ts         # Step / PagingRun / 指标契约
│   │   ├── utils/                  # JSON 下载、LRU/Clock 核对脚本
│   │   ├── PlaybackBar.svelte
│   │   └── SettingsDrawer.svelte
│   └── lib/components/ui/          # shadcn-svelte 组件
├── docs/                           # 页面分工与设计规范
├── individual/                     # 数字子目录：个人实验记录 Markdown + assets 图片
├── deprecate/                      # 归档的旧版 evidence 与 individual 材料
├── splash.png
├── package.json
└── vite.config.ts
```

## 技术栈

- **Svelte 5**(runes)+ **TypeScript**
- **Vite 8**
- **Tailwind CSS 4** + **shadcn-svelte**(luma / neutral)+ **bits-ui**
- **remixicon-svelte** 图标
- **vaul-svelte** 设置抽屉、**svelte-sonner** 提示、**mode-watcher** 深浅色
- 对比图用原生 `div` + CSS Grid，历史记录用 HTML Table，不引图表库

## 当前状态

| Tab / 模块 | 状态                                                         |
| ---------- | ------------------------------------------------------------ |
| 介绍       | 完成：三步、实验原理与指标、三种算法、观察要点               |
| 实验       | 完成：三算法逐步轨迹、历史记录、播放 / 单步 / 重置、设置抽屉 |
| 对照       | 完成：页框 2–5 × 三算法缺页对比与 Belady 反转标记            |
| 证据       | 完成：结论与边界、验证方法、本地复现                         |

实现说明：单页、四个 Tab、无路由，刷新后回到「介绍」；实验与对照共用 `src/common/stores/paging.svelte.ts` 中的同一份序列与页框数。

## 成员四：案例设计与交叉核对

- 实验页提供循环、局部集中、局部夹杂一次性扫描三类案例，以及 Belady 短例；支持自定义非负整数序列（最多 30 次访问）。
- 案例与参数位于轨迹上方；算法切换、播放控制和当前参数摘要共用一个吸顶栏，参数卡片随页面正常滚动。修改页框或应用序列后重置播放；设置抽屉使用相同的输入校验。
- 对照页新增三算法逐次访问对齐矩阵：包含访问后页框、命中 / 缺页、淘汰页，以及 Clock 的引用位和指针。点击列头可定位实验步骤。
- 实验页的「本步人工核对参考」逐项展示独立规则复算的预期值、正式程序输出和通过 / 不通过状态。自动复算不等于人工签核。
- 对照页可导出当前三算法完整轨迹，或三类案例 × 页框 2–5 × 三算法的 36 组原始结果与复算状态；计算全部在本地完成。
- 个人实验材料按统一模板整理，见 [成员四实验证据记录](individual/4/INDIVIDUAL.md)；前端演示插图统一放在同目录的 `assets/` 中。

## 许可证

[MIT](./LICENSE)

## 致谢

- [Svelte](https://svelte.dev/) / [Vite](https://vitejs.dev/) / [Tailwind CSS](https://tailwindcss.com/)
- [shadcn-svelte](https://shadcn-svelte.com/) / [bits-ui](https://bits-ui.com/)
- [RemixIcon](https://remixicon.com/)
- [vaul-svelte](https://github.com/quadratichq/vaul-svelte) / [mode-watcher](https://github.com/svecosystem/mode-watcher) / [svelte-sonner](https://github.com/ieedan/svelte-sonner)
