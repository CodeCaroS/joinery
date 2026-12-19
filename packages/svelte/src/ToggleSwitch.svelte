<script>
  // Toggle switch for a setting that applies at once (no Save button). label says what is on:
  // "Autoplay videos", not "Autoplay?". checked is bindable; onchange gets the new boolean.
  // disabled uses aria-disabled so it stays focusable and its reason can be read.
  let { label, checked = $bindable(false), disabled = false, onchange, class: className, ...rest } = $props();
  function toggle() { if (disabled) return; checked = !checked; onchange?.(checked); }
</script>

<button {...rest} type="button" role="switch" class={["jn-switch", className]} aria-checked={checked ? "true" : "false"}
  aria-disabled={disabled ? "true" : undefined} onclick={toggle}>
  <span class="jn-switch__label">{label}</span>
  <span class="jn-switch__track" aria-hidden="true"><span class="jn-switch__thumb"></span></span>
</button>
