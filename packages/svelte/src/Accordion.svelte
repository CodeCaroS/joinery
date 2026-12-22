<script>
  // Accordion: a stack of native disclosures; several can be open at once, so people can compare.
  // A name (unique on the page) makes it exclusive: opening one closes the others (the HTML name attribute on details). items: [{ summary, content, open? }];
  // the snippet panel(item) renders richer content.
  // The browser holds the open state; ontoggle({ index, open }) reports it.
  import IconText from "./IconText.svelte";
  let { name, items, panel, ontoggle, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-accordion", className]}>
  {#each items as item, i (i)}
    <details class="jn-disclosure" name={name} open={item.open || undefined}
      ontoggle={event => ontoggle?.({ index: i, open: event.currentTarget.open })}>
      <summary class="jn-disclosure__summary"><IconText icons={item}>{item.summary}</IconText></summary>
      <div class="jn-disclosure__body">{#if panel}{@render panel(item)}{:else}{item.content}{/if}</div>
    </details>
  {/each}
</div>
