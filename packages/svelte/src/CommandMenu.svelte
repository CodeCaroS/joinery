<script>
  // Command menu: a modal search over commands ({ id, label, keywords?, shortcut? }). Type to filter,
  // ArrowUp/ArrowDown to move, Enter or a click to run, Escape to close. onrun gets the command id;
  // set open to false in onrun and onclose. Opening it with a shortcut (Mod+K) is the app's job:
  // use matchesShortcut() from @codecaros/joinery-core/behaviors/shortcut.js.
  import { tick } from "svelte";
  import { filterCommands, moveActive } from "@codecaros/joinery-core/behaviors/commands.js";
  import { isComposing } from "@codecaros/joinery-core/behaviors/keys.js";
  import { formatShortcut, ariaKeyShortcuts, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
  import IconText from "./IconText.svelte";
  import { leaveDialog, openDialog } from "@codecaros/joinery-core/behaviors/keep-focus.js";
  let { id, open = false, commands = [], recent = [], label = "Commands", placeholder = "Type a command",
        emptyText = "No command found", runLabel = "Run", apple, onrun, onclose, class: className, ...rest } = $props();
  let el = $state();
  let query = $state("");
  let active = $state(0);
  const mac = $derived(apple ?? isApple());
  const shown = $derived(filterCommands(commands, query, recent));
  const current = $derived(shown[Math.min(active, shown.length - 1)]);
  $effect(() => {
    if (!el) return;
    if (open && !el.open) { query = ""; active = 0; openDialog(el); }
    if (!open && el.open) el.close();
  });
  // Taken out of the page while open: the focus goes back.
  $effect(() => { const dialog = el; return () => leaveDialog(dialog); });
  $effect(() => { active; query; tick().then(() => el?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" })); });
  function run(command) { if (command) onrun?.(command.id); }
  function keydown(event) {
    if (isComposing(event)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      active = moveActive(Math.min(active, shown.length - 1), event.key === "ArrowDown" ? 1 : -1, shown.length);
    } else if (event.key === "Enter") { event.preventDefault(); run(current); }
  }
</script>

<dialog {...rest} bind:this={el} {id} class={["jn-dialog", "jn-command", className]} aria-label={label} data-open={open ? "" : undefined} onclose={() => onclose?.()}>
  <input class="jn-command__input" type="text" role="combobox" aria-label={label} aria-expanded="true"
    aria-controls="{id}-list" aria-autocomplete="list" aria-activedescendant={current ? `${id}-${current.id}` : undefined}
    {placeholder} autocomplete="off" value={query} oninput={event => { query = event.target.value; active = 0; }} onkeydown={keydown} />
  <ul class="jn-command__list" id="{id}-list" role="listbox" aria-label={label}>
    {#each shown as command (command.id)}
      <li class="jn-command__option" id="{id}-{command.id}" role="option" aria-selected={command === current ? "true" : "false"} data-id={command.id} data-keywords={command.keywords?.join(",")}
        aria-keyshortcuts={command.shortcut ? ariaKeyShortcuts(command.shortcut, { apple: mac }) : undefined}
        onpointermove={() => (active = shown.indexOf(command))} onclick={() => run(command)}>
        <span class="jn-command__label"><IconText icons={command}>{command.label}</IconText></span>
        {#if command.shortcut}<kbd class="jn-kbd" aria-hidden="true">{formatShortcut(command.shortcut, { apple: mac })}</kbd>{/if}
      </li>
    {/each}
  </ul>
  <p class="jn-command__empty" role="status" data-empty-text={emptyText}>{shown.length ? "" : emptyText}</p>
  <p class="jn-command__footer" aria-hidden="true"><span>{runLabel}</span><kbd class="jn-kbd">{mac ? "↩\uFE0E" : "Enter"}</kbd></p>
</dialog>
