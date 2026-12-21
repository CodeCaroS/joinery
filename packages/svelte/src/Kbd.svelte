<script>
  // Kbd: a keyboard shortcut in running text ("Press Ctrl+K to search"). shortcut is written with Mod and
  // shown per platform (⌘K on a Mac, Ctrl+K elsewhere); apple overrides the guess. The signs are hidden from
  // screen readers, which hear the keys in words. Menu and Tooltip show their shortcuts themselves.
  import { formatShortcut, speakShortcut, isApple } from "@codecaros/joinery-core/behaviors/shortcut.js";
  let { shortcut, apple, class: className, ...rest } = $props();
  const mac = $derived(apple ?? isApple());
</script>

<kbd {...rest} class={["jn-kbd", className]}><span aria-hidden="true">{formatShortcut(shortcut, { apple: mac })}</span><span class="jn-sr">{speakShortcut(shortcut, { apple: mac })}</span></kbd>
