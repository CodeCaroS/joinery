<script>
  // Kbd: a keyboard shortcut in running text ("Press Ctrl+K to search"). shortcut is written with Mod and
  // shown per platform (⌘K on a Mac, Ctrl+K elsewhere); apple overrides the guess. The signs are hidden from
  // screen readers, which hear the keys in words. Menu and Tooltip show their shortcuts themselves.
  import { shortcutKeys, speakShortcut, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
  let { shortcut, apple, class: className, ...rest } = $props();
  const mac = $derived(apple ?? isApple());
</script>

<kbd {...rest} class={["jn-kbd", className]}><span class="jn-kbd__keys" aria-hidden="true">{#each shortcutKeys(shortcut, { apple: mac }) as k, i (i)}<span class="jn-kbd__key">{k}</span>{/each}</span><span class="jn-sr">{speakShortcut(shortcut, { apple: mac })}</span></kbd>
