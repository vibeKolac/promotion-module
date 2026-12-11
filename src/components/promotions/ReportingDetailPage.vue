<!-- src/components/promotions/ReportingDetailPage.vue -->
<template>
  <v-container fluid class="pa-3 pa-sm-6">
    <Breadcrumbs :append-breadcrumbs="breadcrumbs" />

    <ContentHeader>
      <h1 class="text-h5 font-weight-bold">{{ promotion?.name ?? 'Rule detail' }}</h1>
      <template #right>
        <v-btn variant="outlined" :to="`${basePath}/promotions/reporting`">Back to reporting</v-btn>
      </template>
    </ContentHeader>

    <!-- Summary stats -->
    <v-row class="mb-4">
      <v-col cols="6" sm="3">
        <v-card border elevation="0" class="pa-4">
          <div class="text-caption text-medium-emphasis mb-1">
            Total usages
            <HelpTooltip class="ml-1" text="How many times the rule was applied in created orders. Cancelled orders are included, so this can be higher than Completed orders." />
          </div>
          <div class="text-h6 font-weight-bold text-success">
            {{ promotion?.usageCount?.toLocaleString() ?? '—' }}
          </div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card border elevation="0" class="pa-4">
          <div class="text-caption text-medium-emphasis mb-1">
            Completed orders
            <HelpTooltip class="ml-1" text="Orders that used the rule and were completed. Cancelled orders are not included." />
          </div>
          <div class="text-h6 font-weight-bold text-success">
            {{ promotion?.completedOrders?.toLocaleString() ?? '—' }}
          </div>
        </v-card>
      </v-col>
      <v-col v-if="serbiaMode" cols="6" sm="3">
        <v-card border elevation="0" class="pa-4">
          <div class="text-caption text-medium-emphasis mb-1">
            Total discount
            <HelpTooltip class="ml-1" text="The sum of the rule discount of the orders in the table below. The amounts are with VAT." />
          </div>
          <div class="text-h6 font-weight-bold text-success">{{ totalDiscount }}</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Search -->
    <TextInput
      v-model="search"
      prepend-inner-icon="mdi-magnify"
      placeholder="Search in all columns"
      hide-details
      class="mb-4"
      :class="mobile ? '' : 'search-input'"
    />

    <!-- Filters (ESA filter card) -->
    <TableFilterCard @submit="applyFilters" @reset="resetFilters">
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.createdFrom" label="Order created: From" hide-details="auto" />
      </v-col>
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.createdTo" label="Order created: To" hide-details="auto" :min="draft.createdFrom" />
      </v-col>
    </TableFilterCard>

    <!-- Orders table -->
    <v-card border elevation="0">
      <div class="d-flex align-center flex-wrap pa-4 pb-0">
        <div class="text-body-1 font-weight-bold">Order detail</div>
        <v-spacer />
        <TableSavedFilters
          :storage-key="`promotion-reporting-detail${basePath}_filters`"
          :seed="seedFilters"
          :options="filterOptions"
          :can-save="canSaveFilter"
          @apply="applySavedFilter"
        />
        <TableExportActions :filename="`${promotion?.name ?? 'promotion'}-orders.csv`" :columns="headers" :all-rows="orders" :rows="filteredOrders" :visible-keys="headers.map(h => h.key)" />
      </div>
      <v-data-table
        :headers="headers"
        :items="filteredOrders"
        v-model:sort-by="sortBy"
        :loading="loading"
        item-value="orderIncrementId"
        hover
        class="rules-table"
      >
        <template #item.discountAmount="{ item }">
          <span v-if="item.discountAmount">{{ item.discountAmount.toFixed(2) }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #item.rowTotalInclTax="{ item }">
          {{ item.rowTotalInclTax.toFixed(2) }}
        </template>
        <template #item.rowTotalInclTaxAfterDiscount="{ item }">
          {{ item.rowTotalInclTaxAfterDiscount.toFixed(2) }}
        </template>
        <template #item.orderGrandTotal="{ item }">
          {{ item.orderGrandTotal.toFixed(2) }}
        </template>
        <template #item.ruleDiscount="{ item }">
          {{ item.ruleDiscount.toFixed(2) }}
        </template>
        <template #item.ruleBaseDiscount="{ item }">
          {{ item.ruleBaseDiscount.toFixed(2) }}
        </template>
        <template #item.voucherId="{ item }">
          <span v-if="item.voucherId">{{ item.voucherId }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #item.ruleCouponCode="{ item }">
          <span v-if="item.ruleCouponCode">{{ item.ruleCouponCode }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #item.giftPdk="{ item }">
          <span v-if="item.giftPdk">{{ item.giftPdk }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #item.giftName="{ item }">
          <span v-if="item.giftName">{{ item.giftName }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #item.giftPrice="{ item }">
          <span v-if="item.giftPrice !== ''">{{ item.giftPrice }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>
        <template #no-data>
          <div class="text-center pa-8 text-medium-emphasis">No orders match the current filters
            <div v-if="hasActiveFilters" class="mt-2">
              <v-btn variant="text" color="info" @click="resetFilters">Reset filter</v-btn>
            </div></div>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import axios from 'axios'
import { usePromotionsStore } from '../../stores/promotions'
import TextInput from '../_common/TextInput.vue'
import TableExportActions from './TableExportActions.vue'
import TableSavedFilters from './TableSavedFilters.vue'
import TableFilterCard from './TableFilterCard.vue'
import HelpTooltip from '../_common/HelpTooltip.vue'
import { matchesAnyValue } from '../../utils/rowSearch'
import DatePicker from '../_common/DatePicker.vue'
import ContentHeader from '../_common/ContentHeader.vue'
import Breadcrumbs from '../_common/Breadcrumbs.vue'

const route = useRoute()
const serbiaMode = computed(() => route.path.startsWith('/serbia'))
const basePath = computed(() => serbiaMode.value ? '/serbia' : '')
const store = usePromotionsStore()
const { mobile } = useDisplay()

const orders = ref([])
const loading = ref(false)

const promotion = computed(() => store.items.find(p => p.id === route.params.id))

const breadcrumbs = computed(() => [
  { title: promotion.value?.name ?? String(route.params.id), disabled: true },
])

// ── Filter state ──────────────────────────────────────────────────────────────
const search = ref('')
const draft = ref({ createdFrom: null, createdTo: null })
const filters = ref({ createdFrom: null, createdTo: null })

const hasActiveFilters = computed(() => !!(filters.value.createdFrom || filters.value.createdTo))

function applyFilters() {
  filters.value = { ...draft.value }
}

function resetFilters() {
  draft.value = { createdFrom: null, createdTo: null }
  filters.value = { createdFrom: null, createdTo: null }
}

// ── Sorting and saved filters ─────────────────────────────────────────────────
const sortBy = ref([])

const filterOptions = computed(() => ({
  filters: filters.value,
  sortBy: sortBy.value,
}))

const canSaveFilter = computed(() => hasActiveFilters.value || sortBy.value.length > 0)

const seedFilters = [
  {
    id: 'seed-orders-spring',
    name: 'Orders since 1 March, newest first',
    user: { id: 'u-martin', name: 'Martin P.' },
    sharedGroups: ['Marketing', 'Ecommerce'],
    options: { filters: { createdFrom: '2026-03-01', createdTo: null }, sortBy: [{ key: 'orderCreatedDate', order: 'desc' }] },
  },
]

function applySavedFilter(filter) {
  const next = { createdFrom: null, createdTo: null, ...(filter?.options?.filters ?? {}) }
  draft.value = { ...next }
  filters.value = { ...next }
  sortBy.value = (filter?.options?.sortBy ?? []).map(x => ({ ...x }))
}

// ── Filtered orders ───────────────────────────────────────────────────────────
const filteredOrders = computed(() => {
  let result = [...orders.value]
  if (search.value.trim()) {
    const keys = headers.value.map(h => h.key)
    result = result.filter(o => matchesAnyValue(o, keys, search.value))
  }
  const day = o => String(o.orderCreatedDate ?? '').slice(0, 10)
  if (filters.value.createdFrom) result = result.filter(o => day(o) >= filters.value.createdFrom)
  if (filters.value.createdTo) result = result.filter(o => day(o) <= filters.value.createdTo)
  return result
})

const totalDiscount = computed(() =>
  orders.value.reduce((sum, o) => sum + (o.ruleDiscount ?? 0), 0).toFixed(2)
)

const headers = computed(() => serbiaMode.value ? serbiaHeaders : allHeaders)

const serbiaHeaders = [
  { title: 'Order Increment Id', key: 'orderIncrementId', sortable: true },
  { title: 'Customer Name', key: 'customerName', sortable: true },
  { title: 'Order Created Date', key: 'orderCreatedDate', sortable: true },
  { title: 'Order Shipment Date', key: 'orderShipmentDate', sortable: true },
  { title: 'Order Close Date', key: 'orderCloseDate', sortable: true },
  { title: 'Row Total Incl Tax', key: 'rowTotalInclTax', sortable: true },
  { title: 'Quantity', key: 'quantity', sortable: true },
  { title: 'Discount Amount', key: 'discountAmount', sortable: true },
  { title: 'Row Total Incl Tax After Discount', key: 'rowTotalInclTaxAfterDiscount', sortable: true },
  { title: 'Order Grand Total', key: 'orderGrandTotal', sortable: true },
  { title: 'ERP Voucher Id', key: 'voucherId', sortable: true },
  { title: 'Rule Usage', key: 'ruleUsage', sortable: true },
  { title: 'Rule Discount', key: 'ruleDiscount', sortable: true },
  { title: 'Rule Coupon Code', key: 'ruleCouponCode', sortable: true },
]

const allHeaders = [
  { title: 'Order Type', key: 'orderType', sortable: true },
  { title: 'Order Increment Id', key: 'orderIncrementId', sortable: true },
  { title: 'Customer Name', key: 'customerName', sortable: true },
  { title: 'Order Created Date', key: 'orderCreatedDate', sortable: true },
  { title: 'Order Shipment Date', key: 'orderShipmentDate', sortable: true },
  { title: 'Order Close Date', key: 'orderCloseDate', sortable: true },
  { title: 'Row Total Incl Tax', key: 'rowTotalInclTax', sortable: true },
  { title: 'Quantity', key: 'quantity', sortable: true },
  { title: 'Discount Amount', key: 'discountAmount', sortable: true },
  { title: 'Row Total Incl Tax After Discount', key: 'rowTotalInclTaxAfterDiscount', sortable: true },
  { title: 'Order Grand Total', key: 'orderGrandTotal', sortable: true },
  { title: 'Voucher Id', key: 'voucherId', sortable: true },
  { title: 'Rule Usage', key: 'ruleUsage', sortable: true },
  { title: 'Rule Discount', key: 'ruleDiscount', sortable: true },
  { title: 'Rule Base Discount', key: 'ruleBaseDiscount', sortable: true },
  { title: 'Rule Coupon Code', key: 'ruleCouponCode', sortable: true },
  { title: 'Gift PDK', key: 'giftPdk', sortable: true },
  { title: 'Gift Name', key: 'giftName', sortable: true },
  { title: 'Gift Price', key: 'giftPrice', sortable: true },
]

onMounted(async () => {
  loading.value = true
  try {
    if (!store.items.length) await store.fetchAll()
    const { data } = await axios.get(`/api/promotions/${route.params.id}/orders`)
    orders.value = data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.search-input {
  max-width: 480px;
}

</style>
