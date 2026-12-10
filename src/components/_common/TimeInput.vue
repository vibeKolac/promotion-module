<template>
  <v-text-field
    :model-value="modelValue"
    type="time"
    variant="outlined"
    density="compact"
    prepend-inner-icon="mdi-clock-outline"
    v-bind="$attrs"
    @update:model-value="emit('update:modelValue', $event || null)"
  />
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  modelValue: { type: String, default: null },
})

const emit = defineEmits(['update:modelValue'])
</script>
