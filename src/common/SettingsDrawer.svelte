<script lang="ts">
  import { toast } from "svelte-sonner";

  import { Button } from "$lib/components/ui/button";
  import * as Drawer from "$lib/components/ui/drawer";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Slider } from "$lib/components/ui/slider";
  import { EXPERIMENT_CASES, parseSequence } from "./experiments/cases";

  import { paging, saveSettings } from "./stores/paging.svelte";

  let draftPageFrameCount = $state(3);
  let draftSequenceText = $state("");

  $effect(() => {
    if (!paging.isSettingsOpen) {
      return;
    }
    draftPageFrameCount = paging.pageFrameCount;
    draftSequenceText = paging.sequence.join(", ");
  });

  const parsed = $derived(parseSequence(draftSequenceText));

  function handleSave() {
    if (parsed.error) {
      toast.error(parsed.error);
      return;
    }
    saveSettings(draftPageFrameCount, parsed.sequence);
    paging.isSettingsOpen = false;
    toast.success("设置已保存");
  }
</script>

<Drawer.Root bind:open={paging.isSettingsOpen}>
  <Drawer.Content class={["px-8", "h-[50vh]"]}>
    <Drawer.Title class={["px-4", "py-8"]}>设置</Drawer.Title>
    <div class={["h-full", "px-4"]}>
      <div class={["flex", "flex-col", "gap-3", "w-full"]}>
        <div class={["flex", "flex-col", "gap-3"]}>
          <Label for="page-frame-count">预置案例</Label>
          <div class={["overflow-x-scroll"]}>
            <div class={["flex", "items-center", "gap-3"]}>
              {#each EXPERIMENT_CASES as { label, sequence }}
                <Button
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
        </div>
        <div class={["flex", "flex-col", "gap-3", "w-full"]}>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="page-frame-count">页框数量 {draftPageFrameCount}</Label>
            <div class={["flex", "items-center", "gap-3"]}>
              <Slider
                id="page-frame-count"
                type="single"
                bind:value={draftPageFrameCount}
                min={2}
                max={5}
                step={1}
              />
            </div>
          </div>
          <div class={["flex", "flex-col", "gap-3"]}>
            <Label for="access-sequence">访问序列</Label>
            <Input
              id="access-sequence"
              bind:value={draftSequenceText}
              aria-invalid={Boolean(parsed.error)}
              aria-describedby="settings-sequence-error"
            />
            {#if parsed.error}<p
                id="settings-sequence-error"
                class="text-xs text-destructive"
                aria-live="polite"
              >
                {parsed.error}
              </p>{/if}
          </div>
        </div>
      </div>
      <Drawer.Footer class={["px-4", "py-8"]}>
        <Button onclick={handleSave} disabled={Boolean(parsed.error)}>
          保存
        </Button>
      </Drawer.Footer>
    </div>
  </Drawer.Content>
</Drawer.Root>
