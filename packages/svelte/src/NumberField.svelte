<script>
  // Number field: a labelled type=number input between − and + buttons. bind:value is a number or null (empty).
  // Typing is allowed and checked by the browser against min, max and step; the buttons step and stay within
  // them. unit ("kg") sits in the frame and is read with the input. The buttons are out of the tab order
  // (arrow keys step the focused input) and named from decreaseLabel / increaseLabel ("{label}" is replaced).
  // disabled or readonly also stops the buttons.
  import { stepValue, atLimit, readNumber, stepLabel, saidText, numberInputMode, ignoreWheel } from "@codecaros/joinery-core/behaviors/number.js";
  let { id, label, hint, error, value = $bindable(), min, max, step = 1, unit, width = "s",
        decreaseLabel = "Decrease {label}", increaseLabel = "Increase {label}", onchange, class: className, ...rest } = $props();
  let said = $state("");
  const limits = $derived({ min, max, locked: Boolean(rest.disabled || rest.readonly || rest.readOnly) });
  const described = $derived([unit && `${id}-unit`, hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined);
  function set(next) { value = next; onchange?.(next); }
  function press(direction) {
    if (atLimit(value, direction, limits)) return;
    const next = stepValue(value, direction, { min, max, step });
    said = saidText(next, unit, said);
    set(next);
  }
</script>

<div class={["jn-field", "jn-number", width !== "full" && `jn-field--${width}`, className]}>
  <label class="jn-field__label" for={id}>{label}</label>
  <div class="jn-field__group">
    <button type="button" class="jn-number__step" tabindex="-1" aria-controls={id} aria-label={stepLabel(decreaseLabel, label)}
      aria-disabled={atLimit(value, -1, limits) ? "true" : undefined} onclick={() => press(-1)}><span class="jn-glyph jn-glyph--minus" aria-hidden="true"></span></button>
    <input {...rest} type="number" {id} class="jn-field__control jn-number__input" inputmode={numberInputMode(min)} {min} {max} {step}
      value={value ?? ""} aria-describedby={described} aria-invalid={error ? "true" : undefined}
      onwheel={event => { ignoreWheel(event); rest.onwheel?.(event); }} oninput={event => set(readNumber(event.target))} />
    {#if unit}<span class="jn-field__affix" id="{id}-unit">{unit}</span>{/if}
    <button type="button" class="jn-number__step" tabindex="-1" aria-controls={id} aria-label={stepLabel(increaseLabel, label)}
      aria-disabled={atLimit(value, 1, limits) ? "true" : undefined} onclick={() => press(1)}><span class="jn-glyph jn-glyph--plus" aria-hidden="true"></span></button>
  </div>
  <span class="jn-sr" role="status">{said}</span>
  {#if hint}<p class="jn-field__hint" id="{id}-hint">{hint}</p>{/if}
  {#if error}<p class="jn-field__error" id="{id}-error">{error}</p>{/if}
</div>
