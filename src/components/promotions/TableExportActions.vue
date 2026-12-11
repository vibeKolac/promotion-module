<template>
  <div class="d-flex align-center">
    <v-tooltip location="bottom" text="Export all records">
      <template #activator="{ props: tipProps }">
        <EsaBtn
          v-bind="tipProps"
          icon-left="database-export-outline"
          variant="plain"
          :loading="exportingAll"
          :disabled="!rows.length"
          aria-label="Export all records"
          data-testid="export-all-btn"
          @click="exportAll"
        />
      </template>
    </v-tooltip>
    <v-tooltip location="bottom" text="Export records with selected filter">
      <template #activator="{ props: tipProps }">
        <EsaBtn
          v-bind="tipProps"
          icon-left="microsoft-excel"
          variant="plain"
          :loading="exportingFiltered"
          :disabled="!rows.length"
          aria-label="Export records with selected filter"
          data-testid="export-by-filter-btn"
          @click="dialogOpen = true"
        />
      </template>
    </v-tooltip>
    <ColumnSelectDialog
      v-model="dialogOpen"
      :columns="exportColumns"
      :selected="preselected"
      @submit="exportByFilter"
    />
    <v-snackbar v-model="done" color="success" timeout="4000">CSV file is ready for download.</v-snackbar>
    <v-snackbar v-model="failed" color="error" timeout="4000">Failed to download the export file.</v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import EsaBtn from '../_common/EsaBtn.vue'
import ColumnSelectDialog from '../_common/ColumnSelectDialog.vue'
import { downloadCsv } from '../../utils/csvExport'

const props = defineProps({
  filename: { type: String, required: true },
  columns: { type: Array, required: true },
  allRows: { type: Array, required: true },
  rows: { type: Array, required: true },
  visibleKeys: { type: Array, default: null },
})

const exportColumns = computed(() => props.columns.filter(c => c.key !== 'actions' && c.title))
const preselected = computed(() =>
  exportColumns.value.map(c => c.key).filter(key => !props.visibleKeys || props.visibleKeys.includes(key))
)
const dialogOpen = ref(false)
const exportingAll = ref(false)
const exportingFiltered = ref(false)
const done = ref(false)
const failed = ref(false)

async function run(flag, columns, rows) {
  if (flag.value) return
  flag.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 400))
    downloadCsv(props.filename, columns, rows)
    done.value = true
  } catch {
    failed.value = true
  } finally {
    flag.value = false
  }
}

function exportAll() {
  return run(exportingAll, exportColumns.value, props.allRows)
}

function exportByFilter(keys) {
  const cols = exportColumns.value.filter(c => keys.includes(c.key))
  return run(exportingFiltered, cols, props.rows)
}
</script>
