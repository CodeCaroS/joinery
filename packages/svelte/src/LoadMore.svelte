<script>
  // Load more: the count so far and a button for the next batch. Leave total out when the server doesn't know
  // it (cursor pagination); set done once the last batch came. onmore asks for the next batch;
  // loading keeps the button's width and blocks double clicks.
  import { fill, keepFocusIn } from "@codecaros/joinery-core/behaviors/pages.js";
  import Button from "./Button.svelte";
  const TEXTS = { status: "Showing {shown} of {total}", statusOpen: "Showing {shown}", more: "Show {step} more", end: "All {total} shown" };
  let { shown = 0, total, step = 20, loading = false, done = false, texts, iconStart, iconEnd, onmore, class: className, ...rest } = $props();
  const t = $derived({ ...TEXTS, ...texts });
  const known = $derived(typeof total === "number");
  const finished = $derived(done || (known && shown >= total));
  let root;
  $effect(() => keepFocusIn(root, where => where.querySelector(".jn-more__status")));
  const status = $derived(fill(finished && known ? t.end : known ? t.status : t.statusOpen, { shown, total, step }));
</script>

<div {...rest} bind:this={root} class={["jn-more", className]}>
  <p class="jn-more__status" role="status">{status}</p>
  {#if !finished}<Button variant="secondary" {loading} {iconStart} {iconEnd} onclick={() => onmore?.()}>{fill(t.more, { step })}</Button>{/if}
</div>
