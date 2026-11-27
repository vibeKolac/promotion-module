<template>
  <component :is="smAndDown ? 'v-dialog' : 'v-menu'" v-model="open" v-bind="overlayProps">
    <template #activator="{ props: activatorProps }">
      <v-btn
        v-bind="activatorProps"
        icon="mdi-image-outline"
        size="small"
        variant="text"
         color="grey-darken-1"
        :data-testid="`placement-${field}`"
        :aria-label="heading"
      />
    </template>
    <v-card class="pa-4" data-testid="placement-card">
      <div class="text-body-2 font-weight-bold" :class="intro ? 'mb-1' : 'mb-3'">{{ heading }}</div>
      <p v-if="intro" class="text-body-2 mb-3" data-testid="placement-intro">{{ intro }}</p>
      <div class="d-flex flex-column flex-sm-row ga-4">
        <figure v-for="view in views" :key="view.key" class="ma-0" :style="{ flex: view.key === 'web' ? '2 1 0' : '1 1 0' }">
          <svg v-if="field !== 'cartName'" :viewBox="view.box" class="placement-svg" role="img" :aria-label="view.caption">
            <template v-if="view.key === 'web'">
              <rect x="2" y="2" width="156" height="116" rx="4" class="frame" />
              <rect x="10" y="18" width="60" height="52" rx="3" class="block" />
              <rect x="14" y="22" width="16" height="5" rx="2.5" :class="mark('labels')" />
              <rect x="14" y="29" width="22" height="5" rx="2.5" :class="mark('labels')" />
              <rect x="10" y="76" width="12" height="12" rx="2" class="block block--soft" />
              <rect x="25" y="76" width="12" height="12" rx="2" class="block block--soft" />
              <rect x="40" y="76" width="12" height="12" rx="2" class="block block--soft" />
              <rect x="55" y="76" width="12" height="12" rx="2" class="block block--soft" />
              <rect x="82" y="10" width="62" height="5" rx="2" class="block" />
              <rect x="82" y="19" width="36" height="4" rx="2" class="block" />
              <rect x="82" y="28" width="44" height="4" rx="2" class="block" />
              <rect x="82" y="36" width="68" height="34" rx="4" class="frame frame--thin" />
              <rect x="88" y="41" width="22" height="6" rx="2" class="block" />
              <rect x="88" y="52" width="56" height="12" rx="3" class="block" />
              <rect x="82" y="74" width="16" height="4" rx="2" class="block block--soft" />
              <rect x="102" y="74" width="16" height="4" rx="2" class="block block--soft" />
              <rect x="122" y="74" width="16" height="4" rx="2" class="block block--soft" />
              <rect x="82" y="82" width="68" height="10" rx="3" :class="mark('title')" />
              <rect x="82" y="94" width="68" height="14" rx="3" :class="mark('text')" />
              <rect x="82" y="110" width="16" height="4" rx="2" :class="mark('legal')" />
            </template>
            <template v-else>
              <rect x="2" y="2" width="66" height="116" rx="10" class="frame" />
              <rect x="10" y="8" width="50" height="22" rx="3" class="block" />
              <rect x="13" y="11" width="14" height="4" rx="2" :class="mark('labels')" />
              <rect x="13" y="17" width="19" height="4" rx="2" :class="mark('labels')" />
              <rect x="10" y="34" width="40" height="4" rx="2" class="block" />
              <rect x="10" y="41" width="50" height="14" rx="5" class="block" />
              <rect x="10" y="58" width="20" height="4" rx="2" class="block" />
              <rect x="10" y="66" width="12" height="12" rx="3" class="block" />
              <rect x="26" y="66" width="34" height="5" rx="2" :class="mark('title')" />
              <rect x="26" y="74" width="34" height="4" rx="2" :class="mark('text')" />
              <rect x="26" y="82" width="14" height="4" rx="2" :class="mark('legal')" />
              <rect x="6" y="92" width="58" height="22" rx="6" :class="sheetMark" />
            </template>
          </svg>
          <svg v-else :viewBox="view.box" class="placement-svg" role="img" :aria-label="view.caption">
            <template v-if="view.key === 'web' && cartMode === 'discount'">
              <rect x="2" y="2" width="156" height="116" rx="4" class="frame" />
              <rect x="10" y="12" width="22" height="16" rx="2" class="block" />
              <rect x="38" y="14" width="56" height="4" rx="2" class="block" />
              <rect x="38" y="22" width="30" height="4" rx="2" class="block" />
              <rect x="126" y="17" width="24" height="5" rx="2" class="block" />
              <rect x="10" y="34" width="140" height="1" class="block" />
              <rect x="10" y="40" width="22" height="16" rx="2" class="block" />
              <rect x="38" y="42" width="56" height="4" rx="2" class="block" />
              <rect x="38" y="50" width="30" height="4" rx="2" class="block" />
              <rect x="126" y="45" width="24" height="5" rx="2" class="block" />
              <rect x="10" y="62" width="140" height="1" class="block" />
              <rect x="10" y="70" width="140" height="24" rx="3" :class="mark('cartName')" />
              <rect x="15" y="76" width="14" height="14" rx="3" class="block" />
              <rect x="35" y="76" width="60" height="5" rx="2" class="block" />
              <rect x="35" y="84" width="40" height="4" rx="2" class="block block--soft" />
              <rect x="120" y="80" width="26" height="5" rx="2" class="block" />
              <rect x="10" y="102" width="140" height="8" rx="3" class="block block--soft" />
            </template>
            <template v-else-if="view.key === 'web'">
              <rect x="2" y="2" width="156" height="116" rx="4" class="frame" />
              <rect x="10" y="12" width="2" height="30" class="block" />
              <rect x="18" y="14" width="22" height="16" rx="2" class="block" />
              <rect x="46" y="16" width="56" height="4" rx="2" class="block" />
              <rect x="46" y="24" width="30" height="4" rx="2" class="block" />
              <rect x="118" y="15" width="32" height="4" rx="2" class="block block--soft" />
              <rect x="122" y="22" width="28" height="5" rx="2" class="block" />
              <rect x="22" y="48" width="78" height="8" rx="4" :class="mark('cartName')" />
              <rect x="18" y="48" width="2" height="36" class="block" />
              <rect x="26" y="60" width="22" height="16" rx="2" class="block" />
              <rect x="54" y="62" width="56" height="4" rx="2" class="block" />
              <rect x="54" y="70" width="24" height="4" rx="2" class="block block--soft" />
              <rect x="136" y="64" width="14" height="5" rx="2" class="block" />
              <rect x="10" y="98" width="140" height="8" rx="3" class="block block--soft" />
            </template>
            <template v-else>
              <rect x="2" y="2" width="66" height="116" rx="10" class="frame" />
              <rect x="10" y="12" width="36" height="5" rx="2" class="block" />
              <rect x="50" y="12" width="12" height="5" rx="2" class="block" />
              <rect x="10" y="22" width="50" height="1" class="block" />
              <rect x="10" y="28" width="36" height="5" rx="2" class="block" />
              <rect x="50" y="28" width="12" height="5" rx="2" class="block" />
              <rect x="10" y="38" width="50" height="1" class="block" />
              <rect x="8" y="44" width="54" height="18" rx="4" :class="mark('cartName')" />
              <rect x="12" y="48" width="10" height="10" rx="5" class="block" />
              <rect x="26" y="49" width="30" height="4" rx="2" class="block" />
              <rect x="26" y="55" width="14" height="3" rx="1.5" class="block block--soft" />
              <rect x="10" y="68" width="50" height="1" class="block" />
              <rect x="10" y="74" width="36" height="5" rx="2" class="block" />
              <rect x="50" y="74" width="12" height="5" rx="2" class="block" />
              <rect x="6" y="98" width="58" height="14" rx="6" class="block block--soft" />
            </template>
          </svg>
          <figcaption class="text-caption mt-1">{{ view.caption }}</figcaption>
        </figure>
      </div>
      <div v-if="smAndDown" class="d-flex justify-end mt-3">
        <v-btn variant="text" color="info" size="small" data-testid="placement-close" @click="closeOverlay">Close</v-btn>
      </div>
    </v-card>
  </component>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'

const props = defineProps({
  showApp: { type: Boolean, default: true },
  ruleType: { type: String, default: 'discount' },
  field: { type: String, required: true, validator: (value) => ['title', 'text', 'legal', 'labels', 'cartName'].includes(value) },
})

const { smAndDown } = useDisplay()

const open = ref(false)

function closeOverlay() {
  open.value = false
}

const overlayProps = computed(() =>
  smAndDown.value
    ? { width: '92%', maxWidth: 420 }
    : { openOnHover: true, openOnClick: true, closeOnContentClick: false, location: 'bottom end', minWidth: 380, maxWidth: 380 },
)

const captions = {
  title: {
    web: 'Headline with an icon, in the offer block under the buy box',
    app: 'Red headline in Offers and at the top of the Details sheet',
  },
  text: {
    web: 'Paragraph under the headline in the same block',
    app: 'One line in Offers, in full in the Details sheet',
  },
  legal: {
    web: 'Opens from the Details link at the end of the block',
    app: 'Below the text in the Details sheet',
  },
  labels: {
    web: 'Small badges on top of the product image, at its top left',
    app: 'Small badges on top of the product image',
  },
  cartName: {
    web: 'Discount row for a discount or step discount, red label over the free item for a multi-buy',
    app: 'Discount row in the cart list, for a discount or step discount only',
  },
}

const headings = {
  labels: 'What an action label is',
  cartName: 'What the cart name is',
}

const heading = computed(() => headings[props.field] ?? 'Where this text is shown')

const intros = {
  labels:
    'A short badge (for example 3 for 2) that tells customers which promotion applies to a product. It is also shown on the product in category listings of the web and the app.',
  cartName:
    'The name of the promotion in the shopping cart. Once it is defined it replaces the promotion name from the top of the rule for customers; if it is empty, the promotion name is used.',
}

const cartTypeLine = computed(() => {
  const label = typeLabels[props.ruleType] ?? typeLabels.discount
  if (cartMode.value === 'discount') {
    return `${label}: the name is shown in the discount row of the web cart${props.showApp ? ' and of the app cart' : ''}.`
  }
  const like = props.ruleType === 'gift' ? ', like a multi-buy' : ''
  return `${label}: the name is shown on the red label over the free item of the web cart${like}. The app does not show it.`
})

const intro = computed(() => {
  const text = intros[props.field] ?? ''
  const base = props.showApp ? text : text.replace('web and the app', 'web')
  return props.field === 'cartName' ? `${base} ${cartTypeLine.value}` : base
})

const typeLabels = { discount: 'Discount', step_discount: 'Step discount', multi_buy: 'Multi-buy', gift: 'Gift' }
const cartMode = computed(() => (['discount', 'step_discount'].includes(props.ruleType) ? 'discount' : 'items'))
const appShown = computed(() => props.showApp && !(props.field === 'cartName' && cartMode.value === 'items'))

const cartCaptions = {
  discount: {
    web: 'Discount row of the cart, with the name, text and amount',
    app: 'Discount row in the cart list',
  },
  items: {
    web: 'Red label over the free item of the cart',
    app: '',
  },
}

const views = computed(() => {
  const text = props.field === 'cartName' ? cartCaptions[cartMode.value] : captions[props.field]
  return [
    { key: 'web', box: '0 0 160 120', caption: `Web: ${text.web}` },
    { key: 'app', box: '0 0 70 120', caption: `App: ${text.app}` },
  ].filter((view) => view.key === 'web' || appShown.value)
})

const mark = (target) => (target === props.field ? `marked marked--${target}` : 'block')

const sheetMark = computed(() => (props.field === 'labels' ? 'block block--soft' : `marked marked--${props.field} marked--soft`))
</script>

<style scoped>
.placement-svg {
  display: block;
  width: 100%;
  max-width: 260px;
  height: auto;
  margin: 0 auto;
}

.frame {
  fill: none;
  stroke: rgba(var(--v-theme-on-surface), 0.38);
  stroke-width: 1.5;
}

.frame--thin {
  stroke-width: 1;
}

.block {
  fill: rgba(var(--v-theme-on-surface), 0.12);
}

.block--soft {
  fill: rgba(var(--v-theme-on-surface), 0.06);
}

.marked {
  stroke-width: 1.5;
}

.marked--title {
  fill: rgba(var(--v-theme-warning), 0.35);
  stroke: rgb(var(--v-theme-warning));
}

.marked--text {
  fill: rgba(var(--v-theme-info), 0.35);
  stroke: rgb(var(--v-theme-info));
}

.marked--labels {
  fill: rgba(var(--v-theme-error), 0.35);
  stroke: rgb(var(--v-theme-error));
}

.marked--cartName {
  fill: rgba(var(--v-theme-success), 0.35);
  stroke: rgb(var(--v-theme-success));
}

.marked--legal {
  fill: rgba(var(--v-theme-secondary), 0.35);
  stroke: rgb(var(--v-theme-secondary));
}

.marked--soft {
  stroke-dasharray: 3 2;
}
</style>
