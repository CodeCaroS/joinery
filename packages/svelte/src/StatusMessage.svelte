<script>
  // Status message: a line that is announced when its text changes. tone: "info" | "ok" | "error".
  // ok and info use role="status" (polite), error role="alert". Render it from the start, empty, and
  // change only the text, so screen readers hear each new message once.
  let { tone = "info", class: className, children, ...rest } = $props();
  const ICONS = { ok: "check", error: "alert" };
</script>

<p {...rest} class={["jn-message", `jn-message--${tone}`, className]} role={tone === "error" ? "alert" : "status"}>{#if children && ICONS[tone]}<span class="jn-message__icon jn-glyph jn-glyph--{ICONS[tone]}" aria-hidden="true"></span>{/if}{#if children}<span class="jn-message__text">{@render children()}</span>{/if}</p>
