<script>
  // Skeleton: grey placeholder blocks in the shape of content that is loading for the first time. Static, hidden
  // from screen readers; the region that loads carries aria-busy. lines: text lines, media: a block above them.
  // label ("Loading videos") makes it a status that says those words.
  let { lines = 3, media = false, label, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-skeleton", className]} role={label ? "status" : undefined} aria-hidden={label ? undefined : "true"}>
  {#if label}<span class="jn-sr">{label}</span>{/if}
  {#if media}<span class="jn-skeleton__media"></span>{/if}
  {#each { length: lines } as _, i (i)}<span class="jn-skeleton__line"></span>{/each}
</div>
