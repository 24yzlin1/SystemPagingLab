<script lang="ts">
  import { getContext } from "svelte";

  import { simulateAll } from "@/common/algorithms/simulate";
  import PlaybackBar from "@/common/PlaybackBar.svelte";
  import SettingsDrawer from "@/common/SettingsDrawer.svelte";
  import { paging } from "@/common/stores/paging.svelte";
  import CompareChart from "./CompareChart.svelte";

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
  <div class={["grow", "px-6", "py-3"]}>
    <CompareChart {runs} />
  </div>
  <PlaybackBar
    exportFilename="paging-comparison.json"
    exportContext={{ page: "compare" }}
  />
</div>

<SettingsDrawer />
