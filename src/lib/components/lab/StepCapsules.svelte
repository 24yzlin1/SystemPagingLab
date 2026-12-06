<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 的 $props() 解构必须用 let 才能保持 props 响应式；ESLint 无法识别该语义 */
  import { Badge } from "$lib/components/ui/badge/index.js";

  /**
   * A1 步骤胶囊（成员一）
   * 页面规范：实验 Tab 顶部一行三个胶囊「① 选案例 ② 设参数 ③ 看轨迹」；
   * 只做定位，不可点击跳转；编号与页面分区顺序一致。
   */

  interface Props {
    /** 当前所处步骤（1–3）；0 表示未定位。只影响高亮，不产生跳转。 */
    active?: 1 | 2 | 3 | 0;
  }

  let { active = 0 }: Props = $props();

  interface StepCapsule {
    index: string;
    order: 1 | 2 | 3;
    label: string;
    hint: string;
  }

  const capsules: StepCapsule[] = [
    { index: "①", order: 1, label: "选案例", hint: "预置序列 / 自定义输入" },
    { index: "②", order: 2, label: "设参数", hint: "页框 2–5 / 播放控制" },
    { index: "③", order: 3, label: "看轨迹", hint: "逐次访问 / 标记与核对" },
  ];
</script>

<div class="space-y-1.5">
  <nav aria-label="实验步骤（仅定位，不跳转）" class="flex flex-wrap gap-2">
    {#each capsules as capsule (capsule.order)}
      <div
        class={[
          "flex min-w-40 flex-1 items-center gap-2 rounded-2xl border px-3 py-2",
          active === capsule.order
            ? "border-primary/40 bg-primary/5"
            : "border-border bg-card",
        ]}
        aria-current={active === capsule.order ? "step" : undefined}
      >
        <Badge
          variant={active === capsule.order ? "default" : "outline"}
          class="h-7 w-7 shrink-0 justify-center rounded-full p-0 font-mono text-sm tabular-nums"
        >
          {capsule.index}
        </Badge>
        <div class="min-w-0">
          <p class="text-sm leading-tight font-medium">{capsule.label}</p>
          <p class="text-xs text-muted-foreground">{capsule.hint}</p>
        </div>
      </div>
    {/each}
  </nav>
  <p class="text-xs text-muted-foreground">
    步骤胶囊只用于定位，不点击跳转；实际参数在控制条设置。
  </p>
</div>
