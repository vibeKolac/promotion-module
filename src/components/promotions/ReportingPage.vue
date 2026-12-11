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
      placeholder="Search by name"
      hide-details
      class="mb-4"
      :class="mobile ? '' : 'input-search'"
    />

    <!-- Filter row -->
    <div class="d-flex align-center flex-wrap filter-row">
      <v-select
        v-if="!serbiaMode"
        v-model="typeFilter"
        :items="typeFilterItems"
        item-title="label"
        item-value="value"
        label="Type"
        variant="outlined"
        density="compact"
        hide-details
        multiple
        style="max-width: 200px"
      />
      <v-select
        v-model="statusFilter"
        :items="statusFilterItems"
        item-title="label"
        item-value="value"
        label="Status"
        variant="outlined"
        density="compact"
        hide-details
        multiple
        style="max-width: 200px"
      />
      <v-select
        v-model="createdByFilter"
        :items="createdByFilterItems"
        item-title="title"
        item-value="value"
        label="Created by"
        variant="outlined"
        density="compact"
        hide-details
        style="max-width: 180px"
      />
      <v-select
        v-model="dateFilter"
        :items="dateFilterItems"
        item-title="title"
        item-value="value"
        label="Date"
        variant="outlined"
        density="compact"
        hide-details
        style="max-width: 175px"
      />
      <template v-if="dateFilter === 'custom'">
        <v-text-field v-model="customDateFrom" type="date" label="From" variant="outlined" density="compact" hide-details style="max-width: 175px" />
        <v-text-field v-model="customDateTo" type="date" label="To" variant="outlined" density="compact" hide-details style="max-width: 175px" />
      </template>
      <v-btn
        v-if="hasActiveFilters"
        variant="text"
        size="small"
        color="primary"
        @click="clearFilters"
      >
        <v-icon size="16" class="mr-1">mdi-close-circle</v-icon>
        Clear filters
      </v-btn>
    </div>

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
                <v-btn
                  v-bind="tipProps"
                  icon="mdi-view-column-outline"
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
            <TableExportActions filename="promotion-reporting.csv" :columns="allHeaders" :all-rows="reportItems" :rows="filteredItems" />
          </div>
        </template>

        <template #item.name="{ item }">
          <RouterLink :to="`${basePath}/promotions/reporting/${item.id}`" class="rule-name-link font-weight-medium" @click.stop>{{ item.name }}</RouterLink>
        </template>

        <template #item.status="{ item }">
          <StatusBadge :status="item.status" class="status-pill" />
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
          <div class="text-center pa-8 text-medium-emphasis">No promotion rules match the current filters</div>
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
import { usePromotionsStore } from '../../stores/promotions'
import TextInput from '../_common/TextInput.vue'
import StatusBadge from '../shared/StatusBadge.vue'
import ColumnSelectDialog from '../_common/ColumnSelectDialog.vue'
import { useColumnSelect } from '../../composables/useColumnSelect'

const store = usePromotionsStore()
const { mobile } = useDisplay()
const router = useRouter()
const route = useRoute()
const serbiaMode = computed(() => route.path.startsWith('/serbia'))
const basePath = computed(() => serbiaMode.value ? '/serbia' : '')

const REPORTED_STATUSES = ['active', 'scheduled', 'ended']
const reportItems = computed(() =>
  store.items.filter(r => REPORTED_STATUSES.includes(r.status) && (!serbiaMode.value || r.type === 'discount'))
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
const typeFilter = ref([])
const statusFilter = ref([])
const createdByFilter = ref('')
const dateFilter = ref('any')
const customDateFrom = ref(null)
const customDateTo = ref(null)

const TYPE_LABELS = { discount: 'Discount', gift: 'Gift', multi_buy: 'Multi-buy', step_discount: 'Step discount' }
const STATUS_LABELS = { active: 'Active', scheduled: 'Scheduled', ended: 'Ended' }

const typeFilterItems = computed(() =>
  [...new Set(reportItems.value.map(r => r.type))].sort().map(t => ({ label: TYPE_LABELS[t] ?? t, value: t }))
)
const statusFilterItems = computed(() =>
  [...new Set(reportItems.value.map(r => r.status))].sort().map(s => ({ label: STATUS_LABELS[s] ?? s, value: s }))
)
const dateFilterItems = [
  { value: 'any',     title: 'Any date' },
  { value: 'last_7',  title: 'Last 7 days' },
  { value: 'last_14', title: 'Last 14 days' },
  { value: 'last_30', title: 'Last 30 days' },
  { value: 'custom',  title: 'Custom period' },
]

const createdByFilterItems = computed(() => [
  { value: '', title: 'All creators' },
  ...[...new Set(reportItems.value.map(r => r.createdBy).filter(Boolean))].sort()
    .map(c => ({ value: c, title: c })),
])

const hasActiveFilters = computed(() =>
  search.value.trim() !== '' ||
  typeFilter.value.length > 0 ||
  statusFilter.value.length > 0 ||
  createdByFilter.value !== '' ||
  dateFilter.value !== 'any' ||
  !!customDateFrom.value || !!customDateTo.value
)

function clearFilters() {
  search.value = ''
  typeFilter.value = []
  statusFilter.value = []
  createdByFilter.value = ''
  dateFilter.value = 'any'
  customDateFrom.value = null
  customDateTo.value = null
}

// ── Sorting and saved filters ─────────────────────────────────────────────────
const sortBy = ref([])

const filterOptions = computed(() => ({
  search: search.value.trim(),
  type: typeFilter.value,
  status: statusFilter.value,
  createdBy: createdByFilter.value,
  dateFilter: dateFilter.value,
  customDateFrom: customDateFrom.value,
  customDateTo: customDateTo.value,
  sortBy: sortBy.value,
}))

const canSaveFilter = computed(() => hasActiveFilters.value || sortBy.value.length > 0)

const seedFilters = [
  {
    id: 'seed-report-ended',
    name: 'Ended rules',
    user: { id: 'u-anna', name: 'Anna K.' },
    sharedGroups: ['Marketing'],
    options: { search: '', type: [], status: ['ended'], createdBy: '', dateFilter: 'any', customDateFrom: null, customDateTo: null, sortBy: [{ key: 'usageCount', order: 'desc' }] },
  },
  {
    id: 'seed-report-running',
    name: 'Running in the last 30 days',
    user: { id: 'u-martin', name: 'Martin P.' },
    sharedGroups: ['Marketing', 'Ecommerce'],
    options: { search: '', type: [], status: [], createdBy: '', dateFilter: 'last_30', customDateFrom: null, customDateTo: null, sortBy: [] },
  },
]

function applySavedFilter(filter) {
  const o = filter?.options
  search.value = o?.search ?? ''
  typeFilter.value = [...(o?.type ?? [])]
  statusFilter.value = [...(o?.status ?? [])]
  createdByFilter.value = o?.createdBy ?? ''
  dateFilter.value = o?.dateFilter ?? 'any'
  customDateFrom.value = o?.customDateFrom ?? null
  customDateTo.value = o?.customDateTo ?? null
  sortBy.value = (o?.sortBy ?? []).map(s => ({ ...s }))
}

// ── Filtered items ────────────────────────────────────────────────────────────
const filteredItems = computed(() => {
  let result = [...reportItems.value]
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    result = result.filter(r => r.name.toLowerCase().includes(q))
  }
  if (typeFilter.value.length) result = result.filter(r => typeFilter.value.includes(r.type))
  if (statusFilter.value.length) result = result.filter(r => statusFilter.value.includes(r.status))
  if (createdByFilter.value) result = result.filter(r => r.createdBy === createdByFilter.value)
  if (dateFilter.value !== 'any') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (dateFilter.value === 'last_7' || dateFilter.value === 'last_14' || dateFilter.value === 'last_30') {
      const days = dateFilter.value === 'last_7' ? 7 : dateFilter.value === 'last_14' ? 14 : 30
      const from = new Date(today)
      from.setDate(from.getDate() - days)
      const fromIso = from.toISOString().split('T')[0]
      const todayIso = today.toISOString().split('T')[0]
      result = result.filter(r =>
        (!r.startDate || r.startDate <= todayIso) && (!r.endDate || r.endDate >= fromIso)
      )
    } else if (dateFilter.value === 'custom') {
      if (customDateFrom.value) result = result.filter(r => !r.endDate || r.endDate >= customDateFrom.value)
      if (customDateTo.value) result = result.filter(r => !r.startDate || r.startDate <= customDateTo.value)
    }
  }
  return result
})

const allHeaders = computed(() => serbiaMode.value ? [
  { title: 'Name', key: 'name', sortable: true, hiddenForColumnSelect: true },
  ...(mobile.value ? [] : [
    { title: 'Status', key: 'status', sortable: true },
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

.filter-row {
  gap: 16px;
  padding: 20px 0;
}
</style>
