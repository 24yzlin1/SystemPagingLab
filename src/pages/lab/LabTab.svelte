<script lang="ts">
  import { getContext } from "svelte";

  import * as Tabs from "$lib/components/ui/tabs";

  import PlaybackBar from "@/common/PlaybackBar.svelte";
  import SettingsDrawer from "@/common/SettingsDrawer.svelte";
  import { findExperimentCase } from "@/common/experiments/cases";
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
  const caseLabel = $derived(
    findExperimentCase(paging.sequence)?.label ?? "自定义",
  );
</script>

<div
  class={["isolate", "flex", "flex-col"]}
  style:min-height={`${availableHeight.value}px`}
>
  <div class="px-6 py-3">
    <CaseControls />
  </div>
  <div
    class="sticky top-28 z-20 flex min-w-0 flex-col gap-2 border-b border-border bg-background px-6 py-3"
  >
    <p class="text-xs text-muted-foreground">
      {caseLabel} · {paging.pageFrameCount} 页框 · {paging.sequence.length} 次访问
    </p>
    <div class="flex min-w-0 flex-wrap items-center justify-between gap-3">
      <Tabs.Root bind:value={activeAlgorithm}>
        <Tabs.List aria-label="选择置换算法">
          {#each algorithmTabs as tab (tab.value)}
            <Tabs.Trigger value={tab.value}>{tab.label}</Tabs.Trigger>
          {/each}
        </Tabs.List>
      </Tabs.Root>
      <PlaybackBar
        inline
        exportFilename="paging-parameters.json"
        exportContext={{ algorithm: activeAlgorithm }}
      />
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
