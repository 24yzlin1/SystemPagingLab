<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Slider } from "$lib/components/ui/slider";
  import {
    EXPERIMENT_CASES,
    findExperimentCase,
    parseSequence,
  } from "@/common/experiments/cases";
  import { paging, saveSettings } from "@/common/stores/paging.svelte";

  let draft = $derived(paging.sequence.join(", "));
  const parsed = $derived(parseSequence(draft));
  const currentCase = $derived(findExperimentCase(paging.sequence));
  const pending = $derived(
    parsed.sequence.join(",") !== paging.sequence.join(","),
  );

  function apply(event: SubmitEvent) {
    event.preventDefault();
    if (!parsed.error) {
      saveSettings(paging.pageFrameCount, parsed.sequence);
    }
  }
</script>

<Card.Root>
  <Card.Header>
    <Card.Title><h2>案例与参数</h2></Card.Title>
    <Card.Description>
      当前：{currentCase?.label ?? "自定义"} · {paging.sequence.length} 次访问
    </Card.Description>
  </Card.Header>
  <Card.Content class="flex min-w-0 flex-col gap-3">
    <div class="flex flex-wrap gap-2" aria-label="载入预置案例">
      {#each EXPERIMENT_CASES as item (item.id)}
        <Button
          variant="secondary"
          size="sm"
          onclick={() =>
            saveSettings(paging.pageFrameCount, [...item.sequence])}
        >
          载入{item.label}
        </Button>
      {/each}
    </div>
    <form class="flex min-w-0 flex-col gap-2" onsubmit={apply}>
      <Label for="experiment-sequence">自定义访问序列</Label>
      <div class="flex min-w-0 gap-2">
        <Input
          id="experiment-sequence"
          class="min-w-0 font-mono"
          bind:value={draft}
          aria-invalid={Boolean(parsed.error)}
          aria-describedby="sequence-feedback"
          placeholder="例如：0, 1, 2, 1（最多 30 次）"
        />
        <Button type="submit" disabled={Boolean(parsed.error)}>应用</Button>
      </div>
      <p
        id="sequence-feedback"
        class={parsed.error
          ? "text-xs text-destructive"
          : "text-xs text-muted-foreground"}
        aria-live="polite"
      >
        {parsed.error ??
          (pending
            ? "修改尚未应用，当前轨迹仍使用上次输入。"
            : (currentCase?.description ??
              "非负整数，英文逗号分隔；0 是合法页号。"))}
      </p>
    </form>
    <div class="flex items-center gap-4">
      <Label for="experiment-frames" class="shrink-0">
        页框数 {paging.pageFrameCount}
      </Label>
      <Slider
        id="experiment-frames"
        type="single"
        value={paging.pageFrameCount}
        onValueChange={(value) => saveSettings(value, paging.sequence)}
        min={2}
        max={5}
        step={1}
        aria-label="页框数"
      />
    </div>
  </Card.Content>
</Card.Root>
