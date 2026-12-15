<script lang="ts">
  /* eslint-disable prefer-const -- Svelte $props destructuring must stay reactive. */
  import { onDestroy } from "svelte";
  import {
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiDownloadLine,
    RiPauseLine,
    RiPlayLine,
    RiRestartLine,
    RiSettings3Line,
  } from "remixicon-svelte";
  import { toast } from "svelte-sonner";

  import { Button } from "$lib/components/ui/button";

  import {
    PLAY_INTERVAL_MS,
    exportPagingState,
    goToNextStep,
    goToPreviousStep,
    paging,
    resetPlayback,
    togglePlayback,
  } from "./stores/paging.svelte";

  let {
    exportFilename,
    exportContext,
    inline = false,
  }: {
    exportFilename: string;
    exportContext: Record<string, unknown>;
    inline?: boolean;
  } = $props();

  const lastStepIndex = $derived(paging.sequence.length - 1);
  const isAtLastStep = $derived(paging.currentStepIndex >= lastStepIndex);

  onDestroy(() => {
    paging.isPlaying = false;
  });

  $effect(() => {
    if (!paging.isPlaying) {
      return;
    }
    const timer = window.setInterval(() => {
      if (paging.currentStepIndex >= lastStepIndex) {
        paging.isPlaying = false;
        return;
      }
      paging.currentStepIndex += 1;
    }, PLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  });

  function openSettings() {
    paging.isSettingsOpen = true;
  }

  function handleExport() {
    exportPagingState(exportFilename, exportContext);
    toast.success("JSON 已导出");
  }
</script>

<div
  class={[
    inline ? "min-w-0" : "sticky bottom-0 z-9 mt-auto min-h-14 px-6",
    "flex",
    "flex-wrap",
    "items-center",
    "justify-between",
    "gap-4",
    "bg-background/80",
    "backdrop-blur-xs",
  ]}
>
  <Button
    variant="secondary"
    size="icon"
    aria-label="设置"
    title="设置"
    onclick={openSettings}
  >
    <RiSettings3Line />
  </Button>
  <div class={["flex", "items-center", "gap-2"]}>
    <Button
      variant="secondary"
      size="icon"
      aria-label="重置"
      title="重置"
      disabled={paging.currentStepIndex === 0}
      onclick={resetPlayback}
    >
      <RiRestartLine />
    </Button>
    <Button
      variant="secondary"
      size="icon"
      aria-label="上一步"
      title="上一步"
      disabled={paging.currentStepIndex === 0}
      onclick={goToPreviousStep}
    >
      <RiArrowLeftSLine />
    </Button>
    <Button
      variant="secondary"
      size="icon"
      aria-label="下一步"
      title="下一步"
      disabled={isAtLastStep}
      onclick={goToNextStep}
    >
      <RiArrowRightSLine />
    </Button>
    {#if isAtLastStep}
      <Button onclick={handleExport}>
        <RiDownloadLine />
        导出 JSON
      </Button>
    {:else}
      <Button onclick={togglePlayback}>
        {#if paging.isPlaying}
          <RiPauseLine />
          暂停
        {:else}
          <RiPlayLine />
          播放
        {/if}
      </Button>
    {/if}
  </div>
</div>
