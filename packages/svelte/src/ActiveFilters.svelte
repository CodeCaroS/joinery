<script>
  // Active filters: what narrows the list right now, as input chips with a remove button each, plus
  // "Clear filters". items: [{ id, label }]. onremove(id), onclear(). Renders nothing without items;
  // then focus goes to the element whose id is emptyFocus.
  // texts: { active, remove ("Remove {label}"), clear }.
  import { CHIP_TEXTS, fill, focusWhenEmpty, refocusAfterRemove } from "@codecaros/joinery-core/behaviors/chips.js";
  let { id, items = [], texts, emptyFocus, onremove, onclear, class: className, ...rest } = $props();
  const t = $derived({ ...CHIP_TEXTS, ...texts });
  let root = $state();
  function remove(itemId, index) { onremove?.(itemId); requestAnimationFrame(() => refocusAfterRemove(root, index)); }
  let before = items.length;
  $effect.pre(() => { const n = items.length; if (before && !n) queueMicrotask(() => focusWhenEmpty(emptyFocus)); before = n; });
</script>

{#if items.length}
  <div {...rest} bind:this={root} class={["jn-active-filters", className]} role="group" aria-labelledby="{id}-label" data-empty-focus={emptyFocus}>
    <span class="jn-chips__label" id="{id}-label">{t.active}</span>
    <ul class="jn-chips__list">
      {#each items as item, i (item.id)}
        <li>
          <span class="jn-chip jn-chip--input">
            <span class="jn-chip__label">{item.label}</span>
            <button type="button" class="jn-chip__remove" aria-label={fill(t.remove, { label: item.label })} data-id={item.id}
              onclick={() => remove(item.id, i)}><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
          </span>
        </li>
      {/each}
    </ul>
    <button type="button" class="jn-button jn-button--quiet jn-button--small jn-active-filters__clear" onclick={() => onclear?.()}><span class="jn-button__label">{t.clear}</span></button>
  </div>
{/if}
