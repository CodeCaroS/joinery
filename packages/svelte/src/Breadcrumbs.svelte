<script>
  // Breadcrumbs: the current page and its ancestors in the hierarchy, starting at home. items: [{ href, label }],
  // the last one is the current page: shown as text with aria-current, never as a link.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import IconText from "./IconText.svelte";
  let { label = "Breadcrumb", items, class: className, ...rest } = $props();
</script>

<nav {...rest} class={["jn-crumbs", className]} aria-label={label}>
  <ol class="jn-crumbs__list">
    {#each items as item, i (item.href ?? item.label)}
      <li class="jn-crumbs__item">
        {#if i === items.length - 1}
          <span class="jn-crumbs__current" aria-current="page"><IconText icons={item}>{item.label}</IconText></span>
        {:else}
          <a class="jn-crumbs__link" href={safeHref(item.href)}><IconText icons={item}>{item.label}</IconText></a>
        {/if}
      </li>
    {/each}
  </ol>
</nav>
