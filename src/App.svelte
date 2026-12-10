<script lang="ts">
  import * as Tabs from "$lib/components/ui/tabs";

  import CompareTab from "./pages/compare/CompareTab.svelte";
  import EvidenceTab from "./pages/evidence/EvidenceTab.svelte";
  import LabTab from "./pages/lab/LabTab.svelte";

  const tabOptions = [
    { value: "lab", label: "实验" },
    { value: "compare", label: "对照" },
    { value: "evidence", label: "证据" },
  ];

  let activeTab = $state("lab");
</script>

<header
  class={[
    "h-14",
    "px-6",
    "sticky",
    "z-9",
    "top-0",
    "bg-background",
    "flex",
    "items-center",
    "bg-background/80",
    "backdrop-blur-xs",
  ]}
>
  <p class={["truncate", "text-sm", "font-semibold"]}>页面置换实验</p>
</header>

<main class={["max-w-211", "mx-auto"]}>
  <div
    class={[
      "z-9",
      "sticky",
      "top-14",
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
      <Tabs.Root bind:value={activeTab} class={["w-full"]}>
        <Tabs.List>
          {#each tabOptions as tab (tab.value)}
            <Tabs.Trigger value={tab.value}>{tab.label}</Tabs.Trigger>
          {/each}
        </Tabs.List>
      </Tabs.Root>
    </div>
  </div>

  {#if activeTab === "lab"}
    <LabTab />
  {/if}
  {#if activeTab === "compare"}
    <CompareTab />
  {/if}
  {#if activeTab === "evidence"}
    <EvidenceTab />
  {/if}
</main>
