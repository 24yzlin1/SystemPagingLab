<script lang="ts">
  import PagingPanel from "./PagingPanel.svelte";

  let {
    pageFrameCount,
    sequence,
    currentStepIndex,
  }: {
    pageFrameCount: number;
    sequence: number[];
    currentStepIndex: number;
  } = $props();
</script>

<PagingPanel
  algorithm="clock"
  {pageFrameCount}
  {sequence}
  {currentStepIndex}
/>
