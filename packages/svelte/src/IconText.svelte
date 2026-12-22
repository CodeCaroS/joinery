<script>
  // A label with the icons of iconStart and iconEnd around it. The icons are decoration: the label names.
  import DrawIcon from "./DrawIcon.svelte";
  let { icons = {}, children } = $props();
</script>

{#if icons.iconStart}<span class="jn-icon-slot jn-icon-slot--start" aria-hidden="true"><DrawIcon icon={icons.iconStart} /></span>{/if}{@render children?.()}{#if icons.iconEnd}<span class="jn-icon-slot jn-icon-slot--end" aria-hidden="true"><DrawIcon icon={icons.iconEnd} /></span>{/if}
