<script>
  // The marker: highlights the one thing a reader must not miss.
  let { class: className, children, ...rest } = $props();
</script>

<mark {...rest} class={["jn-mark", className]}>{@render children?.()}</mark>
