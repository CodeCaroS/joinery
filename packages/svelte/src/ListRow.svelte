<script>
  // List row (an <li>): state word, title (a link with href), source line, progress, error, hint, actions (children).
  // state: "neutral" | "running" | "failed" | "ok". progress: 0 to 100, null while the amount is unknown, or left out.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import ProgressLine from "./ProgressLine.svelte";
  import IconText from "./IconText.svelte";
  let { state = "neutral", stateLabel, title, href, source, progress, progressLabel = "{title}: progress", error, hint, iconStart, iconEnd, class: className, children, ...rest } = $props();
  const bar = $derived(progress !== undefined && progress !== false);
</script>

<li {...rest} class={["jn-row", className]}>
  <span class={["jn-status", `jn-status--${state}`, "jn-row__state"]}>{stateLabel}</span>
  <div class="jn-row__body">
    <p class="jn-row__title">{#if href}<a class="jn-row__link" href={safeHref(href)}><IconText icons={{ iconStart, iconEnd }}>{title}</IconText></a>{:else}<IconText icons={{ iconStart, iconEnd }}>{title}</IconText>{/if}</p>
    {#if source}<p class="jn-row__source">{source}</p>{/if}
    {#if bar}<ProgressLine class="jn-row__progress" label={progressLabel.split("{title}").join(title)} value={typeof progress === "number" ? progress : undefined} />{/if}
    {#if error}<p class="jn-row__error">{error}</p>{/if}
    {#if hint}<p class="jn-row__hint">{hint}</p>{/if}
  </div>
  {#if children}<div class="jn-row__actions">{@render children()}</div>{/if}
</li>
