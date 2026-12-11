<template>
  <v-btn v-bind="$attrs" :class="{ 'esa-btn-icon-only': iconOnly }">
    <v-icon v-if="iconLeft" :icon="`mdi-${iconLeft}`" size="22" :class="{ 'mr-2': !iconOnly }" />
    <slot />
  </v-btn>
</template>

<script setup>
import { computed, useSlots } from 'vue'

defineOptions({ inheritAttrs: false })

defineProps({
  iconLeft: { type: String, default: null },
})

const slots = useSlots()
const iconOnly = computed(() => !slots.default)
</script>

<style scoped>
.esa-btn-icon-only {
  min-width: 40px !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
