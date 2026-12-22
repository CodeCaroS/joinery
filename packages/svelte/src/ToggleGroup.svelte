<script>
  // ToggleGroup: a toolbar of toggle buttons that are each on or off (Bold, Italic, Underline). label names
  // the toolbar. items: [{ value, label }], with { separator: true } between groups. bind:value holds the
  // array of pressed values; onchange gets it. The toolbar is one Tab stop; the arrow keys move between its
  // buttons. One choice out of several is a SegmentedControl (or radio buttons in a form), not this.
  import { toggleItemFromKey, toggleValue, tabStop } from "@codecaros/joinery-core/behaviors/toggle-group.js";
  import IconText from "./IconText.svelte";
  let { label, items, value = $bindable(), onchange, class: className, ...rest } = $props();
  let focused = $state();
  const order = $derived(items.filter(i => !i.separator).map(i => i.value));
  const stop = $derived(tabStop(items, focused));
  const toggle = item => { value = toggleValue(value, item, order); onchange?.(value); };
  const onkeydown = event => {
    const item = toggleItemFromKey(event, event.currentTarget);
    if (!item) return;
    focused = item.dataset.value;
    item.focus();
  };
</script>

<div {...rest} class={["jn-toggle-group", className]} role="toolbar" aria-label={label} {onkeydown}>
  {#each items as item, i (item.separator ? `separator-${i}` : item.value)}
    {#if item.separator}
      <div class="jn-separator jn-separator--vertical" role="separator" aria-orientation="vertical"></div>
    {:else}
      <button type="button" class="jn-toggle-group__item" data-value={item.value}
        aria-pressed={(value ?? []).includes(item.value) ? "true" : "false"} tabindex={item.value === stop ? 0 : -1}
        onfocus={() => (focused = item.value)} onclick={() => toggle(item.value)}><IconText icons={item}>{item.label}</IconText></button>
    {/if}
  {/each}
</div>
