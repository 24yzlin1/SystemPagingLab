<script lang="ts">
  import * as Tabs from "$lib/components/ui/tabs";

  import ConclusionAndBoundaries from "./ConclusionAndBoundaries.svelte";
  import Reproduce from "./Reproduce.svelte";
  import VerificationMethod from "./VerificationMethod.svelte";

  const evidenceTabs = [
    { value: "conclusion", label: "结论与边界" },
    { value: "verification", label: "验证方法" },
    { value: "reproduce", label: "本地复现" },
  ];

  let activeEvidenceTab = $state("conclusion");
</script>

<div
  class={[
    "z-9",
    "sticky",
    "top-28",
    "h-14",
    "px-6",
    "flex",
    "items-center",
    "gap-4",
    "bg-background/80",
    "backdrop-blur-xs",
  ]}
>
  <div class={["grow", "overflow-x-scroll", "overflow-y-hidden"]}>
    <Tabs.Root bind:value={activeEvidenceTab} class={["w-full"]}>
      <Tabs.List>
        {#each evidenceTabs as tab (tab.value)}
          <Tabs.Trigger value={tab.value}>{tab.label}</Tabs.Trigger>
        {/each}
      </Tabs.List>
    </Tabs.Root>
  </div>
</div>

{#if activeEvidenceTab === "conclusion"}
  <ConclusionAndBoundaries />
{/if}
{#if activeEvidenceTab === "verification"}
  <VerificationMethod />
{/if}
{#if activeEvidenceTab === "reproduce"}
  <Reproduce />
{/if}
