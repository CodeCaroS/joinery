<script>
  // App bar: the page header with a skip link, the name linking home (logo snippet, decorative), the main
  // navigation (items: [{ href, label, current? }]) and tools at the end (children, e.g. a ThemeSwitch).
  // withBottomBar leaves the navigation out under 600px, for an app that shows it in a BottomBar there.
  // skipTo: id of the main content, null for no skip link. Put it first in <body>.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import SkipLink from "./SkipLink.svelte";
  import IconText from "./IconText.svelte";
  let { title, home = "/", logo, items = [], navLabel = "Main", skipTo = "main", skipLabel = "Skip to content", withBottomBar = false,
        class: className, children, ...rest } = $props();
</script>

<header {...rest} class={["jn-appbar", withBottomBar && "jn-appbar--with-bar", className]}>
  {#if skipTo}<SkipLink target={skipTo} label={skipLabel} />{/if}
  <a class="jn-appbar__home" href={safeHref(home)}>
    {#if logo}<span class="jn-appbar__logo" aria-hidden="true">{@render logo()}</span>{/if}
    <span class="jn-appbar__title">{title}</span>
  </a>
  {#if items.length}
    <nav class="jn-appbar__nav" aria-label={navLabel}>
      <ul class="jn-appbar__list">
        {#each items as item (item.href)}<li><a class="jn-appbar__item" href={safeHref(item.href)} aria-current={item.current ? "page" : undefined}><IconText icons={item}>{item.label}</IconText></a></li>{/each}
      </ul>
    </nav>
  {/if}
  {#if children}<div class="jn-appbar__end">{@render children()}</div>{/if}
</header>
