<script lang="ts">
  import type { Component } from "svelte";
  import { RiCheckLine, RiEditLine, RiForbidLine } from "remixicon-svelte";

  import * as Avatar from "$lib/components/ui/avatar";
  import * as Item from "$lib/components/ui/item";

  import { MODEL_ASSUMPTIONS } from "@/common/types/paging";

  interface ConclusionEntry {
    id: string;
    title: string;
    summary: string;
    condition: string;
    limitation: string;
    icon: Component;
  }

  // Qualitative conclusions only: conditions and limits are kept, measured
  // numbers and source files are intentionally not shown on this page.
  const conclusionEntries: ConclusionEntry[] = [
    {
      id: "adopt",
      title: "多给一页框，缺页不一定更少",
      summary:
        "FIFO 只按装入顺序淘汰，页框数变化会改变淘汰对象；在特定访问序列下，增加页框反而会增加缺页，即 Belady 异常。",
      condition:
        "非栈算法（如 FIFO）配合特定访问序列，并在同一输入上对比不同页框数。",
      limitation:
        "反转只在具体序列与实验页框范围内观察到，不能推广为算法普遍更差。",
      icon: RiCheckLine,
    },
    {
      id: "revise",
      title: "「页框越多缺页一定越少」修正为「仅对栈算法成立」",
      summary:
        "LRU 按最近使用顺序淘汰，F 个页框的驻留集合总是 F+1 个页框驻留集合的子集，因此页框增加时原本命中的访问不会变成缺页。",
      condition: "LRU 等具有栈性质的算法；比较时必须使用同一访问序列。",
      limitation:
        "栈性质只保证缺页次数不增加，不保证 LRU 在任何输入下都优于其他算法。",
      icon: RiEditLine,
    },
    {
      id: "reject",
      title: "「Clock 等价于 FIFO」与「某算法普遍最优」",
      summary:
        "Clock 用引用位近似 LRU，淘汰路径由指针位置与引用位规则决定；与 FIFO 淘汰顺序重合只是特定序列下的巧合，不能视为等价。单条序列也不足以给出普遍最优的算法排名。",
      condition: "算法比较只在相同输入、相同页框数、相同规则声明下成立。",
      limitation:
        "Clock 的缺页次数依赖事先声明的引用位更新与指针推进规则，换一套规则会得到不同轨迹。",
      icon: RiForbidLine,
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>结论与边界</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      以下结论只保留定性判断，并同时给出适用条件与局限；判断来自人工推演与规则复算的共同结果，超出条件的输入需要重新实验。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each conclusionEntries as entry (entry.id)}
        {@const ConclusionIcon = entry.icon}
        <Item.Root class={["px-2"]}>
          <Item.Media
            variant="icon"
            class={["size-8", "rounded-lg", "bg-background"]}
          >
            <ConclusionIcon />
          </Item.Media>
          <Item.Content>
            <Item.Title class={["line-clamp-none"]}>
              {entry.title}
            </Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {entry.summary}
            </Item.Description>
            <p class={["text-xs", "leading-5", "text-muted-foreground"]}>
              适用条件：{entry.condition}
            </p>
            <p class={["text-xs", "leading-5", "text-muted-foreground"]}>
              局限：{entry.limitation}
            </p>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>实验边界</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      以下模型假设限定了结论的适用范围；超出假设时，本页结论不直接成立。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each MODEL_ASSUMPTIONS as assumption, position (assumption.id)}
        <Item.Root class={["px-2"]}>
          <Item.Media class={["size-8"]}>
            <Avatar.Root class={["rounded-lg"]}>
              <Avatar.Fallback>{position + 1}</Avatar.Fallback>
            </Avatar.Root>
          </Item.Media>
          <Item.Content>
            <Item.Title>{assumption.title}</Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {assumption.detail}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
