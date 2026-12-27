<script>
  // Description list: facts as name and value in a real <dl>. items: [{ label, value, href?, action? }]; href and
  // action together add a link at the end of the row, such as "Change", which screen readers hear with the label.
  // layout "rows" puts the value beside its label, "line" puts short facts side by side, each under its label.
  // The display snippet gets the item and draws a value that is more than text.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  let { items, layout = "rows", display, class: className, ...rest } = $props();
</script>

<dl {...rest} class={["jn-facts", layout !== "rows" && `jn-facts--${layout}`, className]}>
  {#each items as item (item.label)}
    <div class="jn-facts__item">
      <dt class="jn-facts__label">{item.label}</dt>
      <dd class="jn-facts__value">{#if display}{@render display(item)}{:else}{item.value}{/if}</dd>
      {#if item.href && item.action}<dd class="jn-facts__action"><a href={safeHref(item.href)}>{item.action}<span class="jn-sr">{` ${item.label}`}</span></a></dd>{/if}
    </div>
  {/each}
</dl>
