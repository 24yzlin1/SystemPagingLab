<script lang="ts">
  import * as Avatar from "$lib/components/ui/avatar";
  import { Badge } from "$lib/components/ui/badge";
  import * as Item from "$lib/components/ui/item";

  import { METRIC_INVARIANTS } from "@/common/metrics/metrics";

  interface VerificationStep {
    id: string;
    title: string;
    description: string;
  }

  const verificationSteps: VerificationStep[] = [
    {
      id: "hand-trace",
      title: "人工推演",
      description:
        "按声明的置换规则逐个访问推演，记录访问页、结果、淘汰页、访问后页框与累计缺页次数。",
    },
    {
      id: "rule-replay",
      title: "规则复算",
      description:
        "用同一套规则重新推演同一序列，逐格比对每一步的结果、淘汰页与页框快照。",
    },
    {
      id: "invariants",
      title: "不变量核对",
      description:
        "检查命中与缺页之和、淘汰次数上限、淘汰页的前后驻留状态等关系，发现漏计、重复计与淘汰标记错误。",
    },
    {
      id: "boundaries",
      title: "边界核对",
      description:
        "Clock 核对引用位全 1 清零与指针绕回；LRU 核对栈性质；FIFO 核对 Belady 反转的出现条件。",
    },
    {
      id: "single-source",
      title: "页面一致性",
      description:
        "实验页只从同一份逐步记录计算统计，轨迹与统计共用一套数据，不维护第二套口径。",
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>核对流程</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      页面结论按同一套规则先人工推演、再逐格复算核对；轨迹与统计使用同一份逐步记录。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each verificationSteps as step, position (step.id)}
        <Item.Root class={["px-2"]}>
          <Item.Media class={["size-8"]}>
            <Avatar.Root class={["rounded-lg"]}>
              <Avatar.Fallback>{position + 1}</Avatar.Fallback>
            </Avatar.Root>
          </Item.Media>
          <Item.Content>
            <Item.Title>{step.title}</Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {step.description}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>指标不变量</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      以下关系在每次运行与导出前都应成立，用来发现漏计、重复计与淘汰标记错误。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each METRIC_INVARIANTS as invariant (invariant.id)}
        <Item.Root class={["px-2"]}>
          <Item.Media class={["size-8"]}>
            <Badge variant="outline">{invariant.id}</Badge>
          </Item.Media>
          <Item.Content>
            <Item.Title class={["line-clamp-none"]}>
              {invariant.statement}
            </Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              核对用途：{invariant.usage}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
