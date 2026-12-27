<script>
  // Action bar: the buttons of a long form or page, kept at the bottom of the window (or of the Dialog it is in)
  // while the content above scrolls. The main action comes first. Put it last inside the form, so its submit
  // button sends the form. It reports its height, so a focused field scrolls to above it.
  import { watchActionBar } from "@codecaros/joinery-core/behaviors/action-bar.js";
  let { class: className, children, ...rest } = $props();
  let el = $state();
  $effect(() => watchActionBar(el));
</script>

<div {...rest} bind:this={el} class={["jn-actionbar", className]}>{@render children?.()}</div>
