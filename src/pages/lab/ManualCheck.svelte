<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import * as Item from "$lib/components/ui/item";
  import { simulate } from "@/common/algorithms/simulate";
  import { verifyRun } from "@/common/experiments/verification";
  import { paging } from "@/common/stores/paging.svelte";
  import type { PagingAlgorithm } from "@/common/types/paging";

  // eslint-disable-next-line prefer-const -- Svelte $props destructuring must stay reactive.
  let { algorithm }: { algorithm: PagingAlgorithm } = $props();
  const verification = $derived(
    verifyRun(simulate(paging.sequence, paging.pageFrameCount, algorithm)),
  );
  const current = $derived(verification.steps[paging.currentStepIndex]);
  const labels: Record<string, string> = {
    visit: "访问序号",
    page: "访问页号",
    result: "命中 / 缺页",
    evictedPage: "淘汰页",
    framesAfter: "访问后页框",
    refBits: "引用位",
    pointer: "指针",
  };
</script>

<div
  class={["flex", "flex-1", "min-h-0", "flex-col", "shrink-0", "px-6", "py-8"]}
>
  <div class={["flex", "flex-col", "gap-1", "pb-2"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>本步人工核对参考</p>
    <p class={["truncate", "text-sm", "tabular-nums", "text-muted-foreground"]}>
      全序列复算：{verification.passed ? "通过" : "不通过"}。
      {#if verification.firstMismatchVisit !== null}首次差异在第 {verification.firstMismatchVisit}
        次访问。{/if}
      自动通过不代表已完成人工签核。
    </p>
  </div>
  {#each current?.checks ?? [] as check, index (check.field)}
    <Item.Root class={["px-2"]}>
      <Item.Media class={["size-8"]}>
        <Badge variant={check.passed ? "secondary" : "destructive"}>
          {check.passed ? "通过" : "不通过"}
        </Badge>
      </Item.Media>
      <Item.Content>
        <Item.Title class={["line-clamp-none"]}>
          {labels[check.field] ?? check.field}
        </Item.Title>
        <Item.Description class={["line-clamp-none"]}>
          预期 {check.expected} · 实际 {check.actual}
        </Item.Description>
      </Item.Content>
    </Item.Root>
  {/each}
</div>
