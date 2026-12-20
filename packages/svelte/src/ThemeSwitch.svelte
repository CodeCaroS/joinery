<script>
  // Color mode (light, dark, system) and theme, applied to the page at once and remembered.
  // themes: [{ value, label }], the first is the default; one theme hides the theme choice.
  // onchange({ theme, scheme }) after each pick.
  import { onMount } from "svelte";
  import { applyTheme, DEFAULT_THEMES, readTheme, saveTheme, STORAGE_KEY } from "@codecaros/joinery-core/behaviors/theme-store.js";
  import SegmentedControl from "./SegmentedControl.svelte";

  let { themes = DEFAULT_THEMES, labels = {}, storageKey = STORAGE_KEY, onchange, class: className, ...rest } = $props();
  const text = $derived({ scheme: "Color mode", light: "Light", dark: "Dark", system: "System", theme: "Theme", ...labels });
  const schemes = $derived(["light", "dark", "system"].map(value => ({ value, label: text[value] })));
  let choice = $state({ theme: themes[0].value, scheme: "system" });

  // The stored choice is read after mount, so server and first client render agree.
  onMount(() => {
    choice = readTheme({ key: storageKey, themes: themes.map(t => t.value) });
    applyTheme(choice);
  });
  function pick(part) {
    choice = { ...choice, ...part };
    saveTheme(choice, { key: storageKey });
    applyTheme(choice);
    onchange?.({ ...choice });
  }
</script>

<div {...rest} class={["jn-theme-switch", className]} data-storage-key={storageKey !== STORAGE_KEY ? storageKey : undefined}>
  <SegmentedControl label={text.scheme} options={schemes} value={choice.scheme} onchange={scheme => pick({ scheme })} />
  {#if themes.length > 1}
    <SegmentedControl label={text.theme} options={themes} value={choice.theme} onchange={theme => pick({ theme })} />
  {/if}
</div>
