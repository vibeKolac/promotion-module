<template>
  <v-textarea
    :model-value="text"
    label="SKU include list"
    placeholder="SKU-A, SKU-B"
    hint="Enter one SKU per line or separate SKUs with commas."
    persistent-hint
    variant="outlined"
    density="comfortable"
    rows="1"
    auto-grow
    @update:model-value="onInput"
  />
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue'])

const text = ref(props.modelValue.join('\n'))

watch(() => props.modelValue, (next) => {
  if (parse(text.value).join('\n') !== next.join('\n')) text.value = next.join('\n')
})

function parse(value) {
  return [...new Set((value ?? '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean))]
}

function onInput(value) {
  text.value = value
  emit('update:modelValue', parse(value))
}
</script>
