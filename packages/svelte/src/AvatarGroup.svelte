<script>
  // Avatar group: the first max people as avatars, then "+n" for the rest, read as moreText ("{n} more").
  // label names the group. people: [{ name, src }].
  import { moreText as fillMore } from "@codecaros/joinery-core/behaviors/avatar.js";
  import Avatar from "./Avatar.svelte";
  let { label, people, max = 3, size = "m", moreText = "{n} more", class: className, ...rest } = $props();
  const shown = $derived(people.slice(0, max));
  const hidden = $derived(people.length - shown.length);
</script>

{#if people?.length}
<div {...rest} class={["jn-avatars", className]} role="group" aria-label={label}>
  {#each shown as p, i (i)}<Avatar name={p.name} src={p.src} {size} />{/each}
  {#if hidden > 0}<span class={["jn-avatar", "jn-avatars__more", size !== "m" && `jn-avatar--${size}`]} role="img"
    aria-label={fillMore(moreText, hidden)}><span aria-hidden="true">+{hidden}</span></span>{/if}
</div>
{/if}
