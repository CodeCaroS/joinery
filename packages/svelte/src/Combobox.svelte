<script>
  // Combobox: a text field that filters a list of options as you type (APG combobox, listbox popup).
  // options: [{ value, label }]. bind:value: the chosen value, or with multiple an array shown as chips;
  // onchange gets it. onsearch gets the text, for an app that loads options itself (filter={false},
  // loading while it does). A status line says how many results there are. For a few known options,
  // Select stays the better choice.
  import { createCombobox, COMBOBOX_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
  import { fill } from "@codecaros/joinery-core/behaviors/chips.js";
  let { id, label, options = [], value = $bindable(), multiple = false, filter = true, loading = false, hint, error, placeholder,
    texts, name, onchange, onsearch, class: className, ...rest } = $props();
  let el = $state();
  let ctl;
  const t = $derived({ ...COMBOBOX_TEXTS, ...texts });
  const values = $derived(multiple ? (value ?? []) : []);
  const labelOf = v => options.find(o => o.value === v)?.label ?? v;
  const single = $derived(multiple || !value ? "" : labelOf(value));
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
  $effect(() => {
    ctl = createCombobox(el, { onChange: v => { value = v; onchange?.(v); }, onSearch: q => onsearch?.(q) });
    return () => ctl.destroy();
  });
  $effect(() => { options; value; loading; ctl?.refresh(value); });
</script>

<div bind:this={el} class={["jn-field", "jn-combobox", className]} data-value={multiple ? undefined : (value ?? "")}
  data-label={multiple || !value ? undefined : single} data-multiple={multiple ? "" : undefined}
  data-filter={filter ? undefined : "off"} data-name={multiple ? name : undefined} data-text-results={texts ? t.results : undefined} data-text-one={texts ? t.one : undefined}
  data-text-none={texts ? t.none : undefined} data-text-loading={texts ? t.loading : undefined} data-text-remove={texts ? t.remove : undefined} data-text-removed={texts ? t.removed : undefined}>
  <label class="jn-field__label" id="{id}-label" for={id}>{label}</label>
  {#if multiple}
    <ul class="jn-combobox__chosen" aria-labelledby="{id}-label">
      {#each values as v (v)}<li><button type="button" class="jn-combobox__chip" data-value={v} aria-label={fill(t.remove, { label: labelOf(v) })}>{labelOf(v)}<span class="jn-combobox__x" aria-hidden="true"></span></button>{#if name}<input type="hidden" {name} value={v} disabled={rest.disabled} form={rest.form}>{/if}</li>{/each}
    </ul>
  {/if}
  {#if name && !multiple}<input class="jn-combobox__value" type="hidden" {name} value={value ?? ""} disabled={rest.disabled} form={rest.form}>{/if}
  <div class="jn-combobox__box">
  <input {...rest} {id} class="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
    aria-controls="{id}-list" aria-autocomplete="list" autocomplete="off" {placeholder}
    value={single} aria-describedby={described} aria-invalid={error ? "true" : undefined}>
  <div class="jn-combobox__popup" hidden>
    <ul id="{id}-list" class="jn-combobox__list" role="listbox" aria-labelledby="{id}-label"
      aria-multiselectable={multiple ? "true" : undefined} aria-busy={loading ? "true" : undefined}>
      {#each options as o, i (o.value)}<li id="{id}-opt-{i}" class="jn-combobox__option" role="option" data-value={o.value}
        aria-selected={multiple && values.includes(o.value) ? "true" : "false"}>{o.label}</li>{/each}
    </ul>
    <p class="jn-combobox__note" aria-hidden="true" hidden></p>
  </div>
  </div>
  <p class="jn-combobox__status jn-sr" role="status"></p>
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
