<script lang="ts">
  import type { Component } from "svelte";
  import { RiLoopRightLine, RiStackLine, RiTimeLine } from "remixicon-svelte";

  import * as Item from "$lib/components/ui/item";

  interface AlgorithmEntry {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    icon: Component;
  }

  // Short descriptions of the three replacement strategies used in the lab.
  const algorithmEntries: AlgorithmEntry[] = [
    {
      id: "fifo",
      title: "FIFO",
      subtitle: "先进先出",
      description:
        "淘汰最早装入页框的页，只按装入顺序选择；增加页框时可能出现缺页反而更多的 Belady 异常。",
      icon: RiStackLine,
    },
    {
      id: "lru",
      title: "LRU",
      subtitle: "最近最少使用",
      description:
        "淘汰最久没有被访问的页，依据访问历史选择；页框增加时缺页次数不会变多。",
      icon: RiTimeLine,
    },
    {
      id: "clock",
      title: "Clock",
      subtitle: "时钟置换",
      description:
        "把页框围成环，指针依次扫描，淘汰第一个引用位为 0 的页框；扫描时把经过的引用位清零。",
      icon: RiLoopRightLine,
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>三种算法</p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each algorithmEntries as algorithmEntry (algorithmEntry.id)}
        {@const AlgorithmIcon = algorithmEntry.icon}
        <Item.Root class={["px-2"]}>
          <Item.Media
            variant="icon"
            class={["size-8", "rounded-lg", "bg-background"]}
          >
            <AlgorithmIcon />
          </Item.Media>
          <Item.Content>
            <Item.Title>
              {algorithmEntry.title} · {algorithmEntry.subtitle}
            </Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {algorithmEntry.description}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
