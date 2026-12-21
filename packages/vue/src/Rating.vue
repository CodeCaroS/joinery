<script setup>
// Rating: stars as a radio group to give a rating, or (readOnly) a row of stars that is read as "4 of 5".
// Input: id names the group; label is the question; each star has its number written under it. v-model
// holds the chosen number. readOnly: value may have decimals (the stars round, the text keeps them); text
// sets the words, with {value} and {max}. Filled and empty stars differ in shape, not only in color.
import { computed } from "vue";
import { ratingSteps, ratingFilled, ratingText } from "@codecaros/joinery-core/behaviors/rating.js";
const props = defineProps({
  id: String, label: String, modelValue: { type: Number, default: undefined }, max: { type: Number, default: 5 },
  readOnly: Boolean, text: { type: String, default: "{value} of {max}" },
});
const emit = defineEmits(["update:modelValue"]);
const steps = computed(() => ratingSteps(props.max));
const filled = computed(() => ratingFilled(props.modelValue, props.max));
</script>

<template>
  <span v-if="readOnly" class="jn-rating jn-rating--display" role="img" :aria-label="ratingText(modelValue, max, text)">
    <span v-for="n in steps" :key="n" :class="['jn-rating__star', n <= filled && 'jn-rating__star--on']" aria-hidden="true"></span>
  </span>
  <fieldset v-else class="jn-rating">
    <legend class="jn-rating__legend">{{ label }}</legend>
    <div class="jn-rating__options">
      <label v-for="n in steps" :key="n" class="jn-rating__option">
        <input type="radio" class="jn-rating__input" :id="n === 1 ? id : `${id}-${n}`" :name="id" :value="n"
          :checked="n === modelValue" @change="emit('update:modelValue', n)" />
        <span class="jn-rating__star" aria-hidden="true"></span>
        <span class="jn-rating__number">{{ n }}</span>
      </label>
    </div>
  </fieldset>
</template>
