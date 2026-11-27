<template>
  <v-card border elevation="0" class="pa-4" data-testid="storefront-preview">
    <div class="d-flex align-center ga-2 mb-3">
      <v-icon color="primary" size="18">mdi-storefront-outline</v-icon>
      <span class="text-body-2 font-weight-bold">Storefront preview</span>
    </div>
    <div v-if="showApp" class="mb-3">
      <v-btn-toggle v-model="platform" mandatory divided density="compact" variant="outlined" color="primary">
        <v-btn value="web" size="small" data-testid="platform-web">Web</v-btn>
        <v-btn value="app" size="small" data-testid="platform-app">App</v-btn>
      </v-btn-toggle>
    </div>

    <div v-if="platform === 'web'" data-testid="preview-web">
      <div class="d-flex ga-4">
        <div class="image-wrap">
          <div class="pdp-image rounded bg-grey-lighten-3" />
          <div v-if="labels" class="label-overlay" data-testid="web-labels">
            <v-chip v-for="name in labels" :key="name" size="x-small" color="error" variant="flat" class="label-chip" data-testid="label-badge">{{ name }}</v-chip>
            <v-chip v-if="!labels.length" size="x-small" color="error" variant="flat" class="label-chip label-placeholder" data-testid="label-placeholder">Action label</v-chip>
          </div>
        </div>
        <div class="flex-grow-1 min-w-0">
          <div class="skeleton skeleton--name" />
          <div class="skeleton skeleton--short mt-2" />
          <v-sheet border rounded class="pa-3 mt-3">
            <div class="text-h6 font-weight-bold text-no-wrap" data-testid="web-price">{{ language.price }}</div>
            <v-btn color="success" size="small" block class="add-to-cart mt-2 pe-none" tabindex="-1" data-testid="web-add-to-cart">{{ language.addToCart }}</v-btn>
          </v-sheet>
          <div class="d-flex align-center ga-2 mt-4">
            <v-avatar rounded="lg" color="error" variant="tonal" size="32">
              <v-icon size="20">mdi-gift-outline</v-icon>
            </v-avatar>
            <span class="font-weight-bold" :class="{ 'text-medium-emphasis': !title }" data-testid="web-title">
              {{ title || 'Promotion title' }}
            </span>
          </div>
          <p class="text-body-2 mt-2 mb-1" :class="{ 'text-medium-emphasis': !text }" data-testid="web-text">
            {{ text || 'Promotion text' }}
          </p>
          <v-menu v-if="legal" :close-on-content-click="false" location="top start" max-width="340">
            <template #activator="{ props: menuProps }">
              <a v-bind="menuProps" class="details-link d-inline-block py-1 text-primary text-body-2" data-testid="web-details-link">Details</a>
            </template>
            <v-card class="pa-4 text-body-2" data-testid="web-legal">{{ legal }}</v-card>
          </v-menu>
        </div>
      </div>
    </div>

    <div v-else class="phone" data-testid="preview-app">
      <div class="phone__screen pa-4">
        <div class="image-wrap mb-3">
          <div class="app-image rounded bg-grey-lighten-3" />
          <div v-if="labels" class="label-overlay" data-testid="app-labels">
            <v-chip v-for="name in labels" :key="name" size="x-small" color="error" variant="flat" class="label-chip" data-testid="label-badge">{{ name }}</v-chip>
            <v-chip v-if="!labels.length" size="x-small" color="error" variant="flat" class="label-chip label-placeholder" data-testid="label-placeholder">Action label</v-chip>
          </div>
        </div>
        <div class="skeleton skeleton--name" />
        <div class="skeleton skeleton--short mt-2" />
        <div class="rounded-xl bg-grey-lighten-4 pa-3 mt-4 text-center">
          <div class="text-h6 font-weight-bold" data-testid="app-price">{{ language.price }}</div>
          <v-btn color="success" size="small" block rounded="pill" class="add-to-cart mt-2 pe-none" tabindex="-1" data-testid="app-add-to-cart">{{ language.addToCart }}</v-btn>
        </div>

        <div class="text-subtitle-1 font-weight-bold mt-4">Offers</div>
        <div class="d-flex ga-3 mt-2">
          <v-avatar rounded="lg" color="error" variant="tonal" size="40">
            <v-icon>mdi-sale</v-icon>
          </v-avatar>
          <div class="offer-body">
            <div class="font-weight-bold text-error" :class="{ 'text-medium-emphasis': !title }" data-testid="app-title">
              {{ title || 'Promotion title' }}
            </div>
            <div class="offer-clamp text-body-2" :class="{ 'text-medium-emphasis': !text }" data-testid="app-text">
              {{ text || 'Promotion text' }}
            </div>
            <a class="details-link d-inline-block py-1 text-primary text-body-2" data-testid="app-details-link" @click="sheetOpen = true">Details</a>
          </div>
        </div>

        <div v-if="sheetOpen" class="phone__scrim" @click.self="sheetOpen = false">
          <div class="phone__sheet pa-4" data-testid="app-sheet">
            <div class="d-flex align-start">
              <v-avatar rounded="lg" color="error" variant="tonal" size="40">
                <v-icon>mdi-sale</v-icon>
              </v-avatar>
              <v-spacer />
              <v-btn icon="mdi-close" size="small" variant="outlined" aria-label="Close" data-testid="app-sheet-close" @click="sheetOpen = false" />
            </div>
            <div class="text-h6 font-weight-bold mt-3" :class="{ 'text-medium-emphasis': !title }" data-testid="app-sheet-title">
              {{ title || 'Promotion title' }}
            </div>
            <p class="text-body-2 mt-2" :class="{ 'text-medium-emphasis': !text }" data-testid="app-sheet-text">
              {{ text || 'Promotion text' }}
            </p>
            <template v-if="legal">
              <v-divider class="my-3" />
              <p class="text-body-2 mb-0" data-testid="app-sheet-legal">{{ legal }}</p>
            </template>
          </div>
        </div>
      </div>
    </div>

    <p class="text-caption text-medium-emphasis mt-3 mb-0">
      Product, price and page layout are examples.
    </p>
  </v-card>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { STOREFRONT_SAMPLES } from '../../utils/storefrontSamples'

const props = defineProps({
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  legal: { type: String, default: '' },
  labels: { type: Array, default: null },
  showApp: { type: Boolean, default: true },
  sample: { type: String, default: 'main', validator: (value) => value in STOREFRONT_SAMPLES },
})

const platformChoice = defineModel('platform', { default: 'web' })
const platform = computed({
  get: () => (props.showApp ? platformChoice.value : 'web'),
  set: (value) => {
    platformChoice.value = value
  },
})
const language = computed(() => STOREFRONT_SAMPLES[props.sample])
const sheetOpen = ref(false)

watch(platform, () => {
  sheetOpen.value = false
})
</script>

<style scoped>
.pdp-image {
  width: 80px;
  height: 80px;
  flex: none;
}

.image-wrap {
  position: relative;
  flex: none;
}

.app-image {
  height: 84px;
}

.label-overlay {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.label-chip {
  max-width: 100%;
  height: 16px;
  font-size: 10px;
}

.label-chip :deep(.v-chip__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.label-placeholder {
  opacity: 0.55;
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

.details-link {
  cursor: pointer;
  text-decoration: underline;
}

.pe-none {
  pointer-events: none;
}

.min-w-0 {
  min-width: 0;
}

.add-to-cart {
  height: auto;
  min-height: 28px;
  padding-block: 6px;
  white-space: normal;
  line-height: 1.2;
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
  position: relative;
  height: 420px;
  background: rgb(var(--v-theme-surface));
}

.offer-body {
  min-width: 0;
}

.offer-clamp {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.phone__scrim {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  background: rgba(0, 0, 0, 0.4);
}

.phone__sheet {
  width: 100%;
  max-height: 100%;
  overflow-y: auto;
  border-radius: 20px 20px 0 0;
  background: rgb(var(--v-theme-surface));
}
</style>
