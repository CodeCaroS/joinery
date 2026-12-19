<script>
  // Load more: the count so far and a button for the next batch. Leave total out when the server doesn't know
  // it (cursor pagination); set done once the last batch came. onmore asks for the next batch;
  // loading keeps the button's width and blocks double clicks.
  import { fill } from "@codecaros/joinery-core/behaviors/pages.js";
  import Button from "./Button.svelte";
  const TEXTS = { status: "Showing {shown} of {total}", statusOpen: "Showing {shown}", more: "Show {step} more", end: "All {total} shown" };
  let { shown = 0, total, step = 20, loading = false, done = false, texts, onmore, class: className, ...rest } = $props();
  const t = $derived({ ...TEXTS, ...texts });
  const known = $derived(typeof total === "number");
  const finished = $derived(done || (known && shown >= total));
  const status = $derived(fill(finished && known ? t.end : known ? t.status : t.statusOpen, { shown, total, step }));
</script>

<div {...rest} class={["jn-more", className]}>
  <p class="jn-more__status" role="status">{status}</p>
  {#if !finished}<Button variant="secondary" {loading} onclick={() => onmore?.()}>{fill(t.more, { step })}</Button>{/if}
</div>
