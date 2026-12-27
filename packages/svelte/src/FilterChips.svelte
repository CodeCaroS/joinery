<script>
  // Filter chips: toggle buttons (aria-pressed) that narrow a list. options: [{ value, label, count? }];
  // bind:value: the chosen values, as an array in the order of the options; onchange gets the new array.
  // Past visible options the rest fold behind "Show n more"; a chosen chip never folds away.
  import { CHIP_TEXTS, fill, folded, keepChipsFocus, toggleValue } from "@codecaros/joinery-core/behaviors/chips.js";
  import IconText from "./IconText.svelte";
  let { id, label, options, value = $bindable([]), visible = Infinity, texts, onchange, class: className, ...rest } = $props();
  const t = $derived({ ...CHIP_TEXTS, ...texts });
  let expanded = $state(false);
  let keep = $state(null);
  const fold = $derived(folded(options, value, visible, expanded, keep));
  function toggle(v) { keep = v; value = toggleValue(options, value, v); onchange?.(value); }
  let el = $state();
  $effect(() => keepChipsFocus(el));
</script>

<div {...rest} bind:this={el} class={["jn-chips", className]} role="group" aria-labelledby="{id}-label"
  data-visible={Number.isFinite(visible) ? visible : undefined}>
  <span class="jn-chips__label" id="{id}-label">{label}</span>
  <ul class="jn-chips__list" id="{id}-list">
    {#each options as o, i (o.value)}
      <li hidden={fold.hidden[i] || undefined}>
        <button type="button" class="jn-chip" aria-pressed={value.includes(o.value) ? "true" : "false"} data-value={o.value} onclick={() => toggle(o.value)}>
          <span class="jn-chip__label"><IconText icons={o}>{o.label}</IconText></span>
          {#if o.count !== undefined}<span class="jn-chip__count">{o.count}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  {#if fold.foldable && (fold.count > 0 || expanded)}
    <button type="button" class="jn-button jn-button--quiet jn-button--small jn-chips__more" aria-expanded={expanded ? "true" : "false"}
      aria-controls="{id}-list" data-more={t.more} data-less={t.less} onclick={() => { keep = null; expanded = !expanded; }}><span class="jn-button__label">{expanded ? t.less : fill(t.more, { n: fold.count })}</span></button>
  {/if}
</div>
