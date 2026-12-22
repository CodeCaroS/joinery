<script>
  // ImageViewer: a small button that opens a picture large in a Dialog. title names the dialog and follows the
  // label for screen readers ("Enlarge picture: Pricing calculator"), as several can stand on one page. alt
  // says what the picture shows. On narrow screens the picture keeps a readable width and scrolls inside its
  // own region, named by panLabel. The actions snippet is the footer, for example a link to buy.
  import Button from "./Button.svelte";
  import Dialog from "./Dialog.svelte";
  let { id, title, src, alt, label = "Enlarge picture", panLabel = "Picture", closeLabel = "Close", actions, class: className, ...rest } = $props();
  let open = $state(false);
</script>

<div {...rest} class={["jn-image-viewer", className]}>
  <Button variant="secondary" size="small" aria-label="{label}: {title}" aria-haspopup="dialog" onclick={() => (open = true)}>{label}</Button>
  <Dialog {id} {title} {open} {closeLabel} {actions} onclose={() => (open = false)} class="jn-image-viewer__dialog">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrolling region is reached by keyboard) -->
    <div class="jn-image-viewer__pan" role="region" aria-label={panLabel} tabindex="0"><img class="jn-image-viewer__image" {src} alt={alt} loading="lazy" decoding="async" /></div>
  </Dialog>
</div>
