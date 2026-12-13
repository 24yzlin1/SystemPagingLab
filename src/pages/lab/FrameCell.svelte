<script lang="ts">
  interface Props {
    page: number | null;
    state?: "normal" | "hit" | "loaded";
    size?: "default" | "sm";
    refBit?: number;
    pointer?: boolean;
  }

  let {
    page,
    state = "normal",
    size = "default",
    refBit,
    pointer = false,
  }: Props = $props();
</script>

<div
  class={[
    "flex",
    "flex-col",
    "items-center",
    "justify-center",
    "rounded-full",
    "border",
    "transition-all",
    "duration-300",
    "ease-out",
    "motion-reduce:transition-none",
    "font-mono",
    "tabular-nums",
    size === "sm" ? "size-7 text-xs" : "size-14 text-sm",
    page === null ? "border-dashed border-border text-muted-foreground" : "",
    page !== null && state === "hit"
      ? "border-hit bg-hit/15 font-semibold text-hit"
      : "",
    page !== null && state === "hit" && size !== "sm"
      ? "ring-1 ring-hit/40"
      : "",
    page !== null && state === "loaded"
      ? "border-destructive bg-destructive/10 font-semibold text-destructive"
      : "",
    page !== null && state === "normal"
      ? "border-primary/60 bg-primary/5 text-foreground"
      : "",
  ]}
>
  <span>{page ?? "·"}</span>
  {#if refBit !== undefined}
    <span class={["text-[11px]", "text-muted-foreground"]}>
      {refBit}{pointer ? " ←" : ""}
    </span>
  {/if}
</div>
