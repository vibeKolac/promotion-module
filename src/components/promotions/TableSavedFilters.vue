<template>
  <span class="d-inline-flex align-center">
    <a
      class="mr-2 save-filter-link"
      :class="canSave ? 'text-primary' : 'text-disabled'"
      data-testid="save-filter"
      @click="openSave"
    >Save filter</a>
    <v-chip
      v-if="applied"
      class="mr-1"
      color="primary"
      closable
      size="small"
      data-testid="applied-saved-filter"
      @click:close="apply(null)"
    >{{ applied.name }}</v-chip>
    <v-tooltip location="bottom" text="Apply filter">
      <template #activator="{ props: tipProps }">
        <EsaBtn
          v-bind="tipProps"
          icon-left="tag-multiple-outline"
          variant="plain"
          aria-label="Apply filter"
          data-testid="apply-filter"
          @click="selectOpen = true"
        />
      </template>
    </v-tooltip>

    <SavedFilterSelectDialog
      v-model="selectOpen"
      :mine="saved.mine.value"
      :shared="saved.shared.value"
      :selected-id="applied?.id ?? null"
      @submit="apply"
      @edit="openEdit"
      @remove="remove"
    />
    <SavedFilterFormDialog
      v-model="formOpen"
      :filter="editing"
      :groups="SHAREABLE_GROUPS"
      @submit="submit"
    />
    <v-snackbar v-model="snack" color="success" timeout="3000">{{ snackText }}</v-snackbar>
  </span>
</template>

<script setup>
import { ref, watch } from 'vue'
import EsaBtn from '../_common/EsaBtn.vue'
import SavedFilterFormDialog from './SavedFilterFormDialog.vue'
import SavedFilterSelectDialog from './SavedFilterSelectDialog.vue'
import { useSavedFilters, SHAREABLE_GROUPS } from '../../composables/useSavedFilters'

const props = defineProps({
  storageKey: { type: String, required: true },
  seed: { type: Array, required: true },
  options: { type: Object, required: true },
  canSave: { type: Boolean, default: false },
})
const emit = defineEmits(['apply'])

const saved = useSavedFilters({ storageKey: props.storageKey, seed: props.seed })
const applied = ref(null)
const selectOpen = ref(false)
const formOpen = ref(false)
const editing = ref(null)
const snack = ref(false)
const snackText = ref('')

watch(() => props.canSave, can => { if (!can) applied.value = null })

function notify(text) {
  snackText.value = text
  snack.value = true
}

function apply(filter) {
  applied.value = filter ?? null
  emit('apply', filter ?? null)
}

function openSave() {
  if (!props.canSave) return
  editing.value = null
  formOpen.value = true
}

function openEdit(filter) {
  editing.value = filter
  formOpen.value = true
}

function submit({ name, sharedGroups }) {
  const payload = { name, sharedGroups, options: JSON.parse(JSON.stringify(props.options)) }
  const result = editing.value ? saved.update(editing.value.id, payload) : saved.save(payload)
  if (result) applied.value = result
  editing.value = null
  notify('Filter saved')
}

function remove(filter) {
  saved.remove(filter.id)
  if (applied.value?.id === filter.id) applied.value = null
  notify('Filter removed')
}
</script>

<style scoped>
.save-filter-link {
  cursor: pointer;
}
</style>
