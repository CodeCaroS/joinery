<script>
  // Modal dialog on native <dialog>. open drives showModal()/close(); onclose fires on Escape and close().
  // id is required: it ties the title to the dialog. The actions snippet is the footer, primary action last.
  // The close button (✕, named by closeLabel) is there, as touch screens have no Escape key; closeLabel={null}
  // leaves it out, only for dialogs whose own actions include a way out (ConfirmDialog's Cancel). size "wide" is for an editor or two columns.
  import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
  let { id, title, open = false, closeLabel = "Close", size = "default", onclose, actions, class: className, children, ...rest } = $props();
  let el = $state();
  $effect(() => {
    if (!el) return;
    if (open && !el.open) openDialog(el);
    if (!open && el.open) el.close();
  });
  // Taken out of the page while open: the focus goes back.
  $effect(() => { const dialog = el; return () => leaveDialog(dialog); });
</script>

<dialog {...rest} bind:this={el} {id} class={["jn-dialog", size !== "default" && `jn-dialog--${size}`, className]} aria-labelledby="{id}-title" data-open={open ? "" : undefined}
  onclose={() => onclose?.()}>
  {#if closeLabel}
    <div class="jn-dialog__bar">
      <h2 class="jn-dialog__title" id="{id}-title">{title}</h2>
      <button type="button" class="jn-dialog__close" aria-label={closeLabel} onclick={() => el?.close()}><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
    </div>
  {:else}
    <h2 class="jn-dialog__title" id="{id}-title">{title}</h2>
  {/if}
  <div class="jn-dialog__body">{@render children?.()}</div>
  {#if actions}<div class="jn-dialog__actions">{@render actions()}</div>{/if}
</dialog>
