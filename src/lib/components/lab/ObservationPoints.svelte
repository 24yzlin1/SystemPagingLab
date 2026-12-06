<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 的 $props() 解构必须用 let 才能保持 props 响应式；ESLint 无法识别该语义 */
  import { Badge } from "$lib/components/ui/badge/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import {
    buildObservations,
    GENERAL_OBSERVATIONS,
  } from "$lib/paging/observations.js";
  import {
    ALGORITHM_LABELS,
    type PagingAlgorithm,
    type Step,
  } from "$lib/paging/types.js";

  /**
   * A6 观察要点栏（成员一）
   * 页面规范：观察要点用编号列表，编号与轨迹区访问序号对应。
   * 运行后从 Step[] 的关键步（首次装入空框/首次淘汰/首次命中）生成；
   * 未运行时展示通用观察原则，编号为原则序号，不与访问序号混用。
   * 证据：evidence/成员一/03_12步手推表.md 第 2、12 节。
   */

  interface Props {
    /** 当前查看算法的逐步轨迹；为空表示尚未运行。 */
    steps?: Step[];
    /** 当前页框数，仅用于说明文案。 */
    frames?: number;
    /** 当前查看算法。 */
    algorithm?: PagingAlgorithm;
  }

  let { steps = [], frames, algorithm = "fifo" }: Props = $props();

  const hasResult = $derived(steps.length > 0);
  const points = $derived(
    hasResult ? buildObservations(steps, algorithm) : GENERAL_OBSERVATIONS,
  );
  const algorithmLabel = $derived(ALGORITHM_LABELS[algorithm]);
  const description = $derived(
    hasResult
      ? `页框 ${frames ?? "—"} · 按当前轨迹关键步生成，编号对应轨迹区访问序号。`
      : "尚未运行：先显示通用观察原则（编号为原则序号），运行后按当前序列生成。",
  );
</script>

<Card.Root size="sm" class="h-full">
  <Card.Header>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <Card.Title>观察要点</Card.Title>
      <Badge variant="outline">
        {hasResult ? `编号 = 访问序号 · ${algorithmLabel}` : "通用原则"}
      </Badge>
    </div>
    <Card.Description>{description}</Card.Description>
  </Card.Header>

  <Card.Content class="space-y-2">
    {#each points as point, index (point.id)}
      <div class="flex gap-2">
        <Badge
          variant={hasResult ? "default" : "outline"}
          class="mt-0.5 h-5 shrink-0 justify-center rounded-full px-1.5 font-mono text-xs tabular-nums"
        >
          {point.visit ?? index + 1}
        </Badge>
        <div class="space-y-0.5">
          <p class="text-sm font-medium text-foreground">{point.title}</p>
          <p class="text-sm leading-6 text-muted-foreground">
            {point.detail}
          </p>
        </div>
      </div>
    {/each}
  </Card.Content>

  <Card.Footer class="flex-col items-start">
    <p class="text-xs leading-5 text-muted-foreground">
      手推样例：evidence/成员一/03_12步手推表.md 第 2、12
      节；每条编号都能在轨迹区找到对应访问列。
    </p>
  </Card.Footer>
</Card.Root>
