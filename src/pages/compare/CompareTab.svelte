<script lang="ts">
  import { getContext } from "svelte";

  import { simulateAll } from "@/common/algorithms/simulate";
  import { paging } from "@/common/stores/paging.svelte";
  import CompareChart from "./CompareChart.svelte";
  import AlignmentMatrix from "./AlignmentMatrix.svelte";

  const availableHeight = getContext<{ value: number }>("app:available-height");

  const runs = $derived.by(() => {
    const results = [];
    for (let frames = 2; frames <= 5; frames += 1) {
      results.push(...simulateAll(paging.sequence, frames));
    }
    return results;
  });
</script>

<div
  class={["flex", "flex-col"]}
  style:min-height={`${availableHeight.value}px`}
>
  <div class={["grow", "min-w-0", "flex", "flex-col", "gap-6", "px-6", "py-8"]}>
    <CompareChart {runs} />
    <AlignmentMatrix />
  </div>
</div>
