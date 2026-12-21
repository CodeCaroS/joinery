<script>
  // Modal dialog on native <dialog>. open drives showModal()/close(); onclose fires on Escape and close().
  // id is required: it ties the title to the dialog. The actions snippet is the footer, primary action last.
  let { id, title, open = false, onclose, actions, class: className, children, ...rest } = $props();
  let el = $state();
  $effect(() => {
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  });
</script>

<dialog {...rest} bind:this={el} {id} class={["jn-dialog", className]} aria-labelledby="{id}-title" data-open={open ? "" : undefined}
  onclose={() => onclose?.()}>
  <h2 class="jn-dialog__title" id="{id}-title">{title}</h2>
  <div class="jn-dialog__body">{@render children?.()}</div>
  {#if actions}<div class="jn-dialog__actions">{@render actions()}</div>{/if}
</dialog>
