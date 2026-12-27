<script>
  // Bottom sheet: a modal native <dialog> at the bottom edge for short, temporary tasks. open drives
  // showModal()/close(); onclose fires on the close button, Escape and a swipe down. One sheet at a time.
  import { createSheetDrag } from "@codecaros/joinery-core/behaviors/sheet.js";
  import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
  let { id, title, open = false, closeLabel = "Close", onclose, class: className, children, ...rest } = $props();
  let el = $state();
  let bar = $state();
  $effect(() => {
    if (!el) return;
    if (open && !el.open) openDialog(el);
    if (!open && el.open) el.close();
  });
  // Taken out of the page while open: the focus goes back.
  $effect(() => { const dialog = el; return () => leaveDialog(dialog); });
  $effect(() => { const drag = createSheetDrag(el, bar, { onDismiss: () => el?.close() }); return () => drag.destroy(); });
</script>

<dialog {...rest} bind:this={el} {id} class={["jn-dialog", "jn-sheet", className]} aria-labelledby="{id}-title" data-open={open ? "" : undefined} onclose={() => onclose?.()}>
  <div bind:this={bar} class="jn-sheet__bar">
    <span class="jn-sheet__grabber" aria-hidden="true"></span>
    <h2 class="jn-dialog__title" id="{id}-title">{title}</h2>
    <button type="button" class="jn-sheet__close" aria-label={closeLabel} onclick={() => el?.close()}><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
  </div>
  <div class="jn-dialog__body">{@render children?.()}</div>
</dialog>
