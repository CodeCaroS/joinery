<script>
  // Text field with a visible label. id is required: it ties label, hint and error to the control.
  // multiline renders a textarea. bind:value holds the text. Other attributes go to the control.
  // clearLabel ("Clear {label}") adds a clear button in the frame, shown while there is text.
  import { clearInput, fieldActionName } from "@codecaros/joinery-core/behaviors/field.js";
  let { id, label, hint, error, multiline = false, width = "full", prefix, suffix, clearLabel, value = $bindable(), class: className, ...rest } = $props();
  // prefix, suffix and the clear button sit in the field's frame; not with multiline.
  const affixed = $derived(!multiline && Boolean(prefix || suffix || clearLabel));
  let input = $state();
  const described = $derived([affixed && prefix && `${id}-prefix`, affixed && suffix && `${id}-suffix`, hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean).join(" ") || undefined);
</script>

<div class={["jn-field", width !== "full" && `jn-field--${width}`, className]}>
  <label class="jn-field__label" for={id}>{label}</label>
  {#if multiline}
    <textarea {...rest} {id} class="jn-field__control" bind:value aria-describedby={described}
      aria-invalid={error ? "true" : undefined}></textarea>
  {:else if affixed}
    <div class="jn-field__group">
      {#if prefix}<span class="jn-field__affix" id="{id}-prefix">{prefix}</span>{/if}
      <input {...rest} {id} class="jn-field__control" bind:value bind:this={input} aria-describedby={described}
        aria-invalid={error ? "true" : undefined} />
      {#if suffix}<span class="jn-field__affix" id="{id}-suffix">{suffix}</span>{/if}
      {#if clearLabel}<button type="button" class="jn-field__clear" aria-controls={id} aria-label={fieldActionName(clearLabel, label)}
        hidden={!value || Boolean(rest.disabled || rest.readonly || rest.readOnly)} onclick={() => clearInput(input)}><span class="jn-glyph jn-glyph--clear" aria-hidden="true"></span></button>{/if}
    </div>
  {:else}
    <input {...rest} {id} class="jn-field__control" bind:value aria-describedby={described}
      aria-invalid={error ? "true" : undefined} />
  {/if}
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
