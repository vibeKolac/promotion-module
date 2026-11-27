<template>
  <v-card border elevation="0" class="pa-4" data-testid="cart-preview">
    <div class="d-flex align-center ga-2 mb-3">
      <v-icon color="primary" size="18">mdi-cart-outline</v-icon>
      <span class="text-body-2 font-weight-bold">Cart preview</span>
    </div>
    <div v-if="appAvailable" class="mb-3">
      <v-btn-toggle v-model="platform" mandatory divided density="compact" variant="outlined" color="primary">
        <v-btn value="web" size="small" data-testid="cart-platform-web">Web</v-btn>
        <v-btn value="app" size="small" data-testid="cart-platform-app">App</v-btn>
      </v-btn-toggle>
    </div>

    <div v-if="platform === 'app'" class="phone" data-testid="cart-app">
      <div class="phone__screen pa-4">
        <div class="d-flex align-center ga-3">
          <div class="skeleton skeleton--name flex-grow-1" />
          <div class="skeleton skeleton--price" />
        </div>
        <v-divider class="my-3" />
        <div class="d-flex align-center ga-3">
          <div class="skeleton skeleton--name flex-grow-1" />
          <div class="skeleton skeleton--price" />
        </div>
        <v-divider class="my-3" />
        <div class="d-flex align-start ga-3 place rounded pa-2" data-testid="cart-app-discount-row">
          <v-avatar rounded="circle" color="error" variant="flat" size="36">
            <v-icon size="20">mdi-sale</v-icon>
          </v-avatar>
          <div class="min-w-0">
            <div class="font-weight-bold text-body-2" :class="{ 'text-medium-emphasis': placeholder }" data-testid="cart-app-discount-name">
              {{ displayName }}
            </div>
            <v-chip size="x-small" color="error" variant="flat" class="mt-1">- 10 %</v-chip>
          </div>
        </div>
        <v-divider class="my-3" />
        <div class="d-flex align-center ga-3">
          <div class="skeleton skeleton--name flex-grow-1" />
          <div class="skeleton skeleton--price" />
        </div>
      </div>
    </div>

    <div v-else-if="discountLike" data-testid="cart-web">
      <div v-for="row in 2" :key="row" class="d-flex align-center ga-3 py-3 line">
        <div class="cart-image rounded bg-grey-lighten-3" />
        <div class="flex-grow-1 min-w-0">
          <div class="skeleton skeleton--name" />
          <div class="skeleton skeleton--short mt-2" />
        </div>
        <div class="skeleton skeleton--price" />
      </div>

      <div class="discount-row place rounded d-flex flex-wrap align-center ga-3 pa-3 mt-3" data-testid="cart-web-discount-row">
        <span class="tag-icon" aria-hidden="true">%<span class="tag-icon__dot" /></span>
        <div class="discount-text min-w-0">
          <div class="font-weight-bold text-body-2" :class="{ 'text-medium-emphasis': placeholder }" data-testid="cart-web-discount-name">
            {{ displayName }}
          </div>
          <div class="text-body-2" data-testid="cart-web-discount-text">Example text of the promotion</div>
          <span class="read-more text-info text-body-2">Read more</span>
        </div>
        <div class="discount-end d-flex align-center ga-3 ml-auto">
          <span class="font-weight-bold text-success text-body-2 text-no-wrap" data-testid="cart-web-discount-amount">{{ language.cartDiscount }}</span>
          <v-icon size="20" color="grey-darken-1" aria-hidden="true">mdi-delete-outline</v-icon>
        </div>
      </div>
    </div>

    <div v-else data-testid="cart-web-items">
      <div class="promo-line d-flex align-center ga-3 py-3 pl-3">
        <div class="cart-image rounded bg-grey-lighten-3" />
        <div class="flex-grow-1 min-w-0">
          <div class="text-body-2">Product with the promotion</div>
          <div class="text-caption text-medium-emphasis mt-1">Quantity: 2</div>
        </div>
        <div class="text-right text-no-wrap">
          <div class="text-caption text-decoration-line-through" data-testid="cart-web-old-price">{{ language.cartOldPrice }}</div>
          <div class="text-body-2 font-weight-bold text-error" data-testid="cart-web-new-price">{{ language.cartNewPrice }}</div>
        </div>
      </div>

      <div class="promo-line promo-line--nested ml-4">
        <v-chip label size="small" color="error" variant="flat" class="place my-2" data-testid="cart-web-gift-label">
          <span :class="{ 'text-medium-emphasis': placeholder }">{{ displayName }}</span>
        </v-chip>
        <div class="d-flex align-center ga-3 pb-3 pl-3">
          <div class="cart-image rounded bg-grey-lighten-3" />
          <div class="flex-grow-1 min-w-0">
            <div class="text-body-2">Free item</div>
            <div class="text-caption text-medium-emphasis mt-1">1 x</div>
          </div>
          <div class="text-body-2 font-weight-bold text-no-wrap" data-testid="cart-web-free-price">{{ language.cartFreePrice }}</div>
        </div>
      </div>
    </div>

    <p class="text-caption mt-3 mb-1" data-testid="cart-name-note">{{ note }}</p>
    <p class="text-caption text-medium-emphasis mb-0">
      The highlighted place shows the promotion name. Products, prices and cart layout are examples.
    </p>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import { STOREFRONT_SAMPLES } from '../../utils/storefrontSamples'

const props = defineProps({
  name: { type: String, default: '' },
  fallbackName: { type: String, default: '' },
  ruleType: { type: String, default: 'discount' },
  showApp: { type: Boolean, default: true },
  sample: { type: String, default: 'main', validator: (value) => value in STOREFRONT_SAMPLES },
})

const platformChoice = defineModel('platform', { default: 'web' })

const discountLike = computed(() => ['discount', 'step_discount'].includes(props.ruleType))
const appAvailable = computed(() => props.showApp && discountLike.value)
const platform = computed({
  get: () => (appAvailable.value ? platformChoice.value : 'web'),
  set: (value) => {
    platformChoice.value = value
  },
})

const language = computed(() => STOREFRONT_SAMPLES[props.sample])
const displayName = computed(() => props.name.trim() || props.fallbackName.trim() || 'Promotion name')
const placeholder = computed(() => !props.name.trim() && !props.fallbackName.trim())

const note = computed(() => {
  if (props.name.trim()) return 'Customers see this name in the cart instead of the promotion name.'
  if (props.fallbackName.trim()) return 'No cart name is set, so the promotion name is shown.'
  return 'Enter a promotion name or a cart name to see it here.'
})
</script>

<style scoped>
.cart-image {
  width: 40px;
  height: 40px;
  flex: none;
}

.skeleton {
  height: 10px;
  border-radius: 4px;
  background: rgba(var(--v-theme-on-surface), 0.12);
}

.skeleton--name {
  width: 80%;
}

.skeleton--short {
  width: 45%;
}

.skeleton--price {
  width: 40px;
  flex: none;
}

.line + .line {
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.12);
}

.promo-line {
  border-left: 3px solid rgb(var(--v-theme-error));
}

.promo-line--nested {
  border-left-width: 3px;
}

.min-w-0 {
  min-width: 0;
}

.discount-row {
  background: rgba(var(--v-theme-success), 0.15);
}

.tag-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  width: 44px;
  height: 28px;
  padding: 0 7px 0 9px;
  border-radius: 6px 14px 14px 6px;
  background: rgb(var(--v-theme-success));
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
}

.tag-icon__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff;
}

.place {
  outline: 2px dashed rgba(var(--v-theme-primary), 0.7);
  outline-offset: 2px;
}

.discount-text {
  flex: 1 1 140px;
}

.read-more {
  text-decoration: underline;
}

.phone {
  width: 260px;
  max-width: 100%;
  margin: 0 auto;
  border: 6px solid rgb(var(--v-theme-secondary));
  border-radius: 28px;
  overflow: hidden;
}

.phone__screen {
  min-height: 200px;
  background: rgb(var(--v-theme-surface));
}
</style>
