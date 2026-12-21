<script>
  // Activity indicator: a small glyph that says whether something is waiting, running, done or failed. Each
  // state has its own shape and a name. label shows the name as text; without it the glyph is an image named
  // from names. It announces nothing itself: use StatusMessage for changes, aria-busy on the working region.
  import { activityGlyph, ACTIVITY_NAMES } from "@codecaros/joinery-core/behaviors/activity.js";
  let { state = "neutral", label, names, class: className, ...rest } = $props();
  const shown = $derived(label != null && label !== "");
  const name = $derived(shown ? label : { ...ACTIVITY_NAMES, ...names }[state] ?? ACTIVITY_NAMES.neutral);
</script>

<span {...rest} class={["jn-activity", `jn-activity--${state}`, className]} role={shown ? undefined : "img"} aria-label={shown ? undefined : name}>
  <svg class="jn-activity__glyph" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d={activityGlyph(state)} /></svg>
  {#if shown}<span class="jn-activity__label">{label}</span>{/if}
</span>
