<script>
  // Navigation rail. items: [{ href, label, icon?, current? }]. Three to seven top-level destinations.
  // Every item keeps a visible label; icon is optional content above it.
  let { label, items, class: className, ...rest } = $props();
</script>

<nav {...rest} class={["jn-rail", className]} aria-label={label}>
  <ul class="jn-rail__list">
    {#each items as item (item.href)}
      <li>
        <a class="jn-rail__item" href={item.href} aria-current={item.current ? "page" : undefined}>
          {#if item.icon}<span class="jn-rail__icon" aria-hidden="true">{item.icon}</span>{/if}
          <span class="jn-rail__label">{item.label}</span>
        </a>
      </li>
    {/each}
  </ul>
</nav>
