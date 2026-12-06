<script lang="ts">
  import { Badge } from "$lib/components/ui/badge/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Separator } from "$lib/components/ui/separator/index.js";
  import {
    METRIC_DEFINITIONS,
    METRIC_INVARIANTS,
  } from "$lib/paging/metrics.js";
  import { MODEL_ASSUMPTIONS } from "$lib/paging/types.js";

  /**
   * A2 指标口径卡（成员一）
   * 页面规范：放在假设投票下方，逐条列出命中、缺页、淘汰、缺页次数、缺页率；
   * 指标定义为静态内容，不随运行变化；指标数字统一等宽。
   * 证据：evidence/成员一/01_模型与指标口径.md
   */

  const modelSummary = MODEL_ASSUMPTIONS.slice(0, -1)
    .map((assumption) => assumption.title)
    .join(" · ");
</script>

<Card.Root>
  <Card.Header>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <Card.Title>指标口径 · 五个指标</Card.Title>
      <Badge variant="outline">静态口径</Badge>
    </div>
    <Card.Description>
      与轨迹区的「命中 / 缺页 / 淘汰」标记一一对应；程序、导出 JSON
      与人工核对共用本口径，避免各写一套。
    </Card.Description>
  </Card.Header>

  <Card.Content class="space-y-3">
    {#each METRIC_DEFINITIONS as metric, index (metric.id)}
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm font-medium text-foreground">{metric.name}</span>
          <Badge variant="outline">{metric.kind}</Badge>
          {#if metric.badgeVariant && metric.badgeLabel}
            <Badge variant={metric.badgeVariant}>{metric.badgeLabel}</Badge>
          {/if}
        </div>
        <p class="text-sm leading-6 text-muted-foreground">
          {metric.summary}
        </p>
        <p class="text-sm leading-6 text-muted-foreground">{metric.rule}</p>
        {#if metric.formula}
          <p class="font-mono text-xs tabular-nums text-foreground">
            {metric.formula}
          </p>
        {/if}
        <p class="text-xs text-muted-foreground">
          记录字段：<span class="font-mono text-foreground">
            {metric.recordField}
          </span>
        </p>
      </div>
      {#if index < METRIC_DEFINITIONS.length - 1}
        <Separator />
      {/if}
    {/each}
  </Card.Content>

  <Card.Footer class="flex-col items-start gap-2">
    <div class="w-full space-y-1">
      <p class="text-xs font-medium text-foreground">
        指标关系（核对时逐条检查）
      </p>
      <div class="grid gap-1 sm:grid-cols-2">
        {#each METRIC_INVARIANTS as invariant (invariant.id)}
          <p class="text-xs leading-5 text-muted-foreground">
            <span class="font-mono text-foreground">{invariant.id}</span>
            {invariant.statement}
          </p>
        {/each}
      </div>
    </div>
    <Separator />
    <div class="w-full space-y-1">
      <p class="text-xs font-medium text-foreground">模型假设（本组声明）</p>
      <p class="text-xs leading-5 text-muted-foreground">
        {modelSummary}；全部计算在浏览器本地完成，不联网、不上传。
      </p>
    </div>
    <p class="text-xs text-muted-foreground">
      口径来源：evidence/成员一/01_模型与指标口径.md；实现：src/lib/paging/metrics.ts
    </p>
  </Card.Footer>
</Card.Root>
