<script lang="ts">
  /* eslint-disable prefer-const -- Svelte 5 的 $props() 解构必须用 let 才能保持 props 响应式；ESLint 无法识别该语义 */
  import { Badge } from "$lib/components/ui/badge/index.js";
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Item from "$lib/components/ui/item/index.js";

  /**
   * A2 假设投票（成员一）
   * 页面规范：投票题「多给一页框，缺页一定更少吗？」+ 两个按钮；
   * 投票结果在首次运行完成后才显示；票数只在本地统计，不持久化。
   * 结论口径：不一定。证据见 evidence/成员一/03_12步手推表.md 第 11 节。
   */

  type VoteChoice = "always" | "not-always";

  interface Props {
    /** 首次运行是否已完成；为 false 时只记录投点、不揭晓结果。 */
    hasRun?: boolean;
    /** 由控制条/对照区传入的本组当前输入对照说明；缺省使用 12 步手推例。 */
    comparisonSummary?: string;
  }

  let {
    hasRun = false,
    comparisonSummary = "本组 12 步手推例：FIFO 3 帧 9 次 → 4 帧 10 次（反而增加）；LRU 10 次 → 8 次（栈性质保证不增）。",
  }: Props = $props();

  let votes = $state<Record<VoteChoice, number>>({
    always: 0,
    "not-always": 0,
  });
  let myChoice = $state<VoteChoice | null>(null);

  const totalVotes = $derived(votes.always + votes["not-always"]);
  const notAlwaysVotes = $derived(votes["not-always"]);

  const choiceLabel: Record<VoteChoice, string> = {
    always: "一定更少",
    "not-always": "不一定",
  };

  const voteChoices: VoteChoice[] = ["always", "not-always"];

  function castVote(choice: VoteChoice): void {
    if (myChoice === null) {
      votes[choice] += 1;
    } else if (myChoice !== choice) {
      votes[myChoice] -= 1;
      votes[choice] += 1;
    }
    myChoice = choice;
  }
</script>

<Item.Root variant="muted" class="flex-col items-stretch gap-3">
  <div class="flex w-full flex-wrap items-start justify-between gap-2">
    <div class="space-y-0.5">
      <p class="text-xs tracking-wide text-muted-foreground">
        动手想一想 · 答辩投票
      </p>
      <p class="text-base text-foreground">多给一页框，缺页一定更少吗？</p>
    </div>
    <Badge variant="outline">
      {hasRun ? "已运行 · 结果已揭晓" : "首次运行后显示结果"}
    </Badge>
  </div>

  <div class="flex flex-wrap items-center gap-2">
    {#each voteChoices as choice (choice)}
      <Button
        variant={myChoice === choice ? "default" : "secondary"}
        aria-pressed={myChoice === choice}
        onclick={() => castVote(choice)}
      >
        {choiceLabel[choice]}
      </Button>
    {/each}
    {#if myChoice !== null}
      <span class="text-xs text-muted-foreground">
        你选了「{choiceLabel[myChoice]}」；本页只做本地统计，不改变实验参数。
      </span>
    {/if}
  </div>

  {#if hasRun}
    <div
      class="w-full space-y-1.5 rounded-xl border border-border bg-background/70 p-3"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-sm font-medium text-foreground">结果：不一定。</span>
        <Badge variant="destructive">FIFO 可能「多 1 帧反而更差」</Badge>
        <Badge variant="secondary">LRU 由栈性质保证不增</Badge>
      </div>
      <p class="text-xs leading-6 text-muted-foreground">{comparisonSummary}</p>
      <p class="text-xs leading-6 text-muted-foreground">
        页框增加对 FIFO 不保证单调（Belady 异常）；对 LRU
        由栈性质保证缺页次数不增。结论必须带输入条件，
        不能写成「某算法普遍最优」。
      </p>
      {#if totalVotes > 0}
        <p class="font-mono text-xs tabular-nums text-foreground">
          本地投票统计：一定更少 {votes.always} 票 / 不一定
          {notAlwaysVotes} 票
        </p>
      {/if}
    </div>
  {:else}
    <p class="text-xs text-muted-foreground">
      先运行一次，再揭晓本组结果；揭晓依据见证据 03_12步手推表.md 第 11 节。
    </p>
  {/if}
</Item.Root>
