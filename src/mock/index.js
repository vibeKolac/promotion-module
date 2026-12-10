// src/mock/index.js
// Intercepts all /api/* axios calls with in-memory data.
// The real server (server/) and all store axios calls are untouched.
// Toggle via VITE_USE_MOCK env var.

import MockAdapter from 'axios-mock-adapter'
import axios from 'axios'
import { v4 as uuid } from 'uuid'
import { hasPause, isPausedAt } from '../utils/ruleDateTime.js'
import { promotions as seedPromotions, stackingGroups as seedGroups, templates as seedTemplates, tags as seedTags, internalTags as seedInternalTags, promotionOrders as seedOrders, erpEntries as seedErpEntries } from './seed.js'

// Mutable in-memory copies — survive the session, reset on hard reload
const db = {
  promotions: structuredClone(seedPromotions),
  stackingGroups: structuredClone(seedGroups),
  templates: structuredClone(seedTemplates),
  tags: structuredClone(seedTags),
  internalTags: structuredClone(seedInternalTags),
  promotionOrders: structuredClone(seedOrders),
}

function now() { return new Date().toISOString() }

function archiveExpired() {
  const limit = new Date()
  limit.setFullYear(limit.getFullYear() - 1)
  for (const p of db.promotions) {
    if (p.status === 'ended' && p.endDate && new Date(p.endDate) < limit) {
      p.status = 'archived'
      p.archivedAt = now()
      p.archivedBy = 'Automatic'
    }
  }
}

function applyPauseWindows() {
  const nowDate = new Date()
  for (const p of db.promotions) {
    if (!hasPause(p) || !['active', 'paused'].includes(p.status)) continue
    if (isPausedAt(p, nowDate)) p.status = 'paused'
    else if (p.status === 'paused') p.status = 'active'
  }
}

export function installMock() {
  const mock = new MockAdapter(axios, { delayResponse: 80 })

  // ── Promotions ─────────────────────────────────────────────────────────────

  mock.onGet('/api/promotions').reply(config => {
    archiveExpired()
    applyPauseWindows()
    const q = config.params?.q?.toLowerCase()
    const items = q
      ? db.promotions.filter(p => p.name.toLowerCase().includes(q))
      : db.promotions
    return [200, items]
  })

  mock.onGet(/\/api\/promotions\/([^/]+)\/orders/).reply(config => {
    const id = config.url.split('/').slice(-2, -1)[0]
    return [200, db.promotionOrders[id] ?? []]
  })

  mock.onGet(/\/api\/promotions\/(.+)/).reply(config => {
    archiveExpired()
    applyPauseWindows()
    const id = config.url.split('/').pop()
    const item = db.promotions.find(p => p.id === id)
    return item ? [200, item] : [404, { error: 'Not found' }]
  })

  mock.onPost('/api/promotions/restore').reply(config => {
    const rules = JSON.parse(config.data)
    db.promotions.push(...rules)
    return [200, rules]
  })

  mock.onPost('/api/promotions').reply(config => {
    const body = JSON.parse(config.data)
    const item = { ...body, id: uuid(), createdAt: now(), updatedAt: now() }
    db.promotions.push(item)
    return [201, item]
  })

  mock.onPut(/\/api\/promotions\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const idx = db.promotions.findIndex(p => p.id === id)
    if (idx === -1) return [404, { error: 'Not found' }]
    db.promotions[idx] = { ...db.promotions[idx], ...JSON.parse(config.data), updatedAt: now() }
    return [200, db.promotions[idx]]
  })

  mock.onDelete(/\/api\/promotions\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    db.promotions = db.promotions.filter(p => p.id !== id)
    return [204]
  })

  // ── Stacking Groups ─────────────────────────────────────────────────────────

  mock.onGet('/api/stacking-groups').reply(() => [200, db.stackingGroups])

  mock.onPost('/api/stacking-groups').reply(config => {
    const body = JSON.parse(config.data)
    const item = { ...body, id: uuid(), createdAt: now(), updatedAt: now() }
    db.stackingGroups.push(item)
    return [201, item]
  })

  mock.onPut(/\/api\/stacking-groups\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const idx = db.stackingGroups.findIndex(g => g.id === id)
    if (idx === -1) return [404, { error: 'Not found' }]
    db.stackingGroups[idx] = { ...db.stackingGroups[idx], ...JSON.parse(config.data), updatedAt: now() }
    return [200, db.stackingGroups[idx]]
  })

  mock.onDelete(/\/api\/stacking-groups\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    db.promotions = db.promotions.map(p =>
      p.stackingGroupId === id ? { ...p, stackingGroupId: 'sg-default' } : p
    )
    db.stackingGroups = db.stackingGroups.filter(g => g.id !== id)
    return [204]
  })

  // ── Templates ───────────────────────────────────────────────────────────────

  mock.onGet('/api/templates').reply(() => [200, db.templates])

  mock.onPost('/api/templates').reply(config => {
    const body = JSON.parse(config.data)
    const item = { ...body, id: uuid() }
    db.templates.push(item)
    return [201, item]
  })

  mock.onPut(/\/api\/templates\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const idx = db.templates.findIndex(t => t.id === id)
    if (idx === -1) return [404, { error: 'Not found' }]
    db.templates[idx] = { ...db.templates[idx], ...JSON.parse(config.data) }
    return [200, db.templates[idx]]
  })

  mock.onDelete(/\/api\/templates\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    db.templates = db.templates.filter(t => t.id !== id)
    return [204]
  })

  // ── Tags ────────────────────────────────────────────────────────────────────

  mock.onGet('/api/tags').reply(() => [200, db.tags])

  mock.onPost('/api/tags').reply(config => {
    const body = JSON.parse(config.data)
    const item = { ...body, id: uuid() }
    db.tags.push(item)
    return [201, item]
  })

  mock.onPut(/\/api\/tags\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const idx = db.tags.findIndex(t => t.id === id)
    if (idx === -1) return [404, { error: 'Not found' }]
    const activeRules = db.promotions.filter(p => p.status === 'active' && (p.tags ?? []).includes(id))
    if (activeRules.length) {
      return [409, { error: `Tag is applied on ${activeRules.length} active rule(s): ${activeRules.map(r => r.name).join(', ')}` }]
    }
    db.tags[idx] = { ...db.tags[idx], ...JSON.parse(config.data) }
    return [200, db.tags[idx]]
  })

  mock.onDelete(/\/api\/tags\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const activeRules = db.promotions.filter(p => p.status === 'active' && (p.tags ?? []).includes(id))
    if (activeRules.length) {
      return [409, { error: `Tag is applied on ${activeRules.length} active rule(s): ${activeRules.map(r => r.name).join(', ')}` }]
    }
    db.tags = db.tags.filter(t => t.id !== id)
    // Remove tag from all promotions
    db.promotions.forEach(p => { p.tags = (p.tags ?? []).filter(t => t !== id) })
    return [204]
  })

  // ── Internal Tags ───────────────────────────────────────────────────────────

  mock.onGet('/api/internal-tags').reply(() => [200, db.internalTags])

  mock.onPost('/api/internal-tags').reply(config => {
    const body = JSON.parse(config.data)
    const item = { ...body, id: uuid() }
    db.internalTags.push(item)
    return [201, item]
  })

  mock.onPut(/\/api\/internal-tags\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    const idx = db.internalTags.findIndex(t => t.id === id)
    if (idx === -1) return [404, { error: 'Not found' }]
    db.internalTags[idx] = { ...db.internalTags[idx], ...JSON.parse(config.data) }
    return [200, db.internalTags[idx]]
  })

  mock.onDelete(/\/api\/internal-tags\/(.+)/).reply(config => {
    const id = config.url.split('/').pop()
    db.internalTags = db.internalTags.filter(t => t.id !== id)
    db.promotions.forEach(p => { p.internalTags = (p.internalTags ?? []).filter(t => t !== id) })
    return [204]
  })

  // ── ERP Entries (read-only reference data) ──────────────────────────────────

  mock.onGet('/api/erp-entries').reply(() => [200, seedErpEntries])

  // ── Passthrough anything else ───────────────────────────────────────────────
  mock.onAny().passThrough()
}
