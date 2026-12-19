<script>
  // Status tag. state: "neutral" | "running" | "failed" | "ok". The text always names the state.
  let { state = "neutral", class: className, children, ...rest } = $props();
</script>

<span {...rest} class={["jn-status", `jn-status--${state}`, className]}>{@render children?.()}</span>
