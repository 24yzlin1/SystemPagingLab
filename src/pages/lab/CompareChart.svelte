<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 的 $props() 解构必须用 let */
  import * as Card from "$lib/components/ui/card/index.js";
  import { Badge } from "$lib/components/ui/badge/index.js";
  import {
    ALGORITHM_LABELS,
    type PagingAlgorithm,
    type PagingRun,
  } from "@/common/types.js";
  import { findReversals } from "@/common/belady.js";

  /**
   * 缺页次数对比图：每行一个页框数，行内三条对应 FIFO / LRU / Clock。
   * 条宽按本行最大值归一化；反转格子文字标注，不单靠颜色区分。
   */

  interface Props {
    /** 三算法 × 页框 2–5 的运行结果，共最多 12 条。 */
    runs: PagingRun[];
  }

  let { runs }: Props = $props();

  const frameOptions = [2, 3, 4, 5];
  const algorithms: PagingAlgorithm[] = ["fifo", "lru", "clock"];

  /** 反转格子集合，键为 `${algorithm}:${frames}`。 */
  const reversedKeys = $derived.by(() => {
    const keys = new Set<string>();
    for (const algorithm of algorithms) {
      const perAlgorithm = runs.filter((run) => run.algorithm === algorithm);
      for (const reversal of findReversals(perAlgorithm)) {
        keys.add(`${algorithm}:${reversal.toFrames}`);
      }
    }
    return keys;
  });

  function faultsFor(
    algorithm: PagingAlgorithm,
    frames: number,
  ): number | null {
    const run = runs.find(
      (r) => r.algorithm === algorithm && r.frames === frames,
    );
    return run ? run.stats.faults : null;
  }

  function maxFaultsInRow(frames: number): number {
    const values = algorithms
      .map((a) => faultsFor(a, frames))
      .filter((v): v is number => v !== null);
    return Math.max(1, ...values);
  }
</script>

<Card.Root>
  <Card.Header class="py-3">
    <Card.Title class="text-base">B1 · 缺页次数对比图</Card.Title>
    <Card.Description class="text-xs">
      同序列、页框 2–5 × 三算法；红色「反转」= 多给页框反而缺页更多
    </Card.Description>
  </Card.Header>
  <Card.Content>
    {#if runs.length === 0}
      <div
        class="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground"
      >
        暂无对比数据：请先在控制条选择序列并运行
      </div>
    {:else}
      <div class="space-y-3">
        {#each frameOptions as frames (frames)}
          {@const rowMax = maxFaultsInRow(frames)}
          <div class="grid grid-cols-[4rem_1fr] items-center gap-3">
            <div class="text-sm font-medium tabular-nums">{frames} 帧</div>
            <div class="space-y-1.5">
              {#each algorithms as algorithm (algorithm)}
                {@const faults = faultsFor(algorithm, frames)}
                {@const isReversed = reversedKeys.has(`${algorithm}:${frames}`)}
                <div
                  class="grid grid-cols-[3.5rem_1fr_6rem] items-center gap-2"
                >
                  <span class="text-xs text-muted-foreground">
                    {ALGORITHM_LABELS[algorithm]}
                  </span>
                  <div class="h-5 rounded-sm bg-muted">
                    {#if faults !== null}
                      <div
                        class="h-5 rounded-sm {algorithm === 'fifo'
                          ? 'bg-primary/80'
                          : algorithm === 'lru'
                            ? 'bg-secondary'
                            : 'bg-accent'}"
                        style="width: {(faults / rowMax) * 100}%"
                      ></div>
                    {/if}
                  </div>
                  <div class="flex items-center justify-end gap-1.5">
                    <span class="text-xs font-mono tabular-nums">
                      {faults === null ? "—" : `${faults} 次`}
                    </span>
                    {#if isReversed && faults !== null}
                      <Badge
                        variant="destructive"
                        class="px-1.5 py-0 text-[11px]"
                      >
                        反转
                      </Badge>
                    {/if}
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/each}
      </div>
      <p class="mt-3 text-xs text-muted-foreground">
        反转判定：同一算法中，页框数增加但缺页次数上升。仅对本次序列与页框 2–5
        成立，不代表算法普遍优劣。
      </p>
    {/if}
  </Card.Content>
</Card.Root>
