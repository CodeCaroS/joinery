<script>
  // Navigation rail. items: [{ href, label, icon?, current? }]. Three to seven top-level destinations.
  // Every item keeps a visible label; icon is optional content above it.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import DrawIcon from "./DrawIcon.svelte";
  import IconText from "./IconText.svelte";
  let { label, items, class: className, ...rest } = $props();
</script>

<nav {...rest} class={["jn-rail", className]} aria-label={label}>
  <ul class="jn-rail__list">
    {#each items as item (item.href)}
      <li>
        <a class="jn-rail__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}>
          {#if item.icon}<span class="jn-rail__icon" aria-hidden="true"><DrawIcon icon={item.icon} /></span>{/if}
          <span class="jn-rail__label"><IconText icons={item}>{item.label}</IconText></span>
        </a>
      </li>
    {/each}
  </ul>
</nav>
