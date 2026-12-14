<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import * as Card from "$lib/components/ui/card";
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

<div class="px-6 pb-6">
  <Card.Root>
    <Card.Header>
      <Card.Title><h2>本步人工核对参考</h2></Card.Title>
      <Card.Description>
        第 {paging.currentStepIndex + 1} 次访问。下列为独立规则复算结果，供逐项人工确认。
      </Card.Description>
    </Card.Header>
    <Card.Content class="flex flex-col gap-3">
      {#each current?.checks ?? [] as check (check.field)}
        <div class="flex min-w-0 items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-sm">{labels[check.field] ?? check.field}</p>
            <p class="wrap-anywhere font-mono text-xs text-muted-foreground">
              预期 {check.expected} · 实际 {check.actual}
            </p>
          </div>
          <Badge variant={check.passed ? "secondary" : "destructive"}>
            {check.passed ? "通过" : "不通过"}
          </Badge>
        </div>
      {/each}
    </Card.Content>
    <Card.Footer>
      <p class="text-xs text-muted-foreground" aria-live="polite">
        全序列复算：{verification.passed ? "通过" : "不通过"}。
        {#if verification.firstMismatchVisit !== null}首次差异在第 {verification.firstMismatchVisit}
          次访问。{/if}
        自动通过不代表已完成人工签核。
      </p>
    </Card.Footer>
  </Card.Root>
</div>
