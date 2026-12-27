<script>
  // Checkbox with its label beside it, for a choice sent with a form. For consent: one box per purpose,
  // never checked in advance, the label names what is agreed to. checked is bindable; onchange gets the boolean.
  // todo strikes the label through once ticked, for a list that is worked off.
  let { id, label, hint, error, checked = $bindable(false), todo = false, onchange, class: className, ...rest } = $props();
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
</script>

<div class={["jn-check", todo && "jn-check--todo", className]}>
  <input {...rest} type="checkbox" {id} class="jn-check__input" {checked} aria-describedby={described}
    aria-invalid={error ? "true" : undefined}
    onchange={event => { checked = event.currentTarget.checked; onchange?.(checked); }} />
  <label class="jn-check__label" for={id}>{label}</label>
  {#if hint}<p class="jn-check__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-check__error" id="{id}-error">{error}</p>{/if}
</div>
