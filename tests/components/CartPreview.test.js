import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import CartPreview from '../../src/components/promotions/CartPreview.vue'

const vuetify = createVuetify({ components, directives })

const mountPreview = (props = {}) => mount(CartPreview, { props, global: { plugins: [vuetify] }, attachTo: document.body })

describe('CartPreview for a discount', () => {
  it.each(['discount', 'step_discount'])('shows the discount row with the cart name for %s', (ruleType) => {
    const w = mountPreview({ ruleType, name: '15% off Voltaren', fallbackName: 'Voltaren rule' })

    expect(w.get('[data-testid="cart-web-discount-name"]').text()).toBe('15% off Voltaren')
    expect(w.find('[data-testid="cart-web-gift-label"]').exists()).toBe(false)
    expect(w.get('[data-testid="cart-name-note"]').text()).toContain('instead of the promotion name')
  })

  it('uses the promotion name when no cart name is defined', () => {
    const w = mountPreview({ name: '   ', fallbackName: 'Voltaren rule' })

    expect(w.get('[data-testid="cart-web-discount-name"]').text()).toBe('Voltaren rule')
    expect(w.get('[data-testid="cart-name-note"]').text()).toContain('promotion name is shown')
  })

  it('shows a placeholder when neither name is defined', () => {
    const w = mountPreview()

    expect(w.get('[data-testid="cart-web-discount-name"]').text()).toBe('Promotion name')
    expect(w.get('[data-testid="cart-name-note"]').text()).toContain('Enter a promotion name')
  })

  it('updates when the cart name changes', async () => {
    const w = mountPreview({ name: 'First', fallbackName: 'Rule' })

    await w.setProps({ name: 'Second' })

    expect(w.get('[data-testid="cart-web-discount-name"]').text()).toBe('Second')
  })

  it('shows the discount row like the storefront: name, text, Read more and the amount', () => {
    const w = mountPreview({ name: '15% off Voltaren' })
    const row = w.get('[data-testid="cart-web-discount-row"]')

    expect(row.text()).toContain('15% off Voltaren')
    expect(w.get('[data-testid="cart-web-discount-text"]').text()).not.toBe('')
    expect(row.text()).toContain('Read more')
    expect(row.text()).toContain('- 10%')
    expect(row.find('.tag-icon').exists()).toBe(true)
  })

  it('shows the discount amount of the market sample', () => {
    expect(mountPreview({ sample: 'serbia' }).get('[data-testid="cart-web-discount-amount"]').text()).toBe('- 10% (129 RSD)')
    expect(mountPreview({ sample: 'main' }).get('[data-testid="cart-web-discount-amount"]').text()).toBe('- 10% (€0.75)')
  })

  it.each(['discount', 'step_discount'])('offers the app with the discount row for %s', async (ruleType) => {
    const w = mountPreview({ ruleType, name: 'Bioderma SALE', fallbackName: 'Rule' })

    await w.get('[data-testid="cart-platform-app"]').trigger('click')

    expect(w.find('[data-testid="cart-web"]').exists()).toBe(false)
    expect(w.get('[data-testid="cart-app-discount-name"]').text()).toBe('Bioderma SALE')
  })

  it('has no app view when there is no app', () => {
    const w = mountPreview({ name: 'Name', showApp: false })

    expect(w.find('[data-testid="cart-platform-app"]').exists()).toBe(false)
    expect(w.find('[data-testid="cart-web"]').exists()).toBe(true)
  })
})

describe('CartPreview for a multi-buy', () => {
  it('shows the red label over the free item with the cart name', () => {
    const w = mountPreview({ ruleType: 'multi_buy', name: '2+1 free', fallbackName: 'Multi-buy rule' })

    expect(w.get('[data-testid="cart-web-gift-label"]').text()).toBe('2+1 free')
    expect(w.find('[data-testid="cart-web-discount-row"]').exists()).toBe(false)
  })

  it('shows the promotion name on the label when there is no cart name', () => {
    const w = mountPreview({ ruleType: 'multi_buy', name: '', fallbackName: 'Multi-buy rule' })

    expect(w.get('[data-testid="cart-web-gift-label"]').text()).toBe('Multi-buy rule')
  })

  it('shows the prices of the market sample', () => {
    const w = mountPreview({ ruleType: 'multi_buy', sample: 'main' })

    expect(w.get('[data-testid="cart-web-old-price"]').text()).toBe('€8.98')
    expect(w.get('[data-testid="cart-web-new-price"]').text()).toBe('€7.98')
    expect(w.get('[data-testid="cart-web-free-price"]').text()).toBe('€0.00')
  })

  it('has no app view even when the platform is app', () => {
    const w = mountPreview({ ruleType: 'multi_buy', name: 'Name', platform: 'app' })

    expect(w.find('[data-testid="cart-platform-app"]').exists()).toBe(false)
    expect(w.find('[data-testid="cart-app"]').exists()).toBe(false)
    expect(w.find('[data-testid="cart-web-items"]').exists()).toBe(true)
  })
})
