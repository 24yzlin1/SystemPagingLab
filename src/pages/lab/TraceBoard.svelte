<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 的 $props() 解构必须用 let */
  import * as Card from "$lib/components/ui/card/index.js";
  import { Badge } from "$lib/components/ui/badge/index.js";
  import {
    ALGORITHM_LABELS,
    type PagingAlgorithm,
    type Step,
  } from "@/common/types.js";

  /**
   * 轨迹表：一行一次访问，列出访问后的页框快照、命中/缺页与被淘汰页。
   * currentVisit 只控制当前行高亮，不参与算法计算。
   */

  interface Props {
    /** 算法标识，决定标题与是否显示引用位/指针。 */
    algorithm: PagingAlgorithm;
    /** 逐步轨迹；由 simulate() 产出。 */
    steps: Step[];
    /** 当前定位的访问序号（1-based）；0 表示未定位。 */
    currentVisit?: number;
    /** 页面顶部传入的标题，可选。 */
    title?: string;
  }

  let { algorithm, steps, currentVisit = 0, title }: Props = $props();

  const frameCount = $derived(
    steps.length > 0 ? steps[0].framesAfter.length : 0,
  );
  const isClock = $derived(algorithm === "clock");
  const algorithmLabel = $derived(ALGORITHM_LABELS[algorithm]);
</script>

<Card.Root class="overflow-hidden">
  <Card.Header class="flex flex-row items-center justify-between gap-2 py-3">
    <div>
      <Card.Title class="text-base">
        {title ?? `${algorithmLabel} 轨迹`}
      </Card.Title>
      <Card.Description class="text-xs">
        一行 = 一次访问；蓝框命中、红框缺页、删除线为被淘汰页
      </Card.Description>
    </div>
    <Badge variant="outline" class="shrink-0 font-mono tabular-nums">
      {steps.length} 次访问
    </Badge>
  </Card.Header>

  <Card.Content class="px-3 pb-3">
    {#if steps.length === 0}
      <div
        class="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground"
      >
        暂无轨迹：请在控制条输入访问序列并点击运行
      </div>
    {:else}
      <div class="max-h-140 overflow-y-auto rounded-lg border border-border">
        <table class="w-full border-collapse text-sm tabular-nums">
          <thead
            class="sticky top-0 z-10 bg-muted/90 text-xs text-muted-foreground"
          >
            <tr>
              <th class="w-12 px-2 py-2 text-center font-medium">序号</th>
              <th class="w-12 px-2 py-2 text-center font-medium">页号</th>
              <th class="px-2 py-2 text-left font-medium">访问后页框</th>
              <th class="w-20 px-2 py-2 text-center font-medium">结果</th>
              <th class="w-20 px-2 py-2 text-center font-medium">淘汰</th>
              {#if isClock}
                <th class="w-24 px-2 py-2 text-center font-medium">引用位</th>
                <th class="w-12 px-2 py-2 text-center font-medium">指针</th>
              {/if}
            </tr>
          </thead>
          <tbody>
            {#each steps as step (step.visit)}
              {@const highlighted = step.visit === currentVisit}
              <tr
                class="border-t border-border/70 transition-colors {highlighted
                  ? 'bg-primary/10'
                  : 'hover:bg-muted/40'}"
                aria-current={highlighted ? "step" : undefined}
              >
                <td class="px-2 py-2 text-center font-mono text-xs">
                  {step.visit}
                </td>
                <td class="px-2 py-2 text-center font-mono font-medium">
                  {step.page}
                </td>
                <td class="px-2 py-2">
                  <div class="flex flex-wrap gap-1.5">
                    {#each step.framesAfter as page, frameIndex (frameIndex)}
                      {@const justLoaded =
                        page !== null &&
                        step.result === "fault" &&
                        page === step.page}
                      {@const evictedHere =
                        page !== null && page === step.evictedPage}
                      <span
                        class="inline-flex h-8 min-w-8 items-center justify-center rounded border px-1 font-mono text-xs
                          {page === null
                          ? 'border-dashed border-border text-muted-foreground'
                          : justLoaded
                            ? 'border-destructive bg-destructive/10 font-semibold text-destructive'
                            : 'border-primary/70 bg-primary/5 text-foreground'}"
                        title={evictedHere ? `本次淘汰页 ${page}` : undefined}
                      >
                        {page === null ? "·" : page}
                      </span>
                    {/each}
                  </div>
                </td>
                <td class="px-2 py-2 text-center">
                  {#if step.result === "hit"}
                    <Badge variant="secondary" class="text-xs">命中</Badge>
                  {:else}
                    <Badge variant="destructive" class="text-xs">缺页</Badge>
                  {/if}
                </td>
                <td class="px-2 py-2 text-center">
                  {#if step.evictedPage === null}
                    <span class="text-xs text-muted-foreground">—</span>
                  {:else}
                    <Badge variant="outline" class="text-xs">
                      淘汰 {step.evictedPage}
                    </Badge>
                  {/if}
                </td>
                {#if isClock}
                  <td class="px-2 py-2 text-center font-mono text-xs">
                    {(step.refBits ?? []).join(" ")}
                  </td>
                  <td class="px-2 py-2 text-center font-mono text-xs">
                    {step.pointer ?? "—"}
                  </td>
                {/if}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="mt-2 text-xs text-muted-foreground">
        当前第 {currentVisit || "—"} 次仅作定位高亮；切换算法只换本卡轨迹，不重算输入。
        {#if frameCount > 0}共 {frameCount} 个页框。{/if}
      </p>
    {/if}
  </Card.Content>
</Card.Root>
