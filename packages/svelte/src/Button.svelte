<script>
  // Button. variant: "primary" | "secondary" | "quiet" | "danger".
  // disabled uses aria-disabled so the button stays focusable and its reason (aria-describedby) is read.
  // loading keeps the width, shows a running line and ignores clicks, so a double click sends nothing twice.
  let { variant = "primary", type = "button", disabled = false, loading = false, class: className,
        onclick, children, ...rest } = $props();
  function click(event) {
    if (disabled || loading) { event.preventDefault(); return; }
    onclick?.(event);
  }
</script>

<button
  {...rest}
  {type}
  class={["jn-button", `jn-button--${variant}`, className]}
  aria-disabled={disabled ? "true" : undefined}
  aria-busy={loading ? "true" : undefined}
  onclick={click}
><span class="jn-button__label">{@render children?.()}</span></button>
