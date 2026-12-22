<script>
  // Button. variant: "primary" | "secondary" | "quiet" | "danger". size "small" is for dense rows and cards.
  // disabled uses aria-disabled so the button stays focusable and its reason (aria-describedby) is read.
  // loading keeps the width, shows a running line and ignores clicks, so a double click sends nothing twice.
  import IconText from "./IconText.svelte";
  let { variant = "primary", size = "medium", type = "button", disabled = false, loading = false, iconStart, iconEnd, class: className,
        onclick, children, ...rest } = $props();
  function click(event) {
    if (disabled || loading) { event.preventDefault(); return; }
    onclick?.(event);
  }
</script>

<button
  {...rest}
  {type}
  class={["jn-button", `jn-button--${variant}`, size === "small" && "jn-button--small", className]}
  aria-disabled={disabled ? "true" : undefined}
  aria-busy={loading ? "true" : undefined}
  onclick={click}
><span class="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{@render children?.()}</IconText></span></button>
