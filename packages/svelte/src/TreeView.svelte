<script>
  // TreeView (APG tree pattern): nested items that open and close, one of them selected, such as folders.
  // id prefixes the item ids; label names the tree. items: [{ value, label, children?, expanded? }]; values
  // become part of ids, so keep them id-safe. bind:value holds the selected item; onchange gets it;
  // ontoggle({ value, open }) reports opening and closing. One Tab stop; the arrow keys move, open and close.
  import { treeAction, treeTabStop, initialExpanded } from "@codecaros/joinery-core/behaviors/tree.js";
  import IconText from "./IconText.svelte";
  let { id, label, items, value = $bindable(), density = "default", onchange, ontoggle, class: className, ...rest } = $props();
  // svelte-ignore state_referenced_locally
  let expanded = $state(initialExpanded(items)); // the items open at the start; later the user opens and closes them
  let focused = $state();
  const stop = $derived(treeTabStop(items, expanded, focused, value));
  const toggle = (v, open) => {
    const next = new Set(expanded);
    if (open) next.add(v); else next.delete(v);
    expanded = next;
    ontoggle?.({ value: v, open });
  };
  const select = v => { if (v === value) return; value = v; onchange?.(v); };
  const onkeydown = event => {
    const a = treeAction(event, event.currentTarget);
    if (!a) return;
    if (a.focus) { focused = a.focus.dataset.value; a.focus.focus(); }
    if (a.open) toggle(a.open.dataset.value, true);
    if (a.close) toggle(a.close.dataset.value, false);
    if (a.select) select(a.select.dataset.value);
  };
  const mine = event => event.target.closest('[role="treeitem"]') === event.currentTarget;
  // A click counts on the item's own row, not on the indent of its children.
  const row = event => event.target.closest(".jn-tree__label")?.parentElement === event.currentTarget;
</script>

{#snippet node(item)}
  {@const parent = !!item.children?.length}
  {@const open = expanded.has(item.value)}
  <!-- svelte-ignore a11y_click_events_have_key_events (the keys are handled on the tree, as the APG tree pattern does) -->
  <li class="jn-tree__item" role="treeitem" id="{id}-{item.value}" data-value={item.value} aria-labelledby="{id}-{item.value}-label"
    aria-expanded={parent ? String(open) : undefined} aria-selected={item.value === value ? "true" : "false"} tabindex={item.value === stop ? 0 : -1}
    onfocus={event => { if (mine(event)) focused = item.value; }}
    onclick={event => { if (!row(event)) return; select(item.value); if (parent) toggle(item.value, !open); }}>
    <span class="jn-tree__label" id="{id}-{item.value}-label"><IconText icons={item}>{item.label}</IconText></span>
    {#if parent}<ul class="jn-tree__group" role="group" hidden={!open}>{#each item.children as child (child.value)}{@render node(child)}{/each}</ul>{/if}
  </li>
{/snippet}

<ul {...rest} class={["jn-tree", density !== "default" && `jn-tree--${density}`, className]} role="tree" aria-label={label} {onkeydown}>
  {#each items as item (item.value)}{@render node(item)}{/each}
</ul>
