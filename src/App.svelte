<script lang="ts">
  import { setContext } from "svelte";
  import { ModeWatcher } from "mode-watcher";

  import { Toaster } from "$lib/components/ui/sonner";
  import * as Tabs from "$lib/components/ui/tabs";

  import IntroduceTab from "./pages/introduce/IntroduceTab.svelte";
  import CompareTab from "./pages/compare/CompareTab.svelte";
  import EvidenceTab from "./pages/evidence/EvidenceTab.svelte";
  import LabTab from "./pages/lab/LabTab.svelte";

  const tabOptions = [
    { value: "introduce", label: "介绍" },
    { value: "lab", label: "实验" },
    { value: "compare", label: "对照" },
    { value: "evidence", label: "证据" },
  ];

  let activeTab = $state("introduce");
  let headerHeight = $state(0);
  let tabBarHeight = $state(0);
  let screenHeight = $state(window.innerHeight);

  const availableHeight = $derived(
    Math.max(0, screenHeight - headerHeight - tabBarHeight),
  );

  setContext("app:available-height", {
    get value(): number {
      return availableHeight;
    },
  });

  $effect(() => {
    const updateScreenHeight = () => {
      screenHeight = window.innerHeight;
    };
    updateScreenHeight();
    window.addEventListener("resize", updateScreenHeight);
    return () => window.removeEventListener("resize", updateScreenHeight);
  });
</script>

<ModeWatcher />
<Toaster position="top-center" />

<header
  bind:clientHeight={headerHeight}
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
    bind:clientHeight={tabBarHeight}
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

  {#if activeTab === "introduce"}
    <IntroduceTab />
  {/if}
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
