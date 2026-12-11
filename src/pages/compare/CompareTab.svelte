<script lang="ts">
  import { getContext } from "svelte";

  import PlaybackBar from "@/common/PlaybackBar.svelte";
  import SettingsDrawer from "@/common/SettingsDrawer.svelte";

  const availableHeight = getContext<{ value: number }>("app:available-height");
</script>

<div
  class={["flex", "flex-col"]}
  style:min-height={`${availableHeight.value}px`}
>
  <div class={["grow"]}>
    <!-- TODO -->
  </div>
  <PlaybackBar
    exportFilename="paging-comparison.json"
    exportContext={{ page: "compare" }}
  />
</div>

<SettingsDrawer />
