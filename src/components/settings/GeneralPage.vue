<!-- src/components/settings/GeneralPage.vue -->
<template>
  <v-container fluid class="pa-3 pa-sm-6">
    <Breadcrumbs />

    <ContentHeader>
      <h1 class="text-h5 font-weight-bold">{{ serbiaMode ? 'Global' : 'General' }}</h1>
      <template v-if="!serbiaMode" #right>
        <v-btn color="success" style="height: 48px" :loading="saving" @click="save">Save</v-btn>
      </template>
    </ContentHeader>

    <v-row>
      <v-col cols="12" md="6">

        <!-- Products & stock -->
        <template v-if="!serbiaMode">
        <div class="text-overline text-medium-emphasis mb-3">Products &amp; stock</div>
        <v-card border elevation="0" class="pa-5 mb-6">
          <div class="text-body-1 font-weight-bold mb-1">Gift SKU out-of-stock behaviour</div>
          <p class="text-caption text-medium-emphasis mb-5">
            Controls what happens to a gift rule when one of its gift SKUs goes out of stock.
          </p>

          <v-alert color="grey" variant="tonal" density="compact" class="mb-5">
            Rules with a single gift SKU are always paused when that SKU goes out of stock.
          </v-alert>

          <div class="text-body-2 font-weight-medium mb-2">Rule with multiple gift SKUs</div>
          <v-radio-group v-model="form.giftOosMulti" density="compact" hide-details>
            <v-radio value="remove">
              <template #label>
                <div>
                  <div class="text-body-2">Remove the out-of-stock SKU</div>
                  <div class="text-caption text-medium-emphasis">The rule stays active with the remaining gift options.</div>
                </div>
              </template>
            </v-radio>
            <v-radio value="pause">
              <template #label>
                <div>
                  <div class="text-body-2">Pause the rule</div>
                  <div class="text-caption text-medium-emphasis">The whole promotion is suspended even if other gift SKUs are still available.</div>
                </div>
              </template>
            </v-radio>
          </v-radio-group>
        </v-card>
        </template>

        <!-- Ineligible products -->
        <div v-if="serbiaMode" class="text-overline text-medium-emphasis mb-3">Products &amp; stock</div>
        <v-card border elevation="0" class="pa-5 mb-6">
          <div class="text-body-1 font-weight-bold mb-1">Products not eligible for promotions</div>
          <p v-if="serbiaMode" class="text-caption text-medium-emphasis mb-4">
            Anything listed below is excluded from every promotion. Use Configure to paste a list of SKUs.
            Excluded items show as
            <v-chip size="x-small" color="error" variant="tonal" label class="mx-1">Not allowed</v-chip>
            when selecting conditions or gift products in a rule.
            In a whole-cart promotion excluded SKUs are not counted in the subtotal and get no discount.
          </p>
          <p v-else class="text-caption text-medium-emphasis mb-4">
            Anything listed below is excluded from every promotion. Use Configure to see every item with
            its status, search, select several at once or paste a list of SKUs. Excluded items show as
            <v-chip size="x-small" color="error" variant="tonal" label class="mx-1">Not allowed</v-chip>
            when selecting conditions or gift products in a rule.
            In a whole-cart promotion excluded SKUs are not counted in the subtotal and get no discount.
          </p>

          <ExcludedItemsField
            v-if="!serbiaMode"
            v-model="form.excludedCategories"
            :items="categoryItems"
            label="Categories"
            noun="categories"
            class="mb-3"
          />

          <ExcludedItemsField
            v-if="!serbiaMode"
            v-model="form.excludedBrands"
            :items="brandItems"
            label="Brands"
            noun="brands"
            class="mb-3"
          />

          <ExcludedItemsField
            v-if="!serbiaMode"
            v-model="form.excludedProductLines"
            :items="productLineItems"
            label="Product lines"
            noun="product lines"
            class="mb-3"
          />

          <ExcludedItemsField
            :model-value="form.excludedSkus"
            @update:model-value="onExcludedSkusApplied"
            :items="skuItems"
            label="Product SKUs"
            noun="SKUs"
            bulk
            :mvp="serbiaMode"
            :rules="promotionsStore.items"
            :rule-link-base="ruleLinkBase"
          />

        </v-card>

        <!-- Prioritization & combinability -->
        <template v-if="!uxTestMode">
          <div class="text-overline text-medium-emphasis mb-3">Prioritization &amp; combinability</div>
          <v-card border elevation="0" class="pa-5 mb-6">
            <div class="text-body-1 font-weight-bold mb-1">Rule prioritization mode</div>
            <p class="text-caption text-medium-emphasis mb-5">
              Controls how promotion rules are prioritized and whether they can combine in a single cart.
            </p>

            <v-radio-group v-model="form.prioritizationMode" density="compact" hide-details>
              <v-radio value="manual">
                <template #label>
                  <div>
                    <div class="text-body-2">Manual</div>
                    <div class="text-caption text-medium-emphasis">Priority groups, processing order, and non-combinable rules are configured per rule.</div>
                  </div>
                </template>
              </v-radio>
              <v-radio value="automatic">
                <template #label>
                  <div>
                    <div class="d-flex align-center text-body-2">Automatic <v-chip size="x-small" color="warning" variant="tonal" label class="ml-2">Exploring</v-chip></div>
                    <div class="text-caption text-medium-emphasis">Prioritization and combinability are resolved by the system. Priority groups are disabled.</div>
                  </div>
                </template>
              </v-radio>
            </v-radio-group>

            <v-alert v-if="form.prioritizationMode === 'automatic'" color="grey" variant="tonal" density="compact" class="mt-4">
              User gets the best sales rule based on cart items to always get the best value. All rules are non-combinable.
            </v-alert>
          </v-card>
        </template>

        <!-- Accounting -->
        <div class="text-overline text-medium-emphasis mb-3">Accounting</div>
        <v-card border elevation="0" class="pa-5 mb-4">
          <div class="text-body-1 font-weight-bold mb-1">Cart-scope discount calculation</div>
          <p class="text-caption text-medium-emphasis mb-5">
            Controls how discounts from cart-scoped rules are calculated and shown to the customer on the frontend.
          </p>

          <v-radio-group v-model="form.cartDiscountCalculation" density="compact" hide-details>
            <v-radio value="per_item">
              <template #label>
                <div>
                  <div class="text-body-2">Distribute per item</div>
                  <div class="text-caption text-medium-emphasis">
                    The discount is split proportionally across all eligible items. Each item shows its adjusted price.
                    Preferred for accurate per-line tax handling and itemised invoices.
                  </div>
                </div>
              </template>
            </v-radio>
            <v-radio value="cart_total" class="mt-3">
              <template #label>
                <div>
                  <div class="text-body-2">Single cart-level deduction</div>
                  <div class="text-caption text-medium-emphasis">
                    Items keep their original prices. The total discount appears as one "Promotions" line in the cart summary.
                    Simpler frontend display; tax is calculated before the deduction.
                  </div>
                </div>
              </template>
            </v-radio>
          </v-radio-group>

          <v-alert
            v-if="form.cartDiscountCalculation === 'cart_total'"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-4"
          >
            Tax is applied to original item prices. Verify this complies with local tax regulations before using in production.
          </v-alert>

          <div v-if="serbiaMode" class="d-flex justify-end mt-4">
            <v-btn color="success" size="large" :loading="saving" @click="save">Save</v-btn>
          </div>
        </v-card>

        <v-card v-if="!serbiaMode" border elevation="0" class="pa-5">
          <div class="text-body-1 font-weight-bold mb-1">Free product prices</div>
          <p class="text-caption text-medium-emphasis mb-5">
            Nominal accounting prices assigned to free items. Each rule type can have a
            different value for compliance purposes (typically €0.01).
          </p>

          <v-text-field
            v-model.number="form.multiBuyFreePrice"
            label="Multi-buy free item price"
            type="number"
            prefix="€"
            variant="outlined"
            density="compact"
            hint="Applied to free items in multi-buy rules"
            persistent-hint
            class="mb-4 input-narrow"
          />

          <v-text-field
            v-model.number="form.giftFreePrice"
            label="Gift free item price"
            type="number"
            prefix="€"
            variant="outlined"
            density="compact"
            hint="Applied to free items in gift rules"
            persistent-hint
            class="input-narrow"
          />
        </v-card>

      </v-col>
    </v-row>

    <v-snackbar v-model="savedSnack" color="success" timeout="2500">
      Settings saved.
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useSettingsStore } from '../../stores/settings'
import { usePromotionsStore } from '../../stores/promotions'
import { drMaxProducts } from '../../mock/seed.js'
import ContentHeader from '../_common/ContentHeader.vue'
import Breadcrumbs from '../_common/Breadcrumbs.vue'
import ExcludedItemsField from './ExcludedItemsField.vue'
import { TYPE_OPTIONS } from '../../utils/conditionTypes'

const route = useRoute()
const uxTestMode = computed(() => route.path.startsWith('/uxtest') || route.path.startsWith('/serbia'))
const serbiaMode = computed(() => route.path.startsWith('/serbia'))
const store = useSettingsStore()
const promotionsStore = usePromotionsStore()
const ruleLinkBase = computed(() => ['/serbia', '/uxtest'].find(b => route.path.startsWith(b)) ?? '')
onMounted(() => promotionsStore.fetchAll())

const toItems = list => list.map(v => ({ value: v, title: v }))
const categoryItems = toItems(TYPE_OPTIONS.categories ?? [])
const brandItems = toItems(TYPE_OPTIONS.brands ?? [])
const productLineItems = toItems(TYPE_OPTIONS.product_lines ?? [])
const skuItems = drMaxProducts.map(p => ({ value: p.sku, title: p.name, subtitle: p.sku }))

const form = reactive({
  giftOosMulti: store.giftOosMulti,
  excludedCategories: [...store.excludedCategories],
  excludedBrands: [...store.excludedBrands],
  excludedSkus: [...store.excludedSkus],
  excludedProductLines: [...store.excludedProductLines],
  prioritizationMode: store.prioritizationMode,
  multiBuyFreePrice: store.multiBuyFreePrice,
  giftFreePrice: store.giftFreePrice,
  cartDiscountCalculation: store.cartDiscountCalculation,
})

const saving = ref(false)
const savedSnack = ref(false)

const breadcrumbs = [
  { title: 'Settings', disabled: true },
  { title: 'General', disabled: true },
]

function onExcludedSkusApplied(skus) {
  form.excludedSkus = skus
  if (!serbiaMode.value) return
  store.save({ excludedSkus: skus })
  savedSnack.value = true
}

async function save() {
  saving.value = true
  await new Promise(r => setTimeout(r, 300))
  store.save({
    giftOosMulti: form.giftOosMulti,
    excludedCategories: form.excludedCategories,
    excludedBrands: form.excludedBrands,
    excludedSkus: form.excludedSkus,
    excludedProductLines: form.excludedProductLines,
    prioritizationMode: form.prioritizationMode,
    multiBuyFreePrice: form.multiBuyFreePrice,
    giftFreePrice: form.giftFreePrice,
    cartDiscountCalculation: form.cartDiscountCalculation,
  })
  saving.value = false
  savedSnack.value = true
}
</script>
