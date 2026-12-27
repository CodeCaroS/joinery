<script>
  // Checkbox group: a fieldset with a legend and one native checkbox per option, for several answers to one
  // question. id names the group and is the first box's id; the others get `${id}-${value}`.
  // options: [{ value, label, hint? }]. bind:value holds the list of ticked values, in the order of the
  // options, then those not among them now; onchange gets it. scroll puts a long list in a box of its own that scrolls. Other attributes
  // go to the fieldset.
  import { checkedValues } from "@codecaros/joinery-core/behaviors/checked.js";
  let { id, label, options, hint, error, scroll = false, value = $bindable([]), onchange, class: className, ...rest } = $props();
  let list = $state();
  const described = $derived([hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
  const boxId = i => (i === 0 ? id : `${id}-${options[i].value}`);
</script>

<fieldset {...rest} class={["jn-checks", className]} aria-describedby={described}>
  <legend class="jn-checks__legend">{label}</legend>
  {#if hint}<p class="jn-checks__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-checks__error" id="{id}-error">{error}</p>{/if}
  <div bind:this={list} class={["jn-checks__list", scroll && "jn-checks__list--scroll"]}>
    {#each options as o, i (o.value)}
      <div class="jn-check">
        <input type="checkbox" class="jn-check__input" id={boxId(i)} name={id} value={o.value}
          aria-describedby={[o.hint && `${boxId(i)}-about`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
          aria-invalid={error ? "true" : undefined}
          checked={(value ?? []).includes(o.value)} onchange={() => { value = checkedValues(list, value); onchange?.(value); }} />
        <label class="jn-check__label" for={boxId(i)}>{o.label}</label>
        {#if o.hint}<p class="jn-check__hint" id="{boxId(i)}-about">{o.hint}</p>{/if}
      </div>
    {/each}
  </div>
</fieldset>
