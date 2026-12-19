<script>
  // List summary: counts for a whole list. items: [{ count, label }]; note: e.g. "about 4 min left".
  let { items = [], note, class: className, ...rest } = $props();
</script>

<p {...rest} class={["jn-summary", className]}>{#each items as item (item.label)}<span class="jn-summary__item"><span class="jn-summary__count">{item.count}</span> {item.label}</span>{/each}{#if note}<span class="jn-summary__note">{note}</span>{/if}</p>
