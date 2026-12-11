<script lang="ts">
  import { toast } from "svelte-sonner";

  import { Button } from "$lib/components/ui/button";
  import * as Drawer from "$lib/components/ui/drawer";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Slider } from "$lib/components/ui/slider";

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

  function parseSequence(text: string): number[] | null {
    const tokens = text
      .split(",")
      .map((token) => token.trim())
      .filter((token) => token.length > 0);
    const values = tokens.map((token) => Number(token));
    if (values.length === 0) {
      return null;
    }
    if (values.some((value) => !Number.isInteger(value) || value < 0)) {
      return null;
    }
    return values;
  }

  function handleSave() {
    const parsedSequence = parseSequence(draftSequenceText);
    if (parsedSequence === null) {
      toast.error("访问序列格式不正确");
      return;
    }
    saveSettings(draftPageFrameCount, parsedSequence);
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
          <Input id="access-sequence" bind:value={draftSequenceText} />
        </div>
      </div>
    </div>
    <Drawer.Footer class={["px-4", "py-8"]}>
      <Button onclick={handleSave}>保存</Button>
    </Drawer.Footer>
  </Drawer.Content>
</Drawer.Root>
