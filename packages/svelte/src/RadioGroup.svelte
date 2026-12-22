<script>
  // Radio group: a fieldset with a legend and native radio buttons. id names the group and is the first
  // radio's id; the others get `${id}-${value}`. options: [{ value, label }]. bind:value holds the chosen
  // value; onchange gets it. Hint and error describe the whole group. Other attributes go to the fieldset.
  let { id, label, options, hint, error, required = false, value = $bindable(), onchange, class: className, ...rest } = $props();
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<fieldset {...rest} role="radiogroup" class={["jn-radios", className]} aria-invalid={error ? "true" : undefined} aria-describedby={described}>
  <legend class="jn-radios__legend">{label}</legend>
  {#if hint}<p class="jn-radios__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-radios__error" id="{id}-error">{error}</p>{/if}
  {#each options as o, i (o.value)}
    <div class="jn-radios__option">
      <input type="radio" class="jn-radios__input" id={i === 0 ? id : `${id}-${o.value}`} name={id} value={o.value} required={required || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        checked={o.value === value} onchange={() => { value = o.value; onchange?.(o.value); }} />
      <label class="jn-radios__label" for={i === 0 ? id : `${id}-${o.value}`}>{o.label}</label>
    </div>
  {/each}
</fieldset>
