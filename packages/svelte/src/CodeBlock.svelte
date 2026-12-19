<script>
  // Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
  // as text and scrolls inside the box (wrap: wraps instead). oncopy(code) after a successful copy.
  // copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
  import CopyButton from "./CopyButton.svelte";
  let { code, label, language, copyLabel, texts, wrap = false, oncopy, class: className, ...rest } = $props();
</script>

<div {...rest} class={["jn-code", wrap && "jn-code--wrap", className]}>
  <div class="jn-code__bar">
    <p class="jn-code__label">{label}</p>
    <CopyButton value={code} size="small" {texts} {oncopy}>{copyLabel ?? `Copy ${label}`}</CopyButton>
  </div>
  <pre class="jn-code__body" tabindex="0" aria-label={label}><code class={language ? `language-${language}` : undefined}>{code}</code></pre>
</div>
