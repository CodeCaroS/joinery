<script>
  // Progress line. value 0 to 100; leave it out while the amount is unknown.
  let { label, value, class: className, ...rest } = $props();
  const known = $derived(typeof value === "number");
  const pct = $derived(known ? Math.min(100, Math.max(0, value)) : undefined);
</script>

<div
  {...rest}
  class={["jn-progress", !known && "jn-progress--indeterminate", className]}
  role="progressbar"
  aria-label={label}
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow={known ? String(pct) : undefined}
  style:--jn-progress={known ? `${pct}%` : undefined}
><span class="jn-progress__fill"></span></div>
