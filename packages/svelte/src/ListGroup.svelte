<script>
  // List group: heading (level 2 to 4) with the number of items, the rows (children: ListRow), and with moreHref a
  // link to all of them when only some are shown.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  let { title, count, level = 2, moreHref, moreLabel = "Show all", class: className, children, ...rest } = $props();
  const h = $derived(`h${Math.min(4, Math.max(2, Number(level) || 2))}`);
  const hasCount = $derived(count !== undefined && count !== null);
</script>

<section {...rest} class={["jn-group", className]}>
  <svelte:element this={h} class="jn-group__title">{title} {#if hasCount}<span class="jn-group__count">{count}</span>{/if}</svelte:element>
  <ul class="jn-group__list">{@render children?.()}</ul>
  {#if moreHref}<a class="jn-group__more" href={safeHref(moreHref)}>{hasCount ? `${moreLabel} ${count}` : moreLabel}</a>{/if}
</section>
