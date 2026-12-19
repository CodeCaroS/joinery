<script>
  // Disclosure on native details/summary. Give several the same name to let only one stay open.
  let { summary, open = $bindable(false), name, class: className, children, ...rest } = $props();
</script>

<details {...rest} class={["jn-disclosure", className]} bind:open {name}>
  <summary class="jn-disclosure__summary">{summary}</summary>
  <div class="jn-disclosure__body">{@render children?.()}</div>
</details>
