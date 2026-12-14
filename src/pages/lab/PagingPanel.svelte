<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import * as Table from "$lib/components/ui/table";

  import { simulate } from "@/common/algorithms/simulate";
  import type { PagingAlgorithm } from "@/common/types/paging";

  import FrameCell from "./FrameCell.svelte";

  interface Props {
    algorithm: PagingAlgorithm;
    pageFrameCount: number;
    sequence: number[];
    currentStepIndex: number;
  }

  let { algorithm, pageFrameCount, sequence, currentStepIndex }: Props =
    $props();

  const steps = $derived(
    sequence.length > 0
      ? simulate(sequence, pageFrameCount, algorithm).steps
      : [],
  );
  const currentStep = $derived(steps[currentStepIndex] ?? null);
  const isClock = $derived(algorithm === "clock");

  function cellState(
    page: number | null,
    result: "hit" | "fault" | undefined,
    visitPage: number,
  ): "normal" | "hit" | "loaded" {
    if (page === null || page !== visitPage) return "normal";
    return result === "hit" ? "hit" : "loaded";
  }
</script>

<div
  class={["flex", "flex-1", "min-h-0", "flex-col", "shrink-0", "px-6", "py-8"]}
>
  <div class={["flex", "flex-col", "gap-1", "pb-2"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>状态</p>
    <p class={["truncate", "text-sm", "tabular-nums", "text-muted-foreground"]}>
      第 {currentStepIndex + 1} / {steps.length} 次
    </p>
  </div>

  <div
    class={[
      "flex",
      "h-24",
      "flex-wrap",
      "items-center",
      "justify-center",
      "gap-2",
    ]}
  >
    {#each currentStep.framesAfter as page, frameIndex (frameIndex)}
      <FrameCell
        {page}
        state={cellState(page, currentStep.result, currentStep.page)}
        refBit={isClock ? (currentStep.refBits?.[frameIndex] ?? 0) : undefined}
        pointer={isClock && currentStep.pointer === frameIndex}
      />
    {/each}
  </div>

  <div class={["mt-3", "text-sm"]}>
    <span class={["font-medium"]}>访问页 {currentStep.page}：</span>
    {#if currentStep.result === "hit"}
      <span class={["font-medium", "text-hit"]}>命中页 {currentStep.page}</span>
    {:else}
      <span class={["text-destructive"]}>
        装入页 {currentStep.page}
        {#if currentStep.evictedPage !== null}
          · 淘汰页 {currentStep.evictedPage}
        {/if}
      </span>
    {/if}
  </div>
</div>

<div class={["px-6", "pt-8", "pb-2"]}>
  <p class={["truncate", "text-sm", "font-semibold"]}>历史记录</p>
</div>

<div class={["overflow-x-scroll", "pb-8"]}>
  <Table.Root class={["mx-6"]}>
    <Table.Header
      class={[
        "sticky",
        "top-0",
        "z-10",
        "bg-muted",
        "text-xs",
        "text-muted-foreground",
      ]}
    >
      <Table.Row class={["hover:bg-muted"]}>
        <Table.Head
          class={["h-8", "w-12", "px-2", "py-1", "text-center", "font-medium"]}
        >
          序号
        </Table.Head>
        <Table.Head
          class={["h-8", "w-12", "px-2", "py-1", "text-center", "font-medium"]}
        >
          页号
        </Table.Head>
        <Table.Head class={["h-8", "px-2", "py-1", "text-left", "font-medium"]}>
          访问后页框
        </Table.Head>
        <Table.Head
          class={["h-8", "w-20", "px-2", "py-1", "text-center", "font-medium"]}
        >
          结果
        </Table.Head>
        <Table.Head
          class={["h-8", "w-20", "px-2", "py-1", "text-center", "font-medium"]}
        >
          淘汰
        </Table.Head>
        {#if isClock}
          <Table.Head
            class={[
              "h-8",
              "w-24",
              "px-2",
              "py-1",
              "text-center",
              "font-medium",
            ]}
          >
            引用位
          </Table.Head>
          <Table.Head
            class={[
              "h-8",
              "w-12",
              "px-2",
              "py-1",
              "text-center",
              "font-medium",
            ]}
          >
            指针
          </Table.Head>
        {/if}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {#each steps as step (step.visit)}
        {@const highlighted = step.visit === currentStepIndex + 1}
        <Table.Row
          class={[
            "border-t",
            "border-border/70",
            "transition-colors",
            "duration-300",
            "ease-out",
            "motion-reduce:transition-none",
            highlighted ? "bg-primary/10" : "",
          ]}
        >
          <Table.Cell
            class={[
              "px-2",
              "py-1",
              "text-center",
              "font-mono",
              "text-xs",
              "tabular-nums",
            ]}
          >
            {step.visit}
          </Table.Cell>
          <Table.Cell
            class={[
              "px-2",
              "py-1",
              "text-center",
              "font-mono",
              "font-medium",
              "tabular-nums",
            ]}
          >
            {step.page}
          </Table.Cell>
          <Table.Cell class={["px-2", "py-1"]}>
            <div class={["flex", "flex-nowrap", "gap-1"]}>
              {#each step.framesAfter as page, frameIndex (frameIndex)}
                <FrameCell
                  {page}
                  state={cellState(page, step.result, step.page)}
                  size="sm"
                />
              {/each}
            </div>
          </Table.Cell>
          <Table.Cell class={["px-2", "py-1", "text-center"]}>
            {#if step.result === "hit"}
              <Badge
                variant="outline"
                class={["border-hit", "text-xs", "text-hit"]}
              >
                命中
              </Badge>
            {:else}
              <Badge variant="destructive" class={["text-xs"]}>缺页</Badge>
            {/if}
          </Table.Cell>
          <Table.Cell
            class={[
              "px-2",
              "py-1",
              "text-center",
              "font-mono",
              "text-xs",
              "tabular-nums",
            ]}
          >
            {step.evictedPage ?? "—"}
          </Table.Cell>
          {#if isClock}
            <Table.Cell
              class={[
                "px-2",
                "py-1",
                "text-center",
                "font-mono",
                "text-xs",
                "tabular-nums",
              ]}
            >
              {(step.refBits ?? []).join(" ")}
            </Table.Cell>
            <Table.Cell
              class={[
                "px-2",
                "py-1",
                "text-center",
                "font-mono",
                "text-xs",
                "tabular-nums",
              ]}
            >
              {step.pointer ?? "—"}
            </Table.Cell>
          {/if}
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
</div>
