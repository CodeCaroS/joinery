<script>
  // Select: a native <select> with a visible label, hint and error, styled like TextField. id is required.
  // options: [{ value, label }]. bind:value holds the chosen value; onchange gets the new value.
  let { id, label, options, hint, error, width = "full", value = $bindable(), onchange, class: className, ...rest } = $props();
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<div class={["jn-field", width !== "full" && `jn-field--${width}`, className]}>
  <label class="jn-field__label" for={id}>{label}</label>
  <select {...rest} {id} class="jn-field__control jn-select" aria-describedby={described} aria-invalid={error ? "true" : undefined}
    onchange={event => { value = event.currentTarget.value; onchange?.(value); }}>
    {#each options as o (o.value)}<option value={o.value} selected={o.value === value}>{o.label}</option>{/each}
  </select>
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
