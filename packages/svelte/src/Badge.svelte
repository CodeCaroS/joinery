<script>
  // Badge: a count or a dot inside another element, e.g. <a>Inbox <Badge count={3} label="unread" /></a>.
  // The number shown is capped at max ("99+"); the full count and label are read as part of the element's
  // name. Nothing is rendered at 0, unless dot asks for a dot (then label says what is new).
  import { badgeShown, badgeSpoken } from "@codecaros/joinery-core/behaviors/badge.js";
  let { count = 0, max = 99, label, dot = false, class: className, ...rest } = $props();
</script>

{#if count > 0}
  <span {...rest} class={["jn-badge", className]}><span aria-hidden="true">{badgeShown(count, max)}</span><span class="jn-sr">{badgeSpoken(count, label)}</span></span>
{:else if dot}
  <span {...rest} class={["jn-badge", "jn-badge--dot", className]}><span class="jn-sr">{label}</span></span>
{/if}
