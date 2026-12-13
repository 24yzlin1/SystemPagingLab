# Evidence Tab 补全计划（修订版）

## 约束

- 参照 `IntroduceTab` 的卡片布局：区块标题（`text-sm font-semibold`）+ 说明段（`text-sm leading-7 text-muted-foreground`）+ `Item.Root variant="muted"` 分组卡 + 行内 `Item.Media`（编号 Avatar 或 Badge）+ `Item.Title` / `Item.Description`（`line-clamp-none`）。
- 内层 Tab 用三个内容主题，不使用成员命名：
  1. **结论与边界**
  2. **验证方法**
  3. **导出与复现**
- **网页中不出现 evidence 目录的任何文件、路径、命令、文件说明或引用**；不展示 evidence 中的实测数据（缺页次数、缺页率、核对项数、PASS 结果等）。
- 页面内容只保留从 evidence 提炼的定性结论、适用条件、局限、模型边界与验证方法。
- 不出现成员姓名；导出只用当前页面输入在浏览器本地实时计算，不读取 evidence 的历史数据。

## 文件改动

### 1. 改写 `src/pages/evidence/EvidenceTab.svelte`

- 保留现有 sticky 子 Tab 栏样式（`top-28`、`h-14`、`bg-background/80`、`backdrop-blur-xs`）。
- Tab 配置：
  - `conclusion` → 结论与边界
  - `verification` → 验证方法
  - `export` → 导出与复现
- 按 `App.svelte` / `LabTab.svelte` 现有模式用 `{#if activeEvidenceTab === ...}` 切换子组件，删除 `<!-- TODO -->`。

### 2. 新增 `src/pages/evidence/ConclusionAndBoundaries.svelte`

**区块 A「结论与边界」**：说明段 + muted 分组卡，三条 `Item.Root`，标题行用 `Badge` 标注，正文后用 12px 注脚写「适用条件 / 局限」：

- 采纳（`secondary`）：多给一页框，缺页不一定更少。FIFO 只按装入顺序淘汰，特定序列下增加页框反而增加缺页（Belady 异常）。
  - 适用条件：非栈算法 + 特定访问序列，同输入对比不同页框数。
  - 局限：反转只在具体序列与实验页框范围内观察到，不能推广为算法普遍更差。
- 修改（`outline`）：「页框越多缺页一定越少」改为「仅对 LRU 等栈算法成立」。LRU 驻留集合随页框扩展，页框增加时原本命中的访问不会变成缺页。
  - 适用条件：栈性质算法；比较时使用同一访问序列。
  - 局限：栈性质只保证缺页不增加，不保证 LRU 在所有输入下都优于其他算法。
- 拒绝（`destructive`）：「Clock 等价于 FIFO」「某算法普遍最优」。Clock 用引用位近似 LRU，淘汰路径由指针与引用位规则决定，与 FIFO 顺序重合只是特例；单条序列不足以给出普遍排名。
  - 适用条件：比较只在相同输入、相同页框数、相同规则声明下成立。
  - 局限：Clock 结果依赖事先声明的引用位更新与指针推进规则。

**区块 B「实验边界」**：说明段 + muted 分组卡，直接渲染 `MODEL_ASSUMPTIONS`（`src/common/types/paging.ts`）六条模型假设，编号 Avatar 行，不新增写死文案。

### 3. 新增 `src/pages/evidence/VerificationMethod.svelte`

**区块 A「核对流程」**：说明段 + muted 分组卡，编号 Avatar 行：

1. 按声明规则人工推演，逐步记录访问页、结果、淘汰页、访问后页框与累计缺页。
2. 用同一套规则重新推演，逐格比对每一步的结果、淘汰页与页框快照。
3. 核对指标不变量，检查漏计、重复计与淘汰标记错误。
4. 核对边界：Clock 的引用位全 1 清零与指针绕回；LRU 的栈性质；FIFO 的 Belady 反转条件。
5. 页面只从同一份 `Step[]` 计算统计，轨迹与统计共用一套数据，不维护第二套口径。

**区块 B「指标不变量」**：说明段 + muted 分组卡，渲染 `METRIC_INVARIANTS`（`src/common/metrics/metrics.ts`）M1–M8：

- 行内 `Badge variant="outline"` 显示 M1–M8，`Item.Title` 写关系式，`Item.Description` 写核对用途。
- 仅使用定性关系，不附带任何实验数值。

### 4. 新增 `src/pages/evidence/ExportAndReproduce.svelte`

**区块 A「导出与复现」**：

- 说明段：导出在浏览器本地生成，不上传序列或结果；只使用当前输入实时计算。
- 三个按钮横排（`flex flex-wrap gap-2`）：
  - `导出 JSON`（`RiDownloadLine`）：对当前 `paging.sequence` / `paging.pageFrameCount` 调 `simulateAll`，下载 `{ schema, generatedAt, sequence, frames, runs: [{ algorithm, algorithmLabel, steps, stats }] }`。
  - `保存输入与结果`（次按钮）：下载紧凑版 `{ schema, generatedAt, sequence, frames, results: [{ algorithm, algorithmLabel, stats }] }`（不含逐步轨迹）。
  - `重置`（次按钮，`RiRestartLine`）：`window.confirm` 二次确认后 `saveSettings(DEFAULT_PAGE_FRAME_COUNT, [...DEFAULT_SEQUENCE])`，toast 提示。
- 导出前用 `validateInput` 校验；输入无效或为空时禁用按钮并显示 `text-sm text-muted-foreground` 提示。
- 两个导出按钮用现有 `downloadJson`，成功后 `toast.success`，底部显示「最近导出：文件名 · 时间」（`text-xs font-mono`）。
- 注脚说明两种导出的区别（完整轨迹 vs 仅输入与汇总指标）。

**区块 B「本地复现」**：

- 只涉及页面自身与仓库运行命令，**不出现 evidence 相关命令或路径**：
  1. `npm install`
  2. `npm run dev`
  3. 打开实验页，输入导出文件中的访问序列并设置相同页框数。
  4. 切换 FIFO / LRU / Clock，逐步播放并核对命中、缺页与淘汰标记；对照页查看三种算法的缺页次数对比。
- 不列任何期望数值或核对结果。

### 5. `README.md` 收尾

- 将「页面结构」和「当前状态」中证据 Tab 的「结论入口占位」改为「结论与边界、验证方法、导出与复现」。
- 项目结构里补上 evidence 目录新增的三个子组件。

## 复用与不改动

- 复用：`Item`、`Badge`、`Button`、`Avatar`、`Tabs`、`remixicon-svelte`、`paging` store、`simulateAll` / `validateInput`、`downloadJson`、`svelte-sonner` toast、`MODEL_ASSUMPTIONS`、`METRIC_INVARIANTS`。
- 不新增依赖、不引入图表库、不读取 `evidence/` 文件、不改算法与指标逻辑。
- 页面不出现 evidence 文件、路径、命令、成员姓名、成员 Tab 或实测数据。

## 验证

1. `npm run check` 通过。
2. `npm run lint` 通过。
3. `npm run build` 通过。
4. `npm run dev` 后浏览器检查：三个子 Tab 可切换、卡片布局与介绍页一致、窄屏不横向溢出、导出 JSON 包含序列/页框数/三算法结果/生成时间、空输入时按钮禁用、重置有确认；全文搜索确认页面无 `evidence/`、`成员`、`762` 等引用或数据。
