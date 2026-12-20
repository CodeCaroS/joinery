<script>
  // Stat tile. compare is required on purpose: a number without a comparison changes no decision.
  // flag marks the outlier: a line for the eye, flagLabel in words for screen readers.
  let { label, value, compare, flag = false, flagLabel = "Needs attention", class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-stat", flag && "jn-stat--flag", className]}>
  <p class="jn-stat__label">{label}</p>
  <p class="jn-stat__value">{value}</p>
  <p class="jn-stat__compare">{compare}</p>
  {#if flag}<p class="jn-sr">{flagLabel}</p>{/if}
</div>
