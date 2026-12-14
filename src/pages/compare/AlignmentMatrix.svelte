<script lang="ts">
  import { Badge } from "$lib/components/ui/badge";
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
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
  }
</script>

<Card.Root class="min-w-0">
  <Card.Header>
    <Card.Title><h2>三算法对齐与复算</h2></Card.Title>
    <Card.Description>
      当前 {paging.pageFrameCount} 页框；每列对应同一次访问，点击列头可定位实验步骤。
    </Card.Description>
  </Card.Header>
  <Card.Content class="min-w-0">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
    <div
      class="max-w-full overflow-x-auto"
      role="region"
      aria-label="三算法逐次访问对齐矩阵"
      tabindex="0"
    >
      <table class="w-full border-collapse text-xs">
        <caption class="sr-only">
          三算法在相同输入下的逐步页框、命中缺页和淘汰页；Clock
          包含引用位与指针。
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              class="sticky left-0 z-1 min-w-24 bg-background p-2 text-left"
            >
              算法
            </th>
            {#each paging.sequence as page, index (index)}
              <th scope="col" class="min-w-36 p-2 text-left">
                <Button
                  size="sm"
                  variant={paging.currentStepIndex === index
                    ? "default"
                    : "secondary"}
                  aria-label={`定位第 ${index + 1} 次访问，页号 ${page}`}
                  onclick={() => {
                    paging.isPlaying = false;
                    paging.currentStepIndex = index;
                  }}
                >
                  第 {index + 1} 次 · 页 {page}
                </Button>
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as { run, verification } (run.algorithm)}
            <tr class="border-t border-border">
              <th
                scope="row"
                class="sticky left-0 z-1 bg-background p-2 text-left align-top"
              >
                <div class="flex flex-col items-start gap-2">
                  <span>{ALGORITHM_LABELS[run.algorithm]}</span>
                  <span class="font-normal text-muted-foreground">
                    缺页 {run.stats.faults} 次<br />{run.stats.faultRatePercent}
                  </span>
                  <Badge
                    variant={verification.passed ? "secondary" : "destructive"}
                  >
                    {verification.passed ? "复算通过" : "不通过"}
                  </Badge>
                </div>
              </th>
              {#each run.steps as step, index (step.visit)}
                <td
                  class={paging.currentStepIndex === index
                    ? "bg-muted p-2 align-top"
                    : "p-2 align-top"}
                >
                  <div class="flex flex-col items-start gap-2">
                    <Badge
                      variant={step.result === "hit"
                        ? "secondary"
                        : "destructive"}
                    >
                      {step.result === "hit" ? "命中" : "缺页"}
                    </Badge>
                    <span class="whitespace-nowrap font-mono">
                      [{step.framesAfter.map((page) => page ?? "—").join(", ")}]
                    </span>
                    <span>淘汰 {step.evictedPage ?? "—"}</span>
                    {#if run.algorithm === "clock"}<span class="font-mono">
                        位 {(step.refBits ?? []).join("")} · P={step.pointer}
                      </span>{/if}
                    <span class="text-muted-foreground">
                      核对：{verification.steps[index].passed
                        ? "通过"
                        : "不通过"}
                    </span>
                  </div>
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </Card.Content>
  <Card.Footer class="flex flex-col items-start gap-3">
    <div class="flex flex-wrap gap-2">
      <Button onclick={exportCurrent}>导出当前对齐结果</Button>
      <Button
        variant="secondary"
        onclick={() =>
          downloadJson("paging-36-experiments.json", createExperimentReport())}
      >
        导出 36 组复算
      </Button>
    </div>
    <p class="text-xs text-muted-foreground">
      36 组覆盖三类预置序列 × 页框 2–5 ×
      三算法，包含逐步原始结果与独立规则复算状态。人工签核需另行完成。
    </p>
  </Card.Footer>
</Card.Root>
