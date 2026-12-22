<script>
  // Menu: a button that opens a list of actions (APG menu button), or with context a context menu that opens
  // at the pointer on a right click or a long press in its children. items: { value, label, shortcut?,
  // danger?, disabled? }, { separator: true } or { group: "Label", items: [...] }. Arrow keys, Home/End and
  // a first letter move; Enter, Space or a click picks: onselect gets the value, the menu closes and focus
  // goes back. To pick a value that stays shown, use Select; to search and run commands, CommandMenu.
  import { createMenu } from "@codecaros/joinery-core/behaviors/menu.js";
  import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
  import IconText from "./IconText.svelte";
  let { id, label, items = [], variant = "secondary", context = false, iconStart, iconEnd, apple, onselect, class: className, children, ...rest } = $props();
  let el = $state();
  const mac = $derived(apple ?? isApple());
  $effect(() => { const menu = createMenu(el, { onSelect: value => onselect?.(value) }); return () => menu.destroy(); });
</script>

{#snippet entry(item)}
  {#if item.separator}<div class="jn-menu__separator" role="separator"></div>{:else}<button type="button" class={["jn-menu__item", item.danger && "jn-menu__item--danger"]} role="menuitem" tabindex="-1"
    data-value={item.value} aria-disabled={item.disabled ? "true" : undefined}
    aria-keyshortcuts={item.shortcut ? ariaKeyShortcuts(item.shortcut, { apple: mac }) : undefined}><span class="jn-menu__label"><IconText icons={item}>{item.label}</IconText></span>{#if item.shortcut}<kbd class="jn-kbd" aria-hidden="true">{formatShortcut(item.shortcut, { apple: mac })}</kbd>{/if}</button>{/if}
{/snippet}

<div {...rest} bind:this={el} class={["jn-menu", context && "jn-menu--context", className]}>
  {#if context}
    <div class="jn-menu__area" tabindex="0" role="group" aria-label={label} aria-keyshortcuts="Shift+F10">{@render children?.()}</div>
  {:else}
    <button type="button" class={["jn-button", `jn-button--${variant}`, "jn-menu__button"]} popovertarget={id}
      aria-haspopup="menu" aria-expanded="false" aria-controls={id}><span class="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{label}</IconText></span></button>
  {/if}
  <div {id} class="jn-menu__list" role="menu" aria-label={label} popover="auto">
    {#each items as item, i}
      {#if item.group}
        <div class="jn-menu__group" role="group" aria-labelledby="{id}-g{i}">
          <div class="jn-menu__heading" id="{id}-g{i}" role="presentation">{item.group}</div>
          {#each item.items as child}{@render entry(child)}{/each}
        </div>
      {:else}{@render entry(item)}{/if}
    {/each}
  </div>
</div>
