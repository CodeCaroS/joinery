<script>
  // Action bar: the buttons of a long form or page, kept at the bottom of the window (or of the Dialog it is in)
  // while the content above scrolls. The main action comes first. Put it last inside the form, so its submit
  // button sends the form.
  let { class: className, children, ...rest } = $props();
</script>

<div {...rest} class={["jn-actionbar", className]}>{@render children?.()}</div>
