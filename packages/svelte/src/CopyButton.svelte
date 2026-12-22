<script>
  // Copy button: puts value on the clipboard and says so beside the button, shown and announced. If the
  // browser refuses, it says how to copy by hand. oncopy(value) after a successful copy.
  // texts overrides { label, copied, failed }; children, if given, are the label.
  import { copyText, COPY_TEXTS, COPIED_MS } from "@codecaros/joinery-core/behaviors/copy.js";
  import IconText from "./IconText.svelte";
  let { value, texts, variant = "secondary", size = "medium", iconStart, iconEnd, oncopy, class: className, children, ...rest } = $props();
  const t = $derived({ ...COPY_TEXTS, ...texts });
  let message = $state("");
  let timer = null;
  $effect(() => () => clearTimeout(timer));
  async function copy() {
    clearTimeout(timer);
    const ok = await copyText(value);
    message = ok ? t.copied : t.failed;
    if (ok) { timer = setTimeout(() => { message = ""; }, COPIED_MS); oncopy?.(value); }
  }
</script>

<span {...rest} class={["jn-copy", className]} data-copied={texts?.copied} data-failed={texts?.failed}>
  <button type="button" class={["jn-button", `jn-button--${variant}`, size === "small" && "jn-button--small", "jn-copy__button"]}
    data-value={value} onclick={copy}><span class="jn-button__label"><IconText icons={{ iconStart, iconEnd }}>{#if children}{@render children()}{:else}{t.label}{/if}</IconText></span></button>
  <span class="jn-copy__status" role="status">{message}</span>
</span>
