import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import { useSettingsStore } from '../../src/stores/settings.js'
import RuleLivePreview from '../../src/components/promotions/RuleLivePreview.vue'

const vuetify = createVuetify({ components, directives })
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
})

const subtotal = (operator, value) => [{ field: 'subtotal', mode: 'include', operator, values: [String(value)] }]

const draft = (overrides = {}) => ({
  name: 'Test',
  type: 'discount',
  value: '20',
  valueUnit: '%',
  startDate: '2026-10-09',
  endDate: '2026-10-17',
  couponId: '',
  conditions: subtotal('=', 200),
  ...overrides,
})

const existing = (id, overrides = {}) => ({
  id,
  name: `Rule ${id}`,
  type: 'discount',
  value: '8',
  valueUnit: '%',
  status: 'active',
  startDate: '2026-10-01',
  endDate: '2026-12-31',
  conditions: subtotal('=', 200),
  ...overrides,
})

const mountPreview = (props) => mount(RuleLivePreview, { props, global: { plugins: [vuetify, router] } })

describe('RuleLivePreview', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useSettingsStore().excludedSkus = []
  })

  it('shows a placeholder for an empty rule', () => {
    const wrapper = mountPreview({ draft: { conditions: [] }, rules: [] })

    expect(wrapper.find('[data-testid="preview-placeholder"]').exists()).toBe(true)
  })

  it('writes the rule as a sentence with the values in bold', () => {
    const wrapper = mountPreview({ draft: draft({ couponId: 'SPRING' }), rules: [] })

    const bold = wrapper.findAll('[data-testid="preview-description"] strong').map((el) => el.text())
    expect(bold).toEqual(expect.arrayContaining(['Test', '20%', '= 200', 'SPRING']))
    expect(wrapper.find('[data-testid="collision-alert"]').exists()).toBe(false)
  })

  it('shows the conflict alert with the condition stated once above the rule names', () => {
    const wrapper = mountPreview({ draft: draft(), rules: [existing('a'), existing('b')] })

    expect(wrapper.findAll('[data-testid="collision-reason"]')).toHaveLength(1)
    expect(wrapper.find('[data-testid="collision-reason"]').text()).toContain('= 200')
    expect(wrapper.findAll('[data-testid="collision-rule"]').map((el) => el.text())).toEqual(['Rule a', 'Rule b'])
  })

  it('shows no alert when the periods do not overlap', () => {
    const wrapper = mountPreview({
      draft: draft(),
      rules: [existing('a', { startDate: '2027-01-01', endDate: '2027-03-31' })],
    })

    expect(wrapper.find('[data-testid="collision-alert"]').exists()).toBe(false)
  })

  it('shows no alert for the rule being edited', () => {
    const wrapper = mountPreview({ draft: draft(), rules: [existing('self')], excludeId: 'self' })

    expect(wrapper.find('[data-testid="collision-alert"]').exists()).toBe(false)
  })
  it('says the rule is not valid for excluded products and links to the list in a new window', () => {
    useSettingsStore().excludedSkus = ['100200309']
    const wrapper = mountPreview({ draft: draft({ scope: 'cart', conditions: subtotal('>=', 100) }), rules: [] })

    expect(wrapper.find('[data-testid="preview-not-valid-excluded"]').text()).toContain('Not valid for excluded products (1 SKU')
    const link = wrapper.find('[data-testid="excluded-list-link"]')
    expect(link.attributes('href')).toBe('/settings/general')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.find('.mdi-open-in-new').exists()).toBe(true)
    expect(wrapper.find('[data-testid="preview-excluded-cart"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="preview-excluded-example"]').exists()).toBe(false)
  })

  it('describes a multi-buy rule and its SKU list', () => {
    const wrapper = mountPreview({
      draft: { name: 'Bundle', type: 'multi_buy', multiBuyQty: 3, multiFreeQty: 1, multiMaxSteps: 2, conditions: [{ field: 'skus', mode: 'include', values: ['A1', 'A2'] }] },
      rules: [],
    })

    expect(wrapper.find('[data-testid="preview-multibuy"]').text()).toBe('Rule Bundle: buy 3, get 1 cheapest item(s) free, repeats up to 2 time(s).')
    expect(wrapper.find('[data-testid="preview-skus"]').text()).toBe('Counts only items with SKUs A1, A2.')
  })

  it('says the rule is not valid for excluded products on any rule type and links to the list', () => {
    useSettingsStore().excludedSkus = ['100200309', '100200310']
    const wrapper = mountPreview({
      draft: { name: 'Bundle', type: 'multi_buy', multiBuyQty: 3, multiFreeQty: 1, conditions: [{ field: 'skus', mode: 'include', values: ['A1'] }] },
      rules: [],
      basePath: '/serbia',
    })

    expect(wrapper.find('[data-testid="preview-not-valid-excluded"]').text()).toContain('Not valid for excluded products (2 SKUs')
    expect(wrapper.find('[data-testid="excluded-list-link"]').attributes('href')).toBe('/serbia/settings/general')
  })

  it('does not mention excluded products when none are excluded', () => {
    const wrapper = mountPreview({ draft: draft(), rules: [] })

    expect(wrapper.find('[data-testid="preview-not-valid-excluded"]').exists()).toBe(false)
  })

  it('adds a separate storefront configuration category that says what is set, with a review link', () => {
    const wrapper = mountPreview({
      draft: draft({ promotionTitle: 'Offer', tags: ['t1'], cartName: 'Cart name', conditions: [{ field: 'skus', mode: 'include', operator: 'is', values: ['100'] }] }),
      rules: [],
    })
    const block = wrapper.get('[data-testid="preview-storefront"]')

    expect(block.text()).toContain('STOREFRONT CONFIGURATION')
    expect(block.findAll('[data-testid="storefront-line"]').map((line) => line.text())).toEqual([
      'Product detail page: promotion title "Offer".',
      'Action labels on the product: 1 selected.',
      'Cart: customers see "Cart name" instead of the promotion name.',
    ])
    expect(wrapper.get('[data-testid="storefront-configuration-link"]').text()).toBe('Review')
    expect(wrapper.get('[data-testid="preview-description"]').text()).not.toContain('Storefront')
  })

  it('leaves the storefront configuration out when nothing is applied', () => {
    const wrapper = mountPreview({ draft: draft(), rules: [] })

    expect(wrapper.find('[data-testid="preview-storefront"]').exists()).toBe(false)
  })
})
