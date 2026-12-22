<script>
  // An icon prop as it is drawn: the name of an icon, any other text, or a snippet.
  import { iconDrawing } from "@codecaros/joinery-core/behaviors/icons.js";
  import Icon from "./Icon.svelte";
  let { icon } = $props();
</script>

{#if typeof icon === "function"}{@render icon()}{:else if iconDrawing(icon)}<Icon name={icon} />{:else}{icon}{/if}
