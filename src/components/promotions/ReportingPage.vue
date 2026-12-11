<!-- src/components/promotions/ReportingPage.vue -->
<template>
  <v-container fluid class="pa-3 pa-sm-6">
    <Breadcrumbs />

    <ContentHeader>
      <h1 class="text-h5 font-weight-bold">Reporting</h1>
    </ContentHeader>

    <v-alert v-if="!serbiaMode" color="grey" variant="tonal" density="compact" class="mb-4" icon="mdi-chart-bar">
      Basic reporting is available here. For more detail, check the
      <a href="#" class="text-decoration-underline">Power BI report</a>.
    </v-alert>

    <!-- Search -->
    <TextInput
      v-model="search"
      prepend-inner-icon="mdi-magnify"
      placeholder="Search in all columns"
      hide-details
      class="mb-4"
      :class="mobile ? '' : 'input-search'"
    />

    <!-- Filters (ESA filter card) -->
    <TableFilterCard @submit="applyFilters" @reset="resetFilters">
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.createdFrom" label="Created at: From" hide-details="auto" />
      </v-col>
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.createdTo" label="Created at: To" hide-details="auto" :min="draft.createdFrom" />
      </v-col>
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.activeFrom" label="Date valid: From" hide-details="auto" />
      </v-col>
      <v-col cols="12" sm="6" md="3" lg="2">
        <DatePicker v-model="draft.activeTo" label="Date valid: To" hide-details="auto" :min="draft.activeFrom" />
      </v-col>
      <v-col cols="12" sm="6" md="4" lg="4">
        <v-combobox
          v-model="draft.createdBy"
          :items="createdByItems"
          label="Created by"
          variant="outlined"
          density="compact"
          chips
          closable-chips
          clearable
          multiple
          hide-details
        />
      </v-col>
      <v-col cols="12" sm="6" md="4" lg="3">
        <v-select
          v-model="draft.statuses"
          :items="statusFilterItems"
          item-title="label"
          item-value="value"
          label="Status"
          variant="outlined"
          density="compact"
          clearable
          multiple
          hide-details
        />
      </v-col>
      <v-col v-if="!serbiaMode" cols="12" sm="6" md="4" lg="3">
        <v-select
          v-model="draft.type"
          :items="typeFilterItems"
          item-title="label"
          item-value="value"
          label="Type"
          variant="outlined"
          density="compact"
          clearable
          multiple
          hide-details
        />
      </v-col>
    </TableFilterCard>

    <v-card border elevation="0">
      <v-data-table
        :headers="headers"
        :items="filteredItems"
        :loading="store.loading"
        v-model:sort-by="sortBy"
        :row-props="() => ({ style: 'cursor: pointer' })"
        item-value="id"
        hover
        class="rules-table"
        @click:row="openDetail"
      >
        <template #top>
          <div class="d-flex align-center flex-wrap">
            <v-tooltip v-if="serbiaMode && !mobile" location="bottom" text="Choose columns">
              <template #activator="{ props: tipProps }">
                <EsaBtn
                  v-bind="tipProps"
                  icon-left="view-column-outline"
                  variant="plain"
                  aria-label="Choose columns"
                  data-testid="choose-columns"
                  @click="columnDialogOpen = true"
                />
              </template>
            </v-tooltip>
            <v-spacer />
            <TableSavedFilters
              :storage-key="`promotion-reporting${basePath}_filters`"
              :seed="seedFilters"
              :options="filterOptions"
              :can-save="canSaveFilter"
              @apply="applySavedFilter"
            />
            <TableExportActions filename="promotion-reporting.csv" :columns="allHeaders" :all-rows="reportItems" :rows="filteredItems" :visible-keys="headers.map(h => h.key)" />
          </div>
        </template>

        <template #item.name="{ item }">
          <RouterLink :to="`${basePath}/promotions/reporting/${item.id}`" class="rule-name-link font-weight-medium" @click.stop>{{ item.name }}</RouterLink>
        </template>

        <template #item.discountType="{ item }">
          <span v-if="item.discountType">{{ item.discountType }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.status="{ item }">
          {{ STATUS_LABELS[item.status] ?? item.status }}
        </template>

        <template #item.startDate="{ item }">
          <span>{{ formatDate(item.startDate) }}</span>
        </template>

        <template #item.endDate="{ item }">
          <span>{{ formatDate(item.endDate) }}</span>
        </template>

        <template #item.couponId="{ item }">
          <span v-if="item.couponId">{{ item.couponId }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.erpId="{ item }">
          <span v-if="item.erpId">{{ item.erpId }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.type="{ item }">
          <span class="text-medium-emphasis text-capitalize">{{ item.type.replace('_', ' ') }}</span>
        </template>

        <template #item.usageCount="{ item }">
          <span v-if="item.usageCount !== undefined">{{ item.usageCount.toLocaleString() }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.completedOrders="{ item }">
          <span v-if="item.completedOrders !== undefined">{{ item.completedOrders.toLocaleString() }}</span>
          <span v-else class="text-medium-emphasis">—</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex align-center justify-end">
            <v-btn
              icon="mdi-eye-outline"
              variant="text"
              size="small"
              color="medium-emphasis"
              aria-label="View report"
              data-testid="view-report-btn"
              :to="`${basePath}/promotions/reporting/${item.id}`"
              @click.stop
            />
          </div>
        </template>

        <template #item.createdBy="{ item }">
          <span class="text-caption text-medium-emphasis">{{ item.createdBy ?? '—' }}</span>
        </template>

        <template #header.usageCount="{ column }">
          <span>{{ column.title }}</span>
          <HelpTooltip text="How many times the rule was applied in created orders. Cancelled orders are included, so this can be higher than Completed orders." class="ml-1" />
        </template>

        <template #header.completedOrders="{ column }">
          <span>{{ column.title }}</span>
          <HelpTooltip text="Orders that used the rule and were completed. Cancelled orders are not included." class="ml-1" />
        </template>

        <template #no-data>
          <div class="text-center pa-8 text-medium-emphasis">
            No promotion rules match the current filters
            <div v-if="hasActiveFilters" class="mt-2">
              <v-btn variant="text" color="info" @click="resetFilters">Reset filter</v-btn>
            </div>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <ColumnSelectDialog
      v-model="columnDialogOpen"
      :columns="selectableHeaders"
      :selected="selectedSelectableKeys"
      @submit="applyColumns"
    />
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useDisplay } from 'vuetify'
import { useRouter, useRoute } from 'vue-router'
import ContentHeader from '../_common/ContentHeader.vue'
import Breadcrumbs from '../_common/Breadcrumbs.vue'
import HelpTooltip from '../_common/HelpTooltip.vue'
import TableExportActions from './TableExportActions.vue'
import TableSavedFilters from './TableSavedFilters.vue'
import TableFilterCard from './TableFilterCard.vue'
import EsaBtn from '../_common/EsaBtn.vue'
import { matchesAnyValue } from '../../utils/rowSearch'
import DatePicker from '../_common/DatePicker.vue'
import { usePromotionsStore } from '../../stores/promotions'
import TextInput from '../_common/TextInput.vue'
import ColumnSelectDialog from '../_common/ColumnSelectDialog.vue'
import { useColumnSelect } from '../../composables/useColumnSelect'

const store = usePromotionsStore()
const { mobile } = useDisplay()
const router = useRouter()
const route = useRoute()
const serbiaMode = computed(() => route.path.startsWith('/serbia'))
const basePath = computed(() => serbiaMode.value ? '/serbia' : '')

const REPORTED_STATUSES = ['active', 'scheduled', 'ended']
const DISCOUNT_TYPE_LABELS = { PERCENT: 'Percentage', FIXED: 'Fixed amount' }
const reportItems = computed(() =>
  store.items
    .filter(r => REPORTED_STATUSES.includes(r.status) && (!serbiaMode.value || r.type === 'discount'))
    .map(r => ({ ...r, discountType: r.type === 'discount' ? DISCOUNT_TYPE_LABELS[r.amountType] ?? '' : '' }))
)

function openDetail(_, { item }) {
  router.push(`${basePath.value}/promotions/reporting/${item.id}`)
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB')
}

// ── Filter state ──────────────────────────────────────────────────────────────
const search = ref('')
const emptyFilters = () => ({
  createdFrom: null, createdTo: null, activeFrom: null, activeTo: null,
  createdBy: [], statuses: [], type: [],
})
const draft = ref(emptyFilters())
const filters = ref(emptyFilters())

const TYPE_LABELS = { discount: 'Discount', gift: 'Gift', multi_buy: 'Multi-buy', step_discount: 'Step discount' }
const STATUS_LABELS = { active: 'Active', scheduled: 'Scheduled', ended: 'Ended' }

const typeFilterItems = computed(() =>
  [...new Set(reportItems.value.map(r => r.type))].sort().map(t => ({ label: TYPE_LABELS[t] ?? t, value: t }))
)
const statusFilterItems = REPORTED_STATUSES.map(s => ({ label: STATUS_LABELS[s], value: s }))
const createdByItems = computed(() =>
  [...new Set(reportItems.value.map(r => r.createdBy).filter(Boolean))].sort()
)

const hasActiveFilters = computed(() => {
  const f = filters.value
  return !!(f.createdFrom || f.createdTo || f.activeFrom || f.activeTo || f.createdBy.length || f.statuses.length || f.type.length)
})

function applyFilters() {
  filters.value = JSON.parse(JSON.stringify(draft.value))
}

function resetFilters() {
  draft.value = emptyFilters()
  filters.value = emptyFilters()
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
    id: 'seed-report-ended',
    name: 'Ended rules',
    user: { id: 'u-anna', name: 'Anna K.' },
    sharedGroups: ['Marketing'],
    options: { filters: { ...emptyFilters(), statuses: ['ended'] }, sortBy: [{ key: 'usageCount', order: 'desc' }] },
  },
  {
    id: 'seed-report-created-by',
    name: 'Created by Martin P.',
    user: { id: 'u-martin', name: 'Martin P.' },
    sharedGroups: ['Marketing', 'Ecommerce'],
    options: { filters: { ...emptyFilters(), createdBy: ['Martin P.'] }, sortBy: [] },
  },
]

function applySavedFilter(filter) {
  const o = filter?.options
  const next = { ...emptyFilters(), ...(o?.filters ?? {}) }
  draft.value = JSON.parse(JSON.stringify(next))
  filters.value = JSON.parse(JSON.stringify(next))
  sortBy.value = (o?.sortBy ?? []).map(x => ({ ...x }))
}

// ── Filtered items ────────────────────────────────────────────────────────────
const filteredItems = computed(() => {
  const f = filters.value
  let result = [...reportItems.value]
  if (search.value.trim()) {
    const keys = allHeaders.value.filter(h => h.key !== 'actions').map(h => h.key)
    const labels = { type: t => TYPE_LABELS[t] ?? t, status: st => STATUS_LABELS[st] ?? st }
    result = result.filter(r => matchesAnyValue(r, keys, search.value, labels))
  }
  if (f.type.length) result = result.filter(r => f.type.includes(r.type))
  if (f.statuses.length) result = result.filter(r => f.statuses.includes(r.status))
  if (f.createdBy.length) result = result.filter(r => f.createdBy.includes(r.createdBy))
  const created = r => (r.createdAt ?? '').slice(0, 10)
  if (f.createdFrom) result = result.filter(r => created(r) >= f.createdFrom)
  if (f.createdTo) result = result.filter(r => created(r) <= f.createdTo)
  if (f.activeFrom) result = result.filter(r => !r.endDate || r.endDate >= f.activeFrom)
  if (f.activeTo) result = result.filter(r => !r.startDate || r.startDate <= f.activeTo)
  return result
})

const allHeaders = computed(() => serbiaMode.value ? [
  { title: 'Name', key: 'name', sortable: true, hiddenForColumnSelect: true },
  ...(mobile.value ? [] : [
    { title: 'Status', key: 'status', sortable: true },
    { title: 'Discount type', key: 'discountType', sortable: true },
    { title: 'Created by', key: 'createdBy', sortable: true },
    { title: 'Coupon code', key: 'couponId', sortable: true },
    { title: 'ERP promotion ID', key: 'erpId', sortable: true },
    { title: 'Starts', key: 'startDate', sortable: true },
    { title: 'Ends', key: 'endDate', sortable: true },
  ]),
  { title: 'Usages', key: 'usageCount', sortable: true },
  { title: 'Completed orders', key: 'completedOrders', sortable: true },
  { title: '', key: 'actions', sortable: false, width: 60, hiddenForColumnSelect: true },
] : [
  { title: 'Name', key: 'name', sortable: true },
  { title: 'Type', key: 'type', sortable: true },
  { title: 'Discount type', key: 'discountType', sortable: true },
  { title: 'Usages', key: 'usageCount', sortable: true },
  { title: 'Completed Orders', key: 'completedOrders', sortable: true },
  ...(mobile.value ? [] : [
    { title: 'Created by', key: 'createdBy', sortable: true },
  ]),
  { title: '', key: 'actions', sortable: false, width: 60 },
])

const columnDialogOpen = ref(false)
const { selectableHeaders, visibleHeaders: headers, selectedSelectableKeys, applyColumns } = useColumnSelect({
  storageKey: computed(() => `promotion-reporting${basePath.value}_columns`),
  headers: allHeaders,
})

onMounted(async () => {
  await store.fetchAll()
})
</script>

<style scoped>
.rule-name-link {
  color: inherit;
  text-decoration: none;
}
.rule-name-link:hover {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}

</style>
