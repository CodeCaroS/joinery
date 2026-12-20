<script>
  // Disclosure on native details/summary. Give several the same name to let only one stay open.
  let { summary, open = $bindable(false), name, ontoggle, class: className, children, ...rest } = $props();
</script>

<details {...rest} class={["jn-disclosure", className]} bind:open {name}
  ontoggle={event => ontoggle?.(event.currentTarget.open)}>
  <summary class="jn-disclosure__summary">{summary}</summary>
  <div class="jn-disclosure__body">{@render children?.()}</div>
</details>
