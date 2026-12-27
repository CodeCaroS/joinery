<script>
  // Tabs (APG tabs pattern): panels of one page, one shown at a time. id prefixes the tab and panel ids;
  // label names the tab list. tabs: [{ value, label, content }]; content is the panel's text, or the snippet
  // panel(tab) renders richer content. bind:value holds the selected tab (the first by default); onchange
  // gets it. activation "automatic" selects as the arrow keys move, "manual" only on Enter, Space or a
  // click. Every panel stays in the page, hidden when not selected. Tab values become part of ids: keep them id-safe.
  import { tabFromKey } from "@codecaros/joinery-core/behaviors/tabs.js";
  import IconText from "./IconText.svelte";
  let { id, label, tabs, value = $bindable(), activation = "automatic", onchange, panel, class: className, ...rest } = $props();
  // A selection that is not (or no longer) among the tabs falls back to the first, so one tab stays reachable.
  const selected = $derived(tabs.some(t => t.value === value) ? value : tabs[0]?.value);
  const select = next => { if (next === selected) return; value = next; onchange?.(next); };
  const onkeydown = event => {
    const tab = tabFromKey(event, event.currentTarget);
    if (!tab) return;
    tab.focus();
    if (activation === "automatic") select(tab.dataset.value);
  };
</script>

<div {...rest} class={["jn-tabs", className]} data-activation={activation === "manual" ? "manual" : undefined}>
  <div class="jn-tabs__list" role="tablist" aria-label={label} {onkeydown}>
    {#each tabs as tab (tab.value)}
      <button type="button" role="tab" class="jn-tabs__tab" id="{id}-tab-{tab.value}" data-value={tab.value}
        aria-selected={tab.value === selected ? "true" : "false"} aria-controls="{id}-panel-{tab.value}"
        tabindex={tab.value === selected ? 0 : -1} onclick={() => select(tab.value)}><IconText icons={tab}>{tab.label}</IconText></button>
    {/each}
  </div>
  {#each tabs as tab (tab.value)}
    <div class="jn-tabs__panel" data-label={tab.label} role="tabpanel" id="{id}-panel-{tab.value}" aria-labelledby="{id}-tab-{tab.value}"
      tabindex="0" hidden={tab.value !== selected}>{#if panel}{@render panel(tab)}{:else}{tab.content}{/if}</div>
  {/each}
</div>
