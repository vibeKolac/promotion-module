<template>
  <v-card border elevation="0" class="pa-4">
    <div class="d-flex align-center mb-3">
      <v-icon color="primary" size="18">mdi-eye-outline</v-icon>
      <span class="text-body-2 font-weight-bold ml-2">Live preview</span>
    </div>

    <p v-if="!sentences.length" class="text-body-2 text-medium-emphasis mb-0" data-testid="preview-placeholder">
      Start filling in the rule - a preview will appear here as you configure it.
    </p>
    <p v-else class="text-body-2 mb-0" data-testid="preview-description">
      <template v-for="sentence in sentences" :key="sentence.key">
        <span :data-testid="`preview-${sentence.key}`" :class="sentence.highlight ? 'text-success font-weight-bold' : ''">
          <template v-for="(part, i) in sentence.parts" :key="i">
            <router-link
              v-if="part.to"
              :to="part.to"
              target="_blank"
              rel="noopener noreferrer"
              class="d-inline-flex align-center ga-1 text-success text-decoration-none"
              :data-testid="part.testid"
            >
              {{ part.text }}
              <v-icon size="small">mdi-open-in-new</v-icon>
            </router-link>
            <strong v-else-if="part.bold">{{ part.text }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </span>{{ ' ' }}
      </template>
    </p>

    <div v-if="storefrontLines.length" class="mt-3" data-testid="preview-storefront">
      <div class="d-flex align-center ga-3 mb-1">
        <span class="text-caption font-weight-bold text-medium-emphasis">STOREFRONT CONFIGURATION</span>
        <a
          href="#storefront-configuration"
          class="text-success text-body-2"
          data-testid="storefront-configuration-link"
          @click.prevent="scrollToStorefrontConfiguration"
        >Review</a>
      </div>
      <div v-for="line in storefrontLines" :key="line" class="text-body-2" data-testid="storefront-line">{{ line }}</div>
    </div>

    <RuleCollisionAlert :draft="draft" :rules="rules" :exclude-id="excludeId" :base-path="basePath" />
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import {
  conditionLabel,
  discountLabel,
  discountOf,
  subtotalCondition,
} from '../../utils/promotionCollisions'
import RuleCollisionAlert from './RuleCollisionAlert.vue'
import { useSettingsStore } from '../../stores/settings.js'
import { storefrontConfigurationLines, scrollToStorefrontConfiguration } from '../../utils/storefrontConfiguration.js'
import { useTagsStore } from '../../stores/tags.js'
import { TIME_CONFIGURATION_ENABLED, DEFAULT_START_TIME, DEFAULT_END_TIME, hasPause, pausesWholePeriod } from '../../utils/ruleDateTime.js'

const props = defineProps({
  draft: { type: Object, required: true },
  rules: { type: Array, default: () => [] },
  excludeId: { type: String, default: undefined },
  basePath: { type: String, default: '' },
})

const settingsStore = useSettingsStore()
const tagsStore = useTagsStore()

const storefrontLines = computed(() => {
  const labelNames = (props.draft.tags ?? []).map((id) => tagsStore.items.find((tag) => tag.id === id)?.name).filter(Boolean)
  return storefrontConfigurationLines(props.draft, labelNames)
})

function skusOf(conditions = []) {
  return conditions.flatMap(c => (c.type === 'group' ? skusOf(c.conditions) : c.field === 'skus' ? (c.values ?? []) : []))
}

const ruleSkus = computed(() => [...new Set(skusOf(props.draft.conditions))])
const excludedCount = computed(() => settingsStore.excludedSkus.length)

const formatDate = (value) =>
  value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) : ''

const formatWithTime = (date, time, fallback) =>
  date ? (TIME_CONFIGURATION_ENABLED ? `${formatDate(date)} ${time || fallback}` : formatDate(date)) : ''

const name = computed(() => props.draft.name?.trim() || null)
const discountText = computed(() => discountLabel(discountOf(props.draft)))
const conditionText = computed(() => conditionLabel(subtotalCondition(props.draft.conditions)))
const couponText = computed(() => props.draft.couponId?.trim() || null)

const sentences = computed(() => {
  const list = []
  const from = formatWithTime(props.draft.startDate, props.draft.startTime, DEFAULT_START_TIME)
  const to = formatWithTime(props.draft.endDate, props.draft.endTime, DEFAULT_END_TIME)
  if (name.value && discountText.value) {
    list.push({
      key: 'rule',
      parts: [
        { text: 'Rule ' },
        { text: name.value, bold: true },
        { text: ' gives ' },
        { text: discountText.value, bold: true },
        { text: ruleSkus.value.length ? ' off the items with the listed SKUs.' : ' off the cart total.' },
      ],
    })
  } else if (name.value) {
    list.push({ key: 'rule', parts: [{ text: 'Rule ' }, { text: name.value, bold: true }, { text: '.' }] })
  } else if (discountText.value) {
    list.push({
      key: 'rule',
      parts: [{ text: 'Gives ' }, { text: discountText.value, bold: true }, { text: ' off the cart total.' }],
    })
  }

  if (props.draft.type === 'multi_buy' && props.draft.multiBuyQty && props.draft.multiFreeQty) {
    const repeats = props.draft.multiMaxSteps ? `up to ${props.draft.multiMaxSteps} time(s)` : 'unlimited times'
    list.push({
      key: 'multibuy',
      parts: [
        { text: name.value ? 'Rule ' : '' },
        { text: name.value ?? '', bold: true },
        { text: name.value ? ': buy ' : 'Buy ' },
        { text: String(props.draft.multiBuyQty), bold: true },
        { text: ', get ' },
        { text: String(props.draft.multiFreeQty), bold: true },
        { text: ` cheapest item(s) free, repeats ${repeats}.` },
      ],
    })
  }

  if (ruleSkus.value.length) {
    list.push({
      key: 'skus',
      parts: [
        { text: props.draft.type === 'multi_buy' ? 'Counts only items with SKUs ' : 'Applies to items with SKUs ' },
        { text: ruleSkus.value.join(', '), bold: true },
        { text: '.' },
      ],
    })
  }

  if (conditionText.value) {
    list.push({
      key: 'condition',
      parts: [
        { text: 'Applies to carts with a subtotal ' },
        { text: conditionText.value, bold: true },
        { text: '.' },
      ],
    })
  }

  if (excludedCount.value && list.length) {
    list.push({
      key: 'not-valid-excluded',
      parts: [
        { text: 'Not valid for excluded products (' },
        {
          text: `${excludedCount.value} SKU${excludedCount.value === 1 ? '' : 's'}`,
          to: `${props.basePath}/settings/general`,
          testid: 'excluded-list-link',
        },
        { text: ').' },
      ],
    })
  }

  if (from && to) {
    list.push({
      key: 'period',
      parts: [{ text: 'Valid ' }, { text: from, bold: true }, { text: ' – ' }, { text: to, bold: true }, { text: '.' }],
    })
  } else if (from) {
    list.push({ key: 'period', parts: [{ text: 'Valid from ' }, { text: from, bold: true }, { text: '.' }] })
  } else if (to) {
    list.push({ key: 'period', parts: [{ text: 'Valid until ' }, { text: to, bold: true }, { text: '.' }] })
  }

  if (hasPause(props.draft)) {
    const pauseFrom = formatWithTime(props.draft.pauseStart, props.draft.pauseStartTime, DEFAULT_START_TIME)
    const pauseTo = formatWithTime(props.draft.pauseEnd, props.draft.pauseEndTime, DEFAULT_END_TIME)
    list.push(
      pausesWholePeriod(props.draft)
        ? {
            key: 'pause',
            highlight: true,
            parts: [
              { text: 'Paused for the whole time, ' },
              { text: pauseFrom, bold: true },
              { text: ' – ' },
              { text: pauseTo, bold: true },
              { text: ': the promotion will not apply at any point.' },
            ],
          }
        : { key: 'pause', parts: [{ text: 'Paused ' }, { text: pauseFrom, bold: true }, { text: ' – ' }, { text: pauseTo, bold: true }, { text: '.' }] },
    )
  }

  if (couponText.value) {
    list.push({
      key: 'coupon',
      parts: [{ text: 'Coupon code: ' }, { text: couponText.value, bold: true }, { text: '.' }],
    })
  }

  return list
})
</script>
