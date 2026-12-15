<script lang="ts">
  import { RiFileDownloadLine, RiFolderDownloadLine } from "remixicon-svelte";
  import { toast } from "svelte-sonner";

  import { Badge } from "$lib/components/ui/badge";
  import { Button } from "$lib/components/ui/button";
  import * as Item from "$lib/components/ui/item";
  import * as Table from "$lib/components/ui/table";
  import { simulateAll } from "@/common/algorithms/simulate";
  import {
    buildRunEvidence,
    createExperimentReport,
  } from "@/common/experiments/report";
  import { verifyRun } from "@/common/experiments/verification";
  import { paging } from "@/common/stores/paging.svelte";
  import { ALGORITHM_LABELS } from "@/common/types/paging";
  import { downloadJson } from "@/common/utils/downloadJson";

  const rows = $derived(
    simulateAll(paging.sequence, paging.pageFrameCount).map((run) => ({
      run,
      verification: verifyRun(run),
    })),
  );

  function exportCurrent() {
    downloadJson("paging-aligned-results.json", {
      schema: "os-paging-lab/member4-alignment/v1",
      generatedAt: new Date().toISOString(),
      manualReview: "pending",
      sequence: paging.sequence,
      frames: paging.pageFrameCount,
      runs: rows.map(({ run }) => buildRunEvidence(run)),
    });
    toast.success("JSON 已导出");
  }

  function exportExperimentReport() {
    downloadJson("paging-36-experiments.json", createExperimentReport());
    toast.success("JSON 已导出");
  }

  function handleExportKey(event: KeyboardEvent, action: () => void) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      action();
    }
  }
</script>

<div class={["min-w-0", "py-8"]}>
  <div class={["px-6", "pb-2"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>三算法对齐与复算</p>
    <p class={["pt-1", "text-sm", "tabular-nums", "text-muted-foreground"]}>
      当前 {paging.pageFrameCount} 页框；每列对应同一次访问，点击列头可定位实验步骤。
    </p>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
  <div
    class={["overflow-x-scroll"]}
    role="region"
    aria-label="三算法逐次访问对齐矩阵"
    tabindex="0"
  >
    <Table.Root class={["mx-6"]}>
      <Table.Caption class={["sr-only"]}>
        三算法在相同输入下的逐步页框、命中缺页和淘汰页；Clock 包含引用位与指针。
      </Table.Caption>
      <Table.Header class={["bg-muted", "text-xs", "text-muted-foreground"]}>
        <Table.Row class={["hover:bg-muted"]}>
          <Table.Head
            scope="col"
            class={[
              "sticky",
              "left-0",
              "z-10",
              "h-8",
              "min-w-24",
              "bg-muted",
              "px-2",
              "py-1",
              "text-left",
              "font-medium",
            ]}
          >
            算法
          </Table.Head>
          {#each paging.sequence as page, index (index)}
            <Table.Head
              scope="col"
              class={["h-8", "min-w-36", "p-0", "text-left", "font-medium"]}
            >
              <Button
                size="xs"
                variant="ghost"
                class={["h-8", "px-2", "font-medium"]}
                aria-label={`定位第 ${index + 1} 次访问，页号 ${page}`}
                onclick={() => {
                  paging.isPlaying = false;
                  paging.currentStepIndex = index;
                }}
              >
                第 {index + 1} 次 · 页 {page}
              </Button>
            </Table.Head>
          {/each}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {#each rows as { run, verification } (run.algorithm)}
          <Table.Row
            class={[
              "border-t",
              "border-border/70",
              "transition-colors",
              "duration-300",
              "ease-out",
              "hover:bg-muted/50",
              "motion-reduce:transition-none",
            ]}
          >
            <Table.Head
              scope="row"
              class={[
                "sticky",
                "left-0",
                "z-10",
                "h-auto",
                "min-w-24",
                "bg-background",
                "px-2",
                "py-2",
                "text-left",
                "align-top",
                "font-normal",
              ]}
            >
              <p class={["text-xs", "font-medium"]}>
                {ALGORITHM_LABELS[run.algorithm]}
              </p>
              <p
                class={[
                  "pt-2",
                  "text-xs",
                  "tabular-nums",
                  "text-muted-foreground",
                ]}
              >
                缺页 {run.stats.faults} 次<br />{run.stats.faultRatePercent}
              </p>
              <p class={["pt-2"]}>
                <Badge
                  variant={verification.passed ? "secondary" : "destructive"}
                >
                  {verification.passed ? "复算通过" : "不通过"}
                </Badge>
              </p>
            </Table.Head>
            {#each run.steps as step, index (step.visit)}
              <Table.Cell
                class={[
                  "px-2",
                  "py-2",
                  "align-top",
                  paging.currentStepIndex === index ? "bg-primary/10" : "",
                ]}
              >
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
                <p class={["pt-2", "font-mono", "text-xs", "tabular-nums"]}>
                  [{step.framesAfter.map((page) => page ?? "—").join(", ")}]
                </p>
                <p class={["pt-2", "text-xs", "tabular-nums"]}>
                  淘汰 {step.evictedPage ?? "—"}
                </p>
                {#if run.algorithm === "clock"}
                  <p class={["pt-2", "font-mono", "text-xs", "tabular-nums"]}>
                    位 {(step.refBits ?? []).join("")} · P={step.pointer}
                  </p>
                {/if}
                <p class={["pt-2", "text-xs", "text-muted-foreground"]}>
                  核对：{verification.steps[index].passed ? "通过" : "不通过"}
                </p>
              </Table.Cell>
            {/each}
          </Table.Row>
        {/each}
      </Table.Body>
    </Table.Root>
  </div>

  <div class={["px-6", "pt-3"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      <Item.Root
        role="button"
        class={["cursor-pointer", "px-2", "hover:bg-background"]}
        onclick={exportCurrent}
        onkeydown={(event) => handleExportKey(event, exportCurrent)}
      >
        <Item.Media
          variant="icon"
          class={["size-8", "rounded-lg", "bg-background"]}
        >
          <RiFileDownloadLine />
        </Item.Media>
        <Item.Content>
          <Item.Title>导出当前对齐结果</Item.Title>
        </Item.Content>
      </Item.Root>
      <Item.Root
        role="button"
        class={["cursor-pointer", "px-2", "hover:bg-background"]}
        onclick={exportExperimentReport}
        onkeydown={(event) => handleExportKey(event, exportExperimentReport)}
      >
        <Item.Media
          variant="icon"
          class={["size-8", "rounded-lg", "bg-background"]}
        >
          <RiFolderDownloadLine />
        </Item.Media>
        <Item.Content>
          <Item.Title>导出 36 组复算</Item.Title>
        </Item.Content>
      </Item.Root>
    </Item.Root>
    <p class={["pt-3", "text-sm", "text-muted-foreground"]}>
      36 组覆盖三类预置序列 × 页框 2–5 ×
      三算法，包含逐步原始结果与独立规则复算状态。人工签核需另行完成。
    </p>
  </div>
</div>
