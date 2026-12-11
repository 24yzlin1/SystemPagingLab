<script lang="ts">
  import * as Avatar from "$lib/components/ui/avatar";
  import * as Item from "$lib/components/ui/item";
  import { GENERAL_OBSERVATIONS } from "@/common/metrics/observations";
</script>

<div class={["flex", "flex-col", "gap-2", "pb-8"]}>
  <div class={["px-6"]}>
    <p class={["truncate", "text-sm", "font-semibold"]}>观察要点</p>
  </div>

  <div class={["px-6"]}>
    <Item.Root variant="muted" class={["flex-col", "items-stretch", "p-2"]}>
      {#each GENERAL_OBSERVATIONS as observation, position (observation.id)}
        <Item.Root class={["px-2"]}>
          <Item.Media class={["size-8"]}>
            <Avatar.Root class={["rounded-lg"]}>
              <Avatar.Fallback>{position + 1}</Avatar.Fallback>
            </Avatar.Root>
          </Item.Media>
          <Item.Content>
            <Item.Title>{observation.title}</Item.Title>
            <Item.Description class={["line-clamp-none"]}>
              {observation.detail}
            </Item.Description>
          </Item.Content>
        </Item.Root>
      {/each}
    </Item.Root>
  </div>
</div>
