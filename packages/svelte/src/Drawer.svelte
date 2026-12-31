<script>
  // Drawer: a modal side panel on native <dialog>. With items it is the app's navigation and slides in from the
  // inline start edge; without them it shows children, such as the details of a table row, with side="end".
  // items: [{ href, label, current? }]. open drives showModal()/close(); onclose fires on the close button,
  // Escape and a click beside it. With items, children go below the list (account, settings).
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import IconText from "./IconText.svelte";
  import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
  let { id, title, items, side = "start", open = false, closeLabel = "Close", onclose, class: className, children, ...rest } = $props();
  let el = $state();
  $effect(() => {
    if (!el) return;
    if (open && !el.open) openDialog(el);
    if (!open && el.open) el.close();
  });
  // Taken out of the page while open: the focus goes back.
  $effect(() => { const dialog = el; return () => leaveDialog(dialog); });
</script>

<dialog {...rest} bind:this={el} {id} class={["jn-dialog", "jn-drawer", side === "end" && "jn-drawer--end", className]} aria-labelledby="{id}-title" data-open={open ? "" : undefined} closedby="any" onclose={() => onclose?.()}>
  <div class="jn-drawer__bar">
    <h2 class="jn-dialog__title" id="{id}-title">{title}</h2>
    <button type="button" class="jn-drawer__close" aria-label={closeLabel} onclick={() => el?.close()}><span class="jn-glyph jn-glyph--close" aria-hidden="true"></span></button>
  </div>
  {#if items?.length}<nav class="jn-drawer__nav" aria-labelledby="{id}-title">
    <ul class="jn-drawer__list">
      {#each items as item (item.href)}
        <li><a class="jn-drawer__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}><IconText icons={item}>{item.label}</IconText></a></li>
      {/each}
    </ul>
  </nav>{/if}
  {#if children}<div class={items?.length ? "jn-drawer__footer" : "jn-drawer__body"}>{@render children()}</div>{/if}
</dialog>
