<template>
  <div class="usage-limits-section mt-5 pt-4">
    <v-divider class="mb-4" />
    <div class="d-flex flex-column ga-1">
      <div class="d-flex align-center">
        <span class="text-body-2 text-high-emphasis font-weight-medium">Usage limits</span>
        <HelpTooltip :text="helpText" class="ml-1" />
      </div>
      <v-switch
        v-model="enabled"
        color="success"
        density="compact"
        persistent-hint
        hint="Restrict how many times this rule can be applied."
        :label="enabled ? 'Enabled' : 'Disabled'"
        class="mt-1"
      />
      <template v-if="enabled">
        <v-text-field
          v-if="showPerCustomer"
          v-model.number="perCustomer"
          label="Max usages per customer"
          type="number"
          min="1"
          variant="outlined"
          density="compact"
          hide-details
          placeholder="Unlimited"
          class="mt-3"
        />
        <v-text-field
          v-model.number="perRule"
          label="Max usages per rule (total)"
          type="number"
          min="1"
          variant="outlined"
          density="compact"
          hide-details
          placeholder="Unlimited"
          class="mt-3"
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import HelpTooltip from '../_common/HelpTooltip.vue'

const props = defineProps({
  showPerCustomer: { type: Boolean, default: false },
})

const enabled = defineModel('enabled', { type: Boolean, default: false })
const perCustomer = defineModel('perCustomer', { default: null })
const perRule = defineModel('perRule', { default: null })

const USAGE_DEFINITION = 'A usage is counted when the rule is applied in a created order. Cancelled or delivered status is not tracked, so a cancelled order still counts.'

const helpText = computed(() =>
  props.showPerCustomer
    ? `Cap how many times this rule can fire. Per-customer limit prevents one shopper from using the same discount repeatedly. Total cap protects budget across all customers. ${USAGE_DEFINITION}`
    : `Cap how many times this rule can be used across all customers to protect the budget. ${USAGE_DEFINITION}`,
)
</script>
