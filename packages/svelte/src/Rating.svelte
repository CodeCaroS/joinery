<script>
  // Rating: stars as a radio group to give a rating, or (readOnly) a row of stars that is read as "4 of 5".
  // Input: id names the group; label is the question; each star has its number written under it.
  // bind:value holds the chosen number; onchange gets it. readOnly: value may have decimals (the stars
  // round, the text keeps them); text sets the words, with {value} and {max}.
  import { ratingSteps, ratingFilled, ratingText } from "@codecaros/joinery-core/behaviors/rating.js";
  let { id, label, value = $bindable(), max = 5, readOnly = false, text = "{value} of {max}", onchange, class: className, ...rest } = $props();
  const filled = $derived(ratingFilled(value, max));
</script>

{#if readOnly}
  <span {...rest} class={["jn-rating", "jn-rating--display", className]} role="img" aria-label={ratingText(value, max, text)}>
    {#each ratingSteps(max) as n (n)}<span class={["jn-rating__star", n <= filled && "jn-rating__star--on"]} aria-hidden="true"></span>{/each}
  </span>
{:else}
  <fieldset {...rest} class={["jn-rating", className]}>
    <legend class="jn-rating__legend">{label}</legend>
    <div class="jn-rating__options">
      {#each ratingSteps(max) as n (n)}
        <label class="jn-rating__option">
          <input type="radio" class="jn-rating__input" id={n === 1 ? id : `${id}-${n}`} name={id} value={n}
            checked={n === value} onchange={() => { value = n; onchange?.(n); }} />
          <span class="jn-rating__star" aria-hidden="true"></span>
          <span class="jn-rating__number">{n}</span>
        </label>
      {/each}
    </div>
  </fieldset>
{/if}
