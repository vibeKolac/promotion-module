<template>
  <v-btn
    variant="plain"
    prepend-icon="mdi-microsoft-excel"
    :loading="exporting"
    :disabled="!rows.length"
    data-testid="csv-export-btn"
    @click="download"
  >
    Download all filtered records (CSV)
  </v-btn>
  <v-snackbar v-model="done" color="success" timeout="4000">CSV file is ready for download.</v-snackbar>
</template>

<script setup>
import { ref } from 'vue'
import { downloadCsv } from '../../utils/csvExport'

const props = defineProps({
  filename: { type: String, required: true },
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
})

const exporting = ref(false)
const done = ref(false)

async function download() {
  if (exporting.value) return
  exporting.value = true
  await new Promise(resolve => setTimeout(resolve, 400))
  downloadCsv(props.filename, props.columns, props.rows)
  exporting.value = false
  done.value = true
}
</script>
