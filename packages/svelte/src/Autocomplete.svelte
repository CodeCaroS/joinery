<script>
  // Autocomplete: a text field that suggests completions (places, earlier searches) while people may keep
  // their own text (APG combobox with list autocomplete). suggestions: strings. bind:value: the text;
  // onchange gets it as it is typed and when a suggestion is taken. Arrow keys move through the suggestions,
  // Enter or a tap takes one, Escape closes the list and keeps the text; the part that matches is marked.
  // For a choice from a fixed list, use Combobox; for addresses and e-mail, a TextField with the browser's
  // own autocomplete.
  import { createCombobox, AUTOCOMPLETE_TEXTS } from "@codecaros/joinery-core/behaviors/combobox.js";
  let { id, label, suggestions = [], value = $bindable(""), filter = true, loading = false, hint, error, placeholder,
    texts, onchange, class: className, ...rest } = $props();
  let el = $state();
  let ctl;
  const t = $derived({ ...AUTOCOMPLETE_TEXTS, ...texts });
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
  $effect(() => {
    ctl = createCombobox(el, { onChange: v => { value = v; onchange?.(v); } });
    return () => ctl.destroy();
  });
  $effect(() => { suggestions; value; loading; ctl?.refresh(value); });
</script>

<div bind:this={el} class={["jn-field", "jn-combobox", "jn-autocomplete", className]} data-free="" data-value={value ?? ""}
  data-filter={filter ? undefined : "off"} data-text-results={t.results} data-text-one={t.one} data-text-none={t.none} data-text-loading={t.loading}>
  <label class="jn-field__label" id="{id}-label" for={id}>{label}</label>
  <div class="jn-combobox__box">
  <input {...rest} {id} class="jn-field__control jn-combobox__input" type="text" role="combobox" aria-expanded="false"
    aria-controls="{id}-list" aria-autocomplete="list" autocomplete="off" {placeholder}
    defaultValue={value ?? ""} aria-describedby={described} aria-invalid={error ? "true" : undefined}>
  <div class="jn-combobox__popup" hidden>
    <ul id="{id}-list" class="jn-combobox__list" role="listbox" aria-labelledby="{id}-label" aria-busy={loading ? "true" : undefined}>
      {#each suggestions as s, i (i)}<li id="{id}-opt-{i}" class="jn-combobox__option" role="option" data-value={s} aria-selected="false">{s}</li>{/each}
    </ul>
    <p class="jn-combobox__note" aria-hidden="true" hidden></p>
  </div>
  </div>
  <p class="jn-combobox__status jn-sr" role="status"></p>
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
