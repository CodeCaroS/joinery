<script>
  // Password field: a TextField frame with a Show / Hide button that turns the password into plain text and
  // back, says so in a status, and hides it again when the form is sent. autocomplete is "current-password"
  // for sign-in and "new-password" when choosing one. texts overrides { show, hide, showName, hideName,
  // shown, hidden }. bind:value holds the password; ontoggle(visible).
  import { PASSWORD_TEXTS } from "@codecaros/joinery-core/behaviors/field.js";
  let { id, label, hint, error, autocomplete = "current-password", width = "full", texts, ontoggle, value = $bindable(),
        class: className, ...rest } = $props();
  const t = $derived({ ...PASSWORD_TEXTS, ...texts });
  let visible = $state(false);
  let said = $state("");
  let input = $state();
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
  function show(next) { visible = next; said = next ? t.shown : t.hidden; ontoggle?.(next); }
  $effect(() => {
    const form = input?.form;
    if (!form) return;
    const hide = () => { if (input?.type === "text") show(false); };
    form.addEventListener("submit", hide);
    return () => form.removeEventListener("submit", hide);
  });
</script>

<div class={["jn-field", "jn-password", width !== "full" && `jn-field--${width}`, className]}
  data-texts={texts ? JSON.stringify(texts) : undefined}>
  <label class="jn-field__label" for={id}>{label}</label>
  <div class="jn-field__group">
    <input {...rest} bind:this={input} type={visible ? "text" : "password"} {id} class="jn-field__control jn-password__input"
      {autocomplete} spellcheck="false" autocapitalize="none" bind:value
      aria-describedby={described} aria-invalid={error ? "true" : undefined} />
    <button type="button" class="jn-field__action jn-password__toggle" aria-controls={id}
      aria-label={visible ? t.hideName : t.showName} onclick={() => show(!visible)}>
      <span>{visible ? t.hide : t.show}</span>
    </button>
  </div>
  <span class="jn-sr" role="status">{said}</span>
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
