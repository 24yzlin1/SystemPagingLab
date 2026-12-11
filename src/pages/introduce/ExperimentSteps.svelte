<script lang="ts">
  import * as Avatar from "$lib/components/ui/avatar";
  import * as Item from "$lib/components/ui/item";

  interface StepEntry {
    id: string;
    order: string;
    title: string;
    description: string;
  }

  // The three steps mirror the experiment flow: choose a case, set parameters,
  // then inspect the trace.
  const stepEntries: StepEntry[] = [
    {
      id: "choose-case",
      order: "1",
      title: "选案例",
      description: "从预置序列开始，或粘贴自己的访问序列。",
    },
    {
      id: "set-parameters",
      order: "2",
      title: "设参数",
      description: "设置页框数量，切换 FIFO、LRU 或 Clock。",
    },
    {
      id: "read-trace",
      order: "3",
      title: "看轨迹",
      description: "逐次查看命中、缺页与淘汰，核对每一步。",
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>三步开始实验</p>
  </div>

  <div class={["px-2"]}>
    {#each stepEntries as stepEntry (stepEntry.id)}
      <Item.Root>
        <Item.Media class={["size-8"]}>
          <Avatar.Root class={["rounded-lg"]}>
            <Avatar.Fallback>{stepEntry.order}</Avatar.Fallback>
          </Avatar.Root>
        </Item.Media>
        <Item.Content>
          <Item.Title>{stepEntry.title}</Item.Title>
          <Item.Description>{stepEntry.description}</Item.Description>
        </Item.Content>
      </Item.Root>
    {/each}
  </div>
</div>
