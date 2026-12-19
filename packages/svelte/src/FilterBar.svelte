<script>
  // Filter bar: the controls that narrow a list (search, Select, FilterChips, ActiveFilters) as children,
  // and one line with the result count, announced politely. sticky keeps it at the top; it then reports
  // its height so focused elements scroll into view below it. label names the region.
  import { watchStickyHeight } from "@codecaros/joinery-core/behaviors/chips.js";
  let { label = "Filters", result, sticky = false, class: className, children, ...rest } = $props();
  let el = $state();
  $effect(() => (sticky ? watchStickyHeight(el) : undefined));
</script>

<section {...rest} bind:this={el} class={["jn-filterbar", sticky && "jn-filterbar--sticky", className]} aria-label={label}>
  <div class="jn-filterbar__controls">{@render children?.()}</div>
  <p class="jn-filterbar__result" role="status">{result}</p>
</section>
