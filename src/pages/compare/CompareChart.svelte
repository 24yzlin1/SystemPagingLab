<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 $props() destructuring must stay reactive; ESLint cannot detect this semantic. */
  import { Badge } from "$lib/components/ui/badge";
  import {
    ALGORITHM_LABELS,
    type PagingAlgorithm,
    type PagingRun,
  } from "@/common/types/paging";
  import { findReversals } from "@/common/algorithms/belady";

  /**
   * Fault-count comparison chart: one row per frame count, with three bars for
   * FIFO / LRU / Clock. Bar widths are normalized per row; reversal cells get a
   * text label so color is not the only signal.
   */

  interface Props {
    /** Three algorithms x frames 2-5, at most 12 runs. */
    runs: PagingRun[];
  }

  let { runs }: Props = $props();

  const frameOptions = [2, 3, 4, 5];
  const algorithms: PagingAlgorithm[] = ["fifo", "lru", "clock"];
  const barColors: Record<PagingAlgorithm, string> = {
    fifo: "bg-chart-1",
    lru: "bg-chart-2",
    clock: "bg-chart-3",
  };

  /** Reversal cells keyed by `${algorithm}:${frames}`. */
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
      (candidateRun) =>
        candidateRun.algorithm === algorithm && candidateRun.frames === frames,
    );
    return run ? run.stats.faults : null;
  }

  function maxFaultsInRow(frames: number): number {
    const values = algorithms
      .map((algorithm) => faultsFor(algorithm, frames))
      .filter((faults): faults is number => faults !== null);
    return Math.max(1, ...values);
  }
</script>

<div class={["flex", "flex-col", "gap-3"]}>
  <p class={["truncate", "text-sm", "font-semibold"]}>缺页次数对比图</p>
  {#if runs.length === 0}
    <div
      class={[
        "flex",
        "min-h-28",
        "items-center",
        "justify-center",
        "text-sm",
        "text-muted-foreground",
      ]}
    >
      暂无对比数据：请先在控制条选择序列并运行
    </div>
  {:else}
    <div class={["space-y-3"]}>
      {#each frameOptions as frames (frames)}
        {@const rowMax = maxFaultsInRow(frames)}
        <div class={["grid", "grid-cols-[4rem_1fr]", "items-center", "gap-3"]}>
          <div class={["text-sm", "font-medium", "tabular-nums"]}>
            {frames} 帧
          </div>
          <div class={["space-y-1.5"]}>
            {#each algorithms as algorithm (algorithm)}
              {@const faults = faultsFor(algorithm, frames)}
              {@const isReversed = reversedKeys.has(`${algorithm}:${frames}`)}
              <div
                class={[
                  "grid",
                  "grid-cols-[3.5rem_1fr_3.5rem_3rem]",
                  "items-center",
                  "gap-2",
                ]}
              >
                <span class={["text-xs", "text-muted-foreground"]}>
                  {ALGORITHM_LABELS[algorithm]}
                </span>
                <div class={["h-5", "rounded-sm", "bg-muted"]}>
                  {#if faults !== null}
                    <div
                      class={["h-5", "rounded-sm", barColors[algorithm]]}
                      style="width: {(faults / rowMax) * 100}%"
                    ></div>
                  {/if}
                </div>
                <span
                  class={[
                    "text-right",
                    "text-xs",
                    "tabular-nums",
                    "text-muted-foreground",
                  ]}
                >
                  {faults === null ? "—" : `${faults} 次`}
                </span>
                <div>
                  {#if isReversed && faults !== null}
                    <Badge
                      variant="destructive"
                      class={["px-1.5", "py-0", "text-[11px]"]}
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
    <p class={["text-sm", "text-muted-foreground"]}>
      反转判定：同一算法中，页框数增加但缺页次数上升。仅对本次序列与页框 2–5
      成立，不代表算法普遍优劣。
    </p>
  {/if}
</div>
