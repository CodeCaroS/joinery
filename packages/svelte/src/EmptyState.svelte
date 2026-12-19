<script>
  // Empty state: title says what is missing ("No videos yet"), children why and how to fill it,
  // the action snippet holds at most one primary Button (plus a quiet link if needed). Show it only once loading is over.
  let { title, action, class: className, children, ...rest } = $props();
</script>

<div {...rest} class={["jn-empty", className]}>
  <p class="jn-empty__title">{title}</p>
  {#if children}<p class="jn-empty__text">{@render children()}</p>{/if}
  {#if action}<div class="jn-empty__actions">{@render action()}</div>{/if}
</div>
