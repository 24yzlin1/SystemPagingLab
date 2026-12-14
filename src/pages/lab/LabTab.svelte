<script lang="ts">
  import { getContext } from "svelte";

  import * as Tabs from "$lib/components/ui/tabs";

  import PlaybackBar from "@/common/PlaybackBar.svelte";
  import SettingsDrawer from "@/common/SettingsDrawer.svelte";
  import { paging } from "@/common/stores/paging.svelte";
  import type { PagingAlgorithm } from "@/common/types/paging";

  import CaseControls from "./CaseControls.svelte";
  import ManualCheck from "./ManualCheck.svelte";
  import ClockPanel from "./ClockPanel.svelte";
  import FifoPanel from "./FifoPanel.svelte";
  import LruPanel from "./LruPanel.svelte";

  const algorithmTabs = [
    { value: "fifo", label: "FIFO" },
    { value: "lru", label: "LRU" },
    { value: "clock", label: "Clock" },
  ];

  const availableHeight = getContext<{ value: number }>("app:available-height");

  let activeAlgorithm = $state<PagingAlgorithm>("fifo");
</script>

<div
  class={["flex", "flex-col"]}
  style:min-height={`${availableHeight.value}px`}
>
  <div class="sticky top-28 z-8 bg-background/95 px-6 py-3 backdrop-blur-xs">
    <CaseControls />
    <PlaybackBar
      inline
      exportFilename="paging-parameters.json"
      exportContext={{ algorithm: activeAlgorithm }}
    />
  </div>
  <div
    class={[
      "z-9",
      "h-14",
      "px-6",
      "flex",
      "items-center",
      "gap-4",
      "bg-background/80",
      "backdrop-blur-xs",
    ]}
  >
    <div class={["grow", "overflow-x-scroll", "overflow-y-hidden"]}>
      <Tabs.Root bind:value={activeAlgorithm} class={["w-full"]}>
        <Tabs.List>
          {#each algorithmTabs as tab (tab.value)}
            <Tabs.Trigger value={tab.value}>{tab.label}</Tabs.Trigger>
          {/each}
        </Tabs.List>
      </Tabs.Root>
    </div>
  </div>

  {#if activeAlgorithm === "fifo"}
    <FifoPanel
      pageFrameCount={paging.pageFrameCount}
      sequence={paging.sequence}
      currentStepIndex={paging.currentStepIndex}
    />
  {/if}
  {#if activeAlgorithm === "lru"}
    <LruPanel
      pageFrameCount={paging.pageFrameCount}
      sequence={paging.sequence}
      currentStepIndex={paging.currentStepIndex}
    />
  {/if}
  {#if activeAlgorithm === "clock"}
    <ClockPanel
      pageFrameCount={paging.pageFrameCount}
      sequence={paging.sequence}
      currentStepIndex={paging.currentStepIndex}
    />
  {/if}

  <ManualCheck algorithm={activeAlgorithm} />
</div>

<SettingsDrawer />
