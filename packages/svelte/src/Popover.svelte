<script>
  // Popover: a button and a non-modal layer on the native Popover API. The button opens and closes it;
  // Escape and a click beside it close it, and focus goes back to the button. open lets the app open it too;
  // onclose fires whenever it closes. For menus and small forms, never for a decision the user must make.
  import { syncPopover, onPopoverClose } from "@codecaros/joinery-core/behaviors/popover.js";
  import IconText from "./IconText.svelte";
  let { id, label, open = false, variant = "secondary", iconStart, iconEnd, onclose, class: className, children, ...rest } = $props();
  let panel = $state();
  let trigger = $state();
  $effect(() => onPopoverClose(panel, () => onclose?.()));
  $effect(() => { syncPopover(panel, trigger, open); });
</script>

<div {...rest} class={["jn-popover", className]} data-open={open ? "" : undefined}>
  <button bind:this={trigger} type="button" class={["jn-button", `jn-button--${variant}`, "jn-popover__trigger"]} popovertarget={id}>
    <span class="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{label}</IconText></span>
  </button>
  <div bind:this={panel} {id} class="jn-popover__panel" popover="auto">{@render children?.()}</div>
</div>
