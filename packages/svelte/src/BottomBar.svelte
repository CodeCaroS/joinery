<script>
  // Bottom navigation bar for compact windows: three to five top-level destinations in the thumb zone.
  // items: [{ href, label, icon?, current? }]. Every item keeps a visible label. The large-window
  // counterpart is NavRail; show one or the other with .jn-compact-only and .jn-wide-only.
  let { label, items, class: className, ...rest } = $props();
</script>

<nav {...rest} class={["jn-bar", className]} aria-label={label}>
  <ul class="jn-bar__list">
    {#each items as item (item.href)}
      <li>
        <a class="jn-bar__item" href={item.href} aria-current={item.current ? "page" : undefined}>
          {#if item.icon}<span class="jn-bar__icon" aria-hidden="true">{item.icon}</span>{/if}
          <span class="jn-bar__label">{item.label}</span>
        </a>
      </li>
    {/each}
  </ul>
</nav>
