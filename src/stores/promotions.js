import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import axios from 'axios'
import { v4 as uuid } from 'uuid'

const emptyDraft = () => ({
  name: '', createdBy: 'User', type: 'discount', value: '', valueUnit: '%',
  amountType: 'PERCENT',
  scope: 'cart',
  steps: [], priority: 1, status: 'draft',
  startDate: null, endDate: null, startTime: '00:00', endTime: '23:59',
  pauseScheduled: false, pauseStart: null, pauseEnd: null, pauseStartTime: '00:00', pauseEndTime: '23:59',
  description: '',
  promotionTitle: '',
  promotionText: '',
  promotionLegal: '',
  cartName: '',
  stackingGroupId: 'sg-default', conditions: [], gifts: [],
  exclusive: false,
  processingOrder: null,
  tags: [],
  internalTags: [],
  stepType: 'SPENT',
  stepValue: '',
  stepMaxSteps: '',
  stepApplyTo: 'cheapest',
  giftStepType: 'SPENT', giftStepValue: '', giftMaxSteps: '', giftSelectionMode: 'AND',
  channels: [],
  multiBuyQty: '', multiFreeQty: '',
  multiSelectionMode: 'CHEAPEST', multiMaxSteps: '',
  nonCombinableRules: [],
  usageLimitsEnabled: false,
  maxUsagePerCustomer: null,
  maxUsagePerRule: null,
  reservationAllowed: false,
  erpId: null,
  couponId: null,
})

export const usePromotionsStore = defineStore('promotions', () => {
  const items = ref([])
  const loading = ref(false)
  const error = ref(null)
  const formDraft = reactive(emptyDraft())
  let activeFetchId = null

  async function fetchAll(filters = {}) {
    loading.value = true
    try {
      const { data } = await axios.get('/api/promotions', { params: filters })
      items.value = data
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  async function fetchOne(id) {
    activeFetchId = id
    const { data } = await axios.get(`/api/promotions/${id}`)
    if (activeFetchId !== id) return // a newer fetchOne superseded this one — discard
    Object.assign(formDraft, emptyDraft(), data)
  }

  async function create(payload) {
    const newPriority = payload.priority ?? 1
    const groupId = payload.stackingGroupId ?? null
    const toShift = items.value
      .filter(r => (r.stackingGroupId ?? null) === groupId && (r.priority ?? 999) >= newPriority)
      .map(r => ({ id: r.id, priority: (r.priority ?? 999) + 1 }))
    await Promise.all(toShift.map(({ id, priority }) => update(id, { priority })))
    const { data } = await axios.post('/api/promotions', payload)
    items.value.push(data)
    return data
  }

  async function update(id, payload) {
    const { data } = await axios.put(`/api/promotions/${id}`, payload)
    const idx = items.value.findIndex(i => i.id === id)
    if (idx !== -1) items.value[idx] = data
    return data
  }

  async function remove(id) {
    await axios.delete(`/api/promotions/${id}`)
    items.value = items.value.filter(i => i.id !== id)
  }

  async function updateStatus(id, status, extraFields = {}) {
    const item = items.value.find(i => i.id === id)
    if (!item) return
    loading.value = true
    error.value = null
    try {
      const { data } = await axios.put(`/api/promotions/${id}`, { ...item, status, ...extraFields })
      Object.assign(item, data)
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function duplicate(id) {
    const source = items.value.find(i => i.id === id)
    if (!source) return
    loading.value = true
    error.value = null
    try {
      const { id: _id, ...payload } = source
      const { data } = await axios.post('/api/promotions', {
        ...payload,
        name: `${source.name} (copy)`,
        status: 'draft',
      })
      items.value.push(data)
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function resetDraft() {
    delete formDraft.id
    Object.assign(formDraft, emptyDraft())
  }

  async function bulkUpdateConditions(ids, { mode, conditions }) {
    loading.value = true
    error.value = null
    try {
      for (const id of ids) {
        const item = items.value.find(i => i.id === id)
        if (!item) continue
        const updated = {
          ...item,
          conditions: mode === 'replace' ? conditions : [...item.conditions, ...conditions],
        }
        await axios.put(`/api/promotions/${id}`, updated)
        Object.assign(item, updated)
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function bulkUpdateStatus(ids, status, extraFields = {}) {
    loading.value = true
    error.value = null
    try {
      for (const id of ids) {
        const item = items.value.find(i => i.id === id)
        if (!item) continue
        const { data } = await axios.put(`/api/promotions/${id}`, { ...item, status, ...extraFields })
        Object.assign(item, data)
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function bulkDuplicate(ids) {
    loading.value = true
    error.value = null
    const created = []
    try {
      for (const id of ids) {
        const source = items.value.find(i => i.id === id)
        if (!source) continue
        const { id: _id, ...payload } = source
        const { data } = await axios.post('/api/promotions', {
          ...payload,
          name: `${source.name} (copy)`,
          status: 'draft',
        })
        items.value.push(data)
        created.push(data)
      }
      return created
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function bulkRemove(ids) {
    loading.value = true
    error.value = null
    try {
      for (const id of ids) {
        await axios.delete(`/api/promotions/${id}`)
      }
      items.value = items.value.filter(i => !ids.includes(i.id))
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function restoreMany(rules) {
    const { data } = await axios.post('/api/promotions/restore', rules)
    items.value.push(...data)
  }

  async function updateMany(updates) {
    loading.value = true
    error.value = null
    try {
      for (const { id, ...fields } of updates) {
        const item = items.value.find(i => i.id === id)
        if (!item) continue
        const { data } = await axios.put(`/api/promotions/${id}`, { ...item, ...fields })
        Object.assign(item, data)
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function importFromCSV(rules) {
    loading.value = true
    error.value = null
    try {
      for (const rule of rules) {
        const { id, ...payload } = rule
        const { data } = await axios.post('/api/promotions', payload)
        items.value.push(data)
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return { items, loading, error, formDraft, fetchAll, fetchOne, create, update, remove, updateStatus, duplicate, restoreMany, resetDraft, bulkUpdateConditions, bulkUpdateStatus, bulkDuplicate, bulkRemove, importFromCSV, updateMany }
})
