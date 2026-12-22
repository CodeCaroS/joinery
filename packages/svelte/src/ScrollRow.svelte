<script>
  // ScrollRow: a titled row that scrolls sideways and snaps to its items. items are Card props (title level + 1);
  // for cards with actions or anything else pass <li> elements as children instead. Two buttons, named after
  // the row, move it by what is in view, and a count says where it is ({from}, {to} and {total}); both appear
  // only when the items don't fit. id names the title.
  import { createScrollRow } from "@codecaros/joinery-core/behaviors/scroll-row.js";
  import Card from "./Card.svelte";
  let { id, title, items, level = 2, prevLabel = "Previous", nextLabel = "Next",
        countText = "{from} to {to} of {total}", countOneText = "{from} of {total}", class: className, children, ...rest } = $props();
  let root;
  $effect(() => createScrollRow(root).destroy);
</script>

<div {...rest} bind:this={root} class={["jn-scroll-row", className]}>
  <div class="jn-scroll-row__header">
    <svelte:element this={`h${level}`} class="jn-scroll-row__title" id="{id}-title">{title}</svelte:element>
    <div class="jn-scroll-row__controls" data-range={countText} data-one={countOneText} hidden>
      <p class="jn-scroll-row__count"></p>
      <button type="button" class="jn-scroll-row__step" data-step="-1" aria-label="{prevLabel}: {title}"><span class="jn-scroll-row__chevron" aria-hidden="true"></span></button>
      <button type="button" class="jn-scroll-row__step" data-step="1" aria-label="{nextLabel}: {title}"><span class="jn-scroll-row__chevron" aria-hidden="true"></span></button>
    </div>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling region is reached by keyboard) -->
  <div class="jn-scroll-row__track" role="region" aria-labelledby="{id}-title" tabindex="0">
    <ul class="jn-scroll-row__list" role="list">{#if items}{#each items as item (item.id)}<li><Card {...item} level={level + 1} /></li>{/each}{:else}{@render children?.()}{/if}</ul>
  </div>
</div>
