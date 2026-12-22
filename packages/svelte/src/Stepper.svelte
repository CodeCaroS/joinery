<script>
  // Stepper: the steps of a wizard and where you are. steps: [{ label, href? }]; current is the 0-based index of
  // the current step. Done steps with href link back. countText ("Step {n} of {total}") and doneLabel are the
  // words around it.
  import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
  import IconText from "./IconText.svelte";
  let { steps = [], current = 0, label = "Steps", countText = "Step {n} of {total}", doneLabel = "done", class: className, ...rest } = $props();
  const state = i => (i < current ? "done" : i === current ? "current" : "upcoming");
  let count = $derived(countText.replace("{n}", current + 1).replace("{total}", steps.length));
</script>

{#snippet inner(step, i)}<span class={["jn-stepper__mark", state(i) === "done" && "jn-glyph jn-glyph--check"]} aria-hidden="true">{state(i) === "done" ? "" : i + 1}</span><span class="jn-stepper__label"><IconText icons={step}>{step.label}</IconText>{#if state(i) === "done"}<span class="jn-sr">{` (${doneLabel})`}</span>{/if}</span>{/snippet}

<div {...rest} class={["jn-stepper", className]}>
  <p class="jn-stepper__count">{`${count}: ${steps[current]?.label ?? ""}`}</p>
  <ol class="jn-stepper__list" aria-label={label}>
    {#each steps as step, i (step.label)}
      <li class={["jn-stepper__step", `jn-stepper__step--${state(i)}`]} aria-current={state(i) === "current" ? "step" : undefined}>{#if state(i) === "done" && step.href}<a class="jn-stepper__link" href={safeHref(step.href)}>{@render inner(step, i)}</a>{:else}{@render inner(step, i)}{/if}</li>
    {/each}
  </ol>
</div>
