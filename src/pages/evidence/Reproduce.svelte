<script lang="ts">
  import * as Avatar from "$lib/components/ui/avatar";
  import * as Item from "$lib/components/ui/item";

  interface ReproduceStep {
    id: string;
    title: string;
    description: string;
    command?: string;
  }

  const reproduceSteps: ReproduceStep[] = [
    {
      id: "install",
      title: "安装依赖",
      description: "在仓库根目录执行：",
      command: "npm install",
    },
    {
      id: "start",
      title: "启动页面",
      description: "启动本地开发服务器：",
      command: "npm run dev",
    },
    {
      id: "restore",
      title: "还原输入",
      description:
        "打开实验页，在设置中输入要复现的访问序列，并设置相同的页框数。",
    },
    {
      id: "verify",
      title: "逐步核对",
      description:
        "切换 FIFO / LRU / Clock，用播放条逐步核对命中、缺页与淘汰标记；在对照页查看三种算法的缺页次数对比。",
    },
  ];
</script>

<div class={["flex", "flex-col", "gap-2", "py-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>本地复现</p>
  </div>

  <div class={["px-6"]}>
    <p class={["text-sm", "leading-7", "text-muted-foreground"]}>
      复现只依赖仓库本身与浏览器，不需要后端或联网服务。
    </p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each reproduceSteps as step, position (step.id)}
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
              {#if step.command}
                <code
                  class={[
                    "mt-1",
                    "block",
                    "w-fit",
                    "rounded-md",
                    "bg-background",
                    "px-1.5",
                    "py-0.5",
                    "font-mono",
                    "text-xs",
                  ]}
                >
                  {step.command}
                </code>
              {/if}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
