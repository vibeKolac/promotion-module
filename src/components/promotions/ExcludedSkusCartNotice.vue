<template>
  <v-alert color="grey" variant="tonal" density="compact" class="text-body-2" :class="$attrs.class">
    <div>
      {{ compact && count ? `${count} excluded SKU${count === 1 ? '' : 's'}. ` : '' }}In a whole-cart promotion excluded SKUs are left out of the subtotal and get no discount.
    </div>
    <div class="text-caption mt-1">
      Example: cart with A 100 (excluded), B 60, C 40. Subtotal for the condition is 100 (B + C), and a 10% discount is 10, not 20.
    </div>
    <router-link v-if="compact && settingsLink" :to="settingsLink" class="section-link mt-1 d-inline-flex">
      Excluded SKUs in settings
    </router-link>
  </v-alert>
</template>

<script setup>
defineOptions({ inheritAttrs: false })

defineProps({
  count: { type: Number, default: null },
  compact: { type: Boolean, default: false },
  settingsLink: { type: String, default: null },
})
</script>
