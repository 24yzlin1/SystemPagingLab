<script lang="ts">
  import type { Component } from "svelte";
  import {
    RiBarChartLine,
    RiCheckLine,
    RiDeleteBinLine,
    RiErrorWarningLine,
    RiPercentLine,
  } from "remixicon-svelte";

  import * as Item from "$lib/components/ui/item";

  interface MetricEntry {
    id: string;
    title: string;
    description: string;
    icon: Component;
  }

  // Experimental principle copy for the introduction; canonical definitions
  // live in src/common/metrics/metrics.ts.
  const metricEntries: MetricEntry[] = [
    {
      id: "hit",
      title: "命中",
      description:
        "访问页已在页框中，页框内容不变，本次访问无需装入新页，缺页次数不增加。",
      icon: RiCheckLine,
    },
    {
      id: "fault",
      title: "缺页",
      description:
        "访问页不在任何页框中，必须装入；页框未满时直接装入空页框，只有页框已满才会发生淘汰。",
      icon: RiErrorWarningLine,
    },
    {
      id: "eviction",
      title: "淘汰",
      description:
        "缺页且所有页框已被占用时，按当前算法移出一个驻留页，再把访问页装入。",
      icon: RiDeleteBinLine,
    },
    {
      id: "fault-count",
      title: "缺页次数",
      description:
        "整条访问序列中发生缺页的次数，等于装入空页框的次数加上淘汰次数。",
      icon: RiBarChartLine,
    },
    {
      id: "fault-rate",
      title: "缺页率",
      description:
        "缺页次数占访问次数的比例，计算为缺页次数 ÷ 访问次数 × 100%。",
      icon: RiPercentLine,
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>实验原理</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      页面置换实验模拟操作系统在有限页框里装入页面的过程。程序按访问序列逐个访问页号：页已经在页框中称为命中；不在页框中称为缺页，需要把该页装入；如果页框已经装满，还要按算法规则移出一页，这就是淘汰。FIFO
      淘汰最早装入的页，LRU 淘汰最久未使用的页，Clock
      从指针处扫描并淘汰第一个引用位为 0
      的页框。缺页次数和缺页率用来衡量不同算法在相同输入下的表现。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each metricEntries as metricEntry (metricEntry.id)}
        {@const MetricIcon = metricEntry.icon}
        <Item.Root class={["px-2"]}>
          <Item.Media
            variant="icon"
            class={["size-8", "rounded-lg", "bg-background"]}
          >
            <MetricIcon />
          </Item.Media>
          <Item.Content>
            <Item.Title>{metricEntry.title}</Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {metricEntry.description}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
