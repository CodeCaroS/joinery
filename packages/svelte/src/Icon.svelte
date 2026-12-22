<script>
  // Icon: one of the recommended icons (Solar Linear, CC BY 4.0) or what setIcons() put in its place, drawn in the
  // text color and sized in em. Without label it is decoration (aria-hidden), for an icon next to words. With
  // label it is an image with that name, for an icon that stands alone. optical nudges a one-sided glyph (play,
  // arrow) to look centered.
  import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
  let { name, label, optical = false, class: className, ...rest } = $props();
  const drawing = $derived(iconDrawing(name));
  const a11y = $derived(label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" });
</script>

{#if drawing?.className}
  <i {...rest} class={[drawing.className, optical && "jn-icon--optical", className]} {...a11y}></i>
{:else if drawing}
  <svg {...rest} class={["jn-icon", drawing.filled && "jn-icon--filled", optical && "jn-icon--optical", className]} viewBox={drawing.viewBox} focusable="false" {...a11y}>{#each drawing.paths as d}<path {d} />{/each}</svg>
{/if}
