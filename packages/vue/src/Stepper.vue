<script setup>
// Stepper: the steps of a wizard and where you are. steps: [{ label, href? }]; current is the 0-based index of
// the current step. Done steps with href link back. countText ("Step {n} of {total}") and doneLabel are the
// words around it.
import { safeHref } from "@codecaros/joinery-core/behaviors/url.js";
import { IconText } from "./icon-text.js";
const props = defineProps({
  steps: { type: Array, default: () => [] }, current: { type: Number, default: 0 }, label: { type: String, default: "Steps" },
  countText: { type: String, default: "Step {n} of {total}" }, doneLabel: { type: String, default: "done" },
});
const count = () => props.countText.replace("{n}", props.current + 1).replace("{total}", props.steps.length);
const state = i => (i < props.current ? "done" : i === props.current ? "current" : "upcoming");
</script>

<template>
  <div class="jn-stepper">
    <p class="jn-stepper__count">{{ count() }}: {{ steps[current]?.label }}</p>
    <ol class="jn-stepper__list" :aria-label="label">
      <li v-for="(step, i) in steps" :key="step.label" :class="['jn-stepper__step', `jn-stepper__step--${state(i)}`]" :aria-current="state(i) === 'current' ? 'step' : undefined">
        <a v-if="state(i) === 'done' && step.href" class="jn-stepper__link" :href="safeHref(step.href)"><span class="jn-stepper__mark jn-glyph jn-glyph--check" aria-hidden="true"></span><span class="jn-stepper__label"><IconText :icons="step">{{ step.label }}</IconText><span class="jn-sr">{{ ` (${doneLabel})` }}</span></span></a>
        <template v-else><span :class="['jn-stepper__mark', state(i) === 'done' && 'jn-glyph jn-glyph--check']" aria-hidden="true">{{ state(i) === "done" ? "" : i + 1 }}</span><span class="jn-stepper__label"><IconText :icons="step">{{ step.label }}</IconText><span v-if="state(i) === 'done'" class="jn-sr">{{ ` (${doneLabel})` }}</span></span></template>
      </li>
    </ol>
  </div>
</template>
