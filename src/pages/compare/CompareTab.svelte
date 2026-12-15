<script lang="ts">
  import { toast } from "svelte-sonner";

  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { simulateAll } from "@/common/algorithms/simulate";
  import { EXPERIMENT_CASES, parseSequence } from "@/common/experiments/cases";
  import { paging, saveSettings } from "@/common/stores/paging.svelte";
  import AlignmentMatrix from "./AlignmentMatrix.svelte";
  import CompareChart from "./CompareChart.svelte";

  let draftPageFrameCount = $state(paging.pageFrameCount);
  let draftSequenceText = $state(paging.sequence.join(", "));

  const parsed = $derived(parseSequence(draftSequenceText));

  const runs = $derived.by(() => {
    const results = [];
    for (let frames = 2; frames <= 5; frames += 1) {
      results.push(...simulateAll(paging.sequence, frames));
    }
    return results;
  });

  function handleSave() {
    if (parsed.error) {
      toast.error(parsed.error);
      return;
    }
    saveSettings(draftPageFrameCount, parsed.sequence);
    toast.success("设置已保存");
  }
</script>

<div class={["flex", "flex-col", "gap-3", "px-6", "py-8"]}>
  <p class={["truncate", "text-sm", "font-semibold"]}>输入与参数</p>
  <div>
    <div class={["flex", "items-center", "gap-2", "overflow-x-scroll"]}>
      {#each EXPERIMENT_CASES as { label, sequence }}
        <Button
          size="sm"
          variant={draftSequenceText === sequence.join(", ")
            ? "default"
            : "secondary"}
          onclick={() => (draftSequenceText = sequence.join(", "))}
        >
          {label}
        </Button>
      {/each}
    </div>
  </div>
  <Input
    id="compare-access-sequence"
    bind:value={draftSequenceText}
    aria-invalid={Boolean(parsed.error)}
    aria-describedby="compare-sequence-error"
  />
  <Button
    class={["w-full"]}
    onclick={handleSave}
    disabled={Boolean(parsed.error)}
  >
    保存
  </Button>
</div>
<CompareChart {runs} />
<AlignmentMatrix />
