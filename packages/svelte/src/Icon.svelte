<script>
  // Icon: one of the recommended icons (Solar Linear, CC BY 4.0), drawn in the text color and sized in em.
  // Without label it is decoration (aria-hidden), for an icon next to words. With label it is an image with
  // that name, for an icon that stands alone. optical nudges a one-sided glyph (play, arrow) to look centered.
  import { ICON_PATHS } from "@codecaros/joinery-core/behaviors/icon-paths.js";
  let { name, label, optical = false, class: className, ...rest } = $props();
  const paths = $derived(ICON_PATHS[name]);
</script>

{#if paths}
  <svg {...rest} class={["jn-icon", optical && "jn-icon--optical", className]} viewBox="0 0 24 24" focusable="false"
    role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : "true"}>{#each paths as d}<path {d} />{/each}</svg>
{/if}
