<template>
  <div class="bulk-actions">
    <div v-if="items.length && hasActions" class="d-flex align-center justify-end flex-wrap ga-4 mb-3" data-testid="bulk-actions-row">
      <span v-if="deniedNotice" class="text-body-2 text-medium-emphasis" data-testid="bulk-denied-notice">{{ deniedNotice }}</span>
      <v-btn variant="text" size="small" color="info" @click="emit('clear')">Clear selection</v-btn>
      <v-menu location="bottom end">
        <template #activator="{ props: menuProps }">
          <v-btn
            v-bind="menuProps"
            color="primary"
            append-icon="mdi-chevron-down"
            :loading="running"
            data-testid="bulk-actions-btn"
          >
            Bulk actions ({{ items.length }})
          </v-btn>
        </template>
        <v-list min-width="260">
          <v-list-item
            v-for="action in actions"
            :key="action.key"
            :disabled="!!action.denied || !action.eligible.length"
            :data-testid="`bulk-${action.key}`"
            @click="run(action)"
          >
            <template #prepend><v-icon :icon="action.icon" size="20" /></template>
            <v-list-item-title>{{ action.label }}</v-list-item-title>
            <v-list-item-subtitle>{{ action.denied || `${action.eligible.length} of ${items.length} eligible` }}</v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <v-alert
      v-if="result"
      type="success"
      variant="tonal"
      closable
      class="mb-3"
      data-testid="bulk-result"
      @click:close="dismissResult"
    >
      <div class="font-weight-bold">{{ result.summary }}</div>
      <div v-if="result.skipped" class="text-body-2">{{ result.skipped }}</div>
      <template #append>
        <v-btn variant="text" color="success" data-testid="bulk-undo" @click="undo">Undo</v-btn>
      </template>
    </v-alert>

    <ConfirmModal ref="confirmModal" :confirm-text="pending?.confirmText ?? 'Confirm'" :confirm-color="pending?.confirmColor ?? 'primary'" :loading="running">
      <template #header="{ item }">{{ item?.header }}</template>
      <template #body="{ item }">
        <p class="mb-2">{{ item?.body }}</p>
        <p v-if="item" class="text-body-2 mb-2">{{ namesOf(item.eligible) }}</p>
        <template v-if="item?.ineligible.length">
          <p class="mb-1">{{ item.ineligibleText }}</p>
          <p class="text-body-2 mb-2">{{ namesOf(item.ineligible) }}</p>
        </template>
        <p class="text-body-2 text-medium-emphasis mb-0">You can undo it for 1 minute.</p>
      </template>
    </ConfirmModal>
  </div>
</template>

<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import { usePromotionsStore } from '../../stores/promotions.js'
import { CURRENT_USER } from '../../composables/useSavedFilters'
import { nowParts } from '../../utils/ruleDateTime.js'
import ConfirmModal from '../_common/ConfirmModal.vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  tab: { type: String, required: true },
  allowDuplicate: { type: Boolean, default: false },
})

const emit = defineEmits(['completed', 'clear'])

const store = usePromotionsStore()
const confirmModal = ref(null)
const pending = ref(null)
const running = ref(false)
const result = ref(null)
let undoSnapshot = null
let dismissTimer = null
let createdIds = []

const STATE_FIELDS = ['status', 'endDate', 'pauseScheduled', 'pauseStart', 'pauseStartTime', 'pauseEnd', 'pauseEndTime', 'archivedAt', 'archivedBy']
const plural = (n, word = 'rule') => `${n} ${word}${n === 1 ? '' : 's'}`

const scheduledCount = computed(() => props.items.filter(r => r.status === 'scheduled').length)

const actions = computed(() => {
  const list = props.items
  const all = list
  if (props.tab === 'active') {
    const runningRules = list.filter(r => r.status === 'active')
    return [
      {
        key: 'pause', label: 'Pause', icon: 'mdi-pause-circle-outline', eligible: runningRules, ineligible: [],
        denied: scheduledCount.value ? `Not available: ${plural(scheduledCount.value)} scheduled` : null,
        header: `Pause ${plural(runningRules.length)}?`, confirmText: 'Pause', confirmColor: 'primary',
        body: `${plural(runningRules.length)} will stop applying now and stay paused until their end date. You can resume them from the Paused tab.`,
        summary: n => `${plural(n)} paused.`,
        apply: async (eligible) => {
          const { date, time } = nowParts()
          await store.updateMany(eligible.map(r => ({
            id: r.id, status: 'paused', pauseScheduled: true,
            pauseStart: date, pauseStartTime: time, pauseEnd: r.endDate, pauseEndTime: r.endTime || '23:59',
          })))
        },
      },
      {
        key: 'end', label: 'End', icon: 'mdi-stop-circle-outline', eligible: all, ineligible: [],
        header: `End ${plural(all.length)}?`, confirmText: 'End', confirmColor: 'error',
        body: `The end date of ${plural(all.length)} will be changed to today and they move to the Ended tab.`,
        summary: n => `${plural(n)} ended.`,
        apply: async (eligible) => {
          const today = nowParts().date
          await store.updateMany(eligible.map(r => ({ id: r.id, status: 'ended', endDate: today })))
        },
      },
    ]
  }
  if (props.tab === 'paused') {
    return [{
      key: 'resume', label: 'Resume', icon: 'mdi-play-circle-outline', eligible: all, ineligible: [],
      header: `Resume ${plural(all.length)}?`, confirmText: 'Resume', confirmColor: 'primary',
      body: `The pause of ${plural(all.length)} will end now and the rules will apply again.`,
      summary: n => `${plural(n)} resumed. The pause ended now.`,
      apply: async (eligible) => {
        const { date, time } = nowParts()
        await store.updateMany(eligible.map(r => ({ id: r.id, status: 'active', pauseEnd: date, pauseEndTime: time })))
      },
    }]
  }
  if (props.tab === 'draft') {
    const ready = list.filter(r => r.startDate && r.endDate)
    const list2 = [
      {
        key: 'activate', label: 'Activate', icon: 'mdi-lightning-bolt-outline', eligible: ready, ineligible: list.filter(r => !(r.startDate && r.endDate)),
        ineligibleText: 'These rules have no start or end date and are skipped:',
        header: `Activate ${plural(ready.length)}?`, confirmText: 'Activate', confirmColor: 'primary',
        body: `${plural(ready.length)} will be activated, or scheduled when the start date is in the future.`,
        summary: n => `${plural(n)} activated.`,
        apply: async (eligible) => {
          const today = nowParts().date
          await store.updateMany(eligible.map(r => ({ id: r.id, status: r.startDate > today ? 'scheduled' : 'active' })))
        },
      },
    ]
    if (props.allowDuplicate) {
      list2.push({
        key: 'duplicate', label: 'Duplicate', icon: 'mdi-content-copy', eligible: all, ineligible: [],
        header: `Duplicate ${plural(all.length)}?`, confirmText: 'Duplicate', confirmColor: 'primary',
        body: `${plural(all.length)} will be copied as new drafts.`,
        summary: n => `${plural(n)} duplicated as drafts.`,
        apply: async (eligible) => { createdIds = (await store.bulkDuplicate(eligible.map(r => r.id))).map(r => r.id) },
      })
    }
    list2.push({
      key: 'delete', label: 'Delete', icon: 'mdi-delete-outline', eligible: all, ineligible: [],
      header: `Delete ${plural(all.length)}?`, confirmText: 'Delete', confirmColor: 'error',
      body: `${plural(all.length)} will be deleted.`,
      summary: n => `${plural(n)} deleted.`,
      apply: async (eligible) => { await store.bulkRemove(eligible.map(r => r.id)) },
    })
    return list2
  }
  if (props.tab === 'ended') {
    return [{
      key: 'archive', label: 'Archive', icon: 'mdi-archive-outline', eligible: all, ineligible: [],
      header: `Archive ${plural(all.length)}?`, confirmText: 'Archive', confirmColor: 'primary',
      body: `${plural(all.length)} will move to the Archived tab and be hidden from all other views.`,
      summary: n => `${plural(n)} archived.`,
      apply: async (eligible) => {
        const at = new Date().toISOString()
        await store.updateMany(eligible.map(r => ({ id: r.id, status: 'archived', archivedAt: at, archivedBy: CURRENT_USER.name })))
      },
    }]
  }
  return []
})

const hasActions = computed(() => actions.value.length > 0)
const deniedNotice = computed(() => {
  const denied = actions.value.find(a => a.denied)
  return denied ? `${denied.label} is not available while scheduled rules are selected. Deselect them to ${denied.label.toLowerCase()} the rest.` : ''
})

function namesOf(rules) {
  const names = rules.slice(0, 8).map(r => r.name)
  const rest = rules.length - names.length
  return names.join(', ') + (rest > 0 ? ` and ${rest} more` : '')
}

async function run(action) {
  pending.value = action
  const confirmed = await confirmModal.value.open({
    header: action.header, body: action.body, eligible: action.eligible,
    ineligible: action.ineligible, ineligibleText: action.ineligibleText,
  })
  if (!confirmed) { pending.value = null; return }
  running.value = true
  const eligible = [...action.eligible]
  const snapshot = action.key === 'delete'
    ? { kind: 'restore', rules: eligible.map(r => JSON.parse(JSON.stringify(r))) }
    : { kind: 'state', states: eligible.map(r => ({ id: r.id, ...Object.fromEntries(STATE_FIELDS.map(f => [f, r[f] ?? null])) })) }
  createdIds = []
  await action.apply(eligible)
  if (action.key === 'duplicate') { snapshot.kind = 'remove'; snapshot.ids = createdIds }
  running.value = false
  pending.value = null
  clearTimeout(dismissTimer)
  undoSnapshot = snapshot
  result.value = {
    summary: action.summary(eligible.length),
    skipped: action.ineligible.length ? `${plural(action.ineligible.length)} skipped: no start or end date.` : '',
  }
  dismissTimer = setTimeout(dismissResult, 60000)
  emit('completed')
}

async function undo() {
  const snap = undoSnapshot
  dismissResult()
  if (!snap) return
  if (snap.kind === 'state') await store.updateMany(snap.states)
  else if (snap.kind === 'restore') await store.restoreMany(snap.rules)
  else if (snap.kind === 'remove') await store.bulkRemove(snap.ids)
  emit('completed')
}

function dismissResult() {
  clearTimeout(dismissTimer)
  result.value = null
  undoSnapshot = null
}

onBeforeUnmount(() => clearTimeout(dismissTimer))
</script>
