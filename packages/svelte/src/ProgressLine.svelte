<script>
  // Progress line. value 0 to 100; leave it out while the amount is unknown. The fill is set through the CSSOM,
  // not a style attribute, so a strict Content Security Policy needs no 'unsafe-inline' for it.
  import { setVar } from "@codecaros/joinery-core/behaviors/css-var.js";
  let { label, value, class: className, ...rest } = $props();
  const known = $derived(typeof value === "number");
  const pct = $derived(known ? Math.min(100, Math.max(0, value)) : undefined);
  let el = $state(null);
  $effect(() => setVar(el, "--jn-progress", known ? `${pct}%` : undefined));
</script>

<div
  {...rest}
  bind:this={el}
  class={["jn-progress", !known && "jn-progress--indeterminate", className]}
  role="progressbar"
  aria-label={label}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow={known ? String(pct) : undefined}
><span class="jn-progress__fill"></span></div>
