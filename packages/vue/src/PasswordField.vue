<script setup>
// Password field: a TextField frame with a Show / Hide button that turns the password into plain text and
// back, says so in a status, and hides it again when the form is sent. autocomplete is "current-password"
// for sign-in and "new-password" when choosing one. texts overrides { show, hide, showName, hideName,
// shown, hidden }. v-model holds the password; emits toggle(visible).
import { computed, onBeforeUnmount, onMounted, ref, useAttrs } from "vue";
import { PASSWORD_TEXTS } from "@codecaros/joinery-core/behaviors/field.js";
defineOptions({ inheritAttrs: false });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hint: String,
  error: String,
  autocomplete: { type: String, default: "current-password" },
  width: { type: String, default: "full" },
  texts: { type: Object, default: undefined },
  modelValue: { type: String, default: undefined },
});
const emit = defineEmits(["update:modelValue", "toggle"]);
const attrs = useAttrs();
const controlAttrs = computed(() => { const { class: _, ...rest } = attrs; return rest; });
const t = computed(() => ({ ...PASSWORD_TEXTS, ...props.texts }));
// Without v-model the field still keeps what was typed when it renders again.
const typed = ref(undefined);
function onInput(event) { typed.value = event.target.value; emit("update:modelValue", event.target.value); }
const visible = ref(false);
const said = ref("");
const input = ref(null);
const described = computed(() => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(" ") || undefined);
function show(next) { visible.value = next; said.value = next ? t.value.shown : t.value.hidden; emit("toggle", next); }
// Sending the form hides the password again; the document finds the form whenever the field is put into one.
const hide = event => { if (visible.value && event.target.contains(input.value)) show(false); };
onMounted(() => document.addEventListener("submit", hide, true));
onBeforeUnmount(() => document.removeEventListener("submit", hide, true));
</script>

<template>
  <div :class="['jn-field', 'jn-password', width !== 'full' && `jn-field--${width}`, attrs.class]"
    :data-texts="texts ? JSON.stringify(texts) : undefined">
    <label class="jn-field__label" :for="id">{{ label }}</label>
    <div class="jn-field__group">
      <input v-bind="controlAttrs" ref="input" :type="visible ? 'text' : 'password'" :id="id" class="jn-field__control jn-password__input"
        :autocomplete="autocomplete" spellcheck="false" autocapitalize="none" :value="modelValue !== undefined ? modelValue : typed ?? attrs.value"
        :aria-describedby="described" :aria-invalid="error ? 'true' : undefined"
        @input="onInput" />
      <button type="button" class="jn-field__action jn-password__toggle" :aria-controls="id"
        :aria-label="visible ? t.hideName : t.showName" @click="show(!visible)">
        <span>{{ visible ? t.hide : t.show }}</span><span aria-hidden="true">{{ visible ? t.show : t.hide }}</span>
      </button>
    </div>
    <span class="jn-sr" role="status">{{ said }}</span>
    <p v-if="hint" class="jn-field__hint" :id="`${id}-hint`">{{ hint }}</p>
    <p v-if="error" class="jn-field__error" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
