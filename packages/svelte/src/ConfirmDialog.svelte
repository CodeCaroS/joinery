<script>
  // Confirmation dialog. title asks the question and names the thing ("Delete notes.txt?"), the body says the
  // consequence, and both buttons name an outcome ("Keep file", "Delete file"), never OK and Cancel.
  // The safe answer comes first, so it is what showModal() focuses; nothing is pre-selected on the risky one.
  // onconfirm and oncancel (also on Escape) fire once each; set open to false in both.
  import Dialog from "./Dialog.svelte";
  import Button from "./Button.svelte";
  let { id, title, open = false, confirmLabel, cancelLabel, iconStart, iconEnd, onconfirm, oncancel, class: className, children, ...rest } = $props();
  let decided = false;
  function choose(fn) { decided = true; fn?.(); }
  function closed() { if (!decided) oncancel?.(); decided = false; }
</script>

<Dialog {...rest} {id} {title} {open} closeLabel={null} class={className ? `jn-confirm ${className}` : "jn-confirm"} onclose={closed}>
  {#snippet actions()}<Button variant="secondary" onclick={() => choose(oncancel)}>{cancelLabel}</Button><Button variant="danger" {iconStart} {iconEnd} onclick={() => choose(onconfirm)}>{confirmLabel}</Button>{/snippet}
  {@render children?.()}
</Dialog>
