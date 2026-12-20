<script>
  // Code block: the code with its label and a copy button in a bar on top, as one box. The code is shown
  // as text, line by line, highlighted when language is known, and scrolls inside the box (wrap: wraps
  // instead). lineNumbers shows numbers that are not copied. oncopy(code) after a successful copy.
  // copyLabel defaults to "Copy " + label; texts overrides the copy status { copied, failed }.
  import { highlightLines } from "@codecaros/joinery-core/behaviors/highlight.js";
  import CopyButton from "./CopyButton.svelte";
  let { code, label, language, lineNumbers = false, copyLabel, texts, wrap = false, oncopy, class: className, ...rest } = $props();
  const lines = $derived(highlightLines(code, language));
</script>

<div {...rest} class={["jn-code", wrap && "jn-code--wrap", lineNumbers && "jn-code--numbered", className]}>
  <div class="jn-code__bar">
    <p class="jn-code__label">{label}</p>
    <CopyButton value={code} size="small" {texts} {oncopy}>{copyLabel ?? `Copy ${label}`}</CopyButton>
  </div>
  <pre class="jn-code__body" tabindex="0" role="region" aria-label={label}><code class={language ? `language-${language}` : undefined}>{#each lines as line, i}{#if i}{"\n"}{/if}<span class="jn-code__line">{#each line as t}{#if t.t}<span class={`jn-code__${t.t}`}>{t.s}</span>{:else}{t.s}{/if}{/each}</span>{/each}</code></pre>
</div>
