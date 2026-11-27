import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import StorefrontPreview from '../../src/components/promotions/StorefrontPreview.vue'
import { STOREFRONT_SAMPLES } from '../../src/utils/storefrontSamples'

const vuetify = createVuetify({ components, directives })

const mountPreview = (props = {}) =>
  mount(StorefrontPreview, { props, global: { plugins: [vuetify] }, attachTo: document.body })

const content = {
  title: 'Buy 3, pay for 2',
  text: 'Buy 3 items and the cheapest one costs only €0.01.',
  legal: 'The offer is valid until 30. 11. 2026 or while stock lasts.',
}

describe('StorefrontPreview', () => {
  it('shows placeholders while the texts are empty', () => {
    const w = mountPreview()

    expect(w.get('[data-testid="web-title"]').text()).toBe('Promotion title')
    expect(w.get('[data-testid="web-text"]').text()).toBe('Promotion text')
    expect(w.find('[data-testid="web-details-link"]').exists()).toBe(false)
  })

  it('shows the title and text on the web product page and a Details link for the legal description', () => {
    const w = mountPreview(content)

    expect(w.get('[data-testid="web-title"]').text()).toBe(content.title)
    expect(w.get('[data-testid="web-text"]').text()).toBe(content.text)
    expect(w.get('[data-testid="web-details-link"]').text()).toBe('Details')
  })

  it('updates while the texts change', async () => {
    const w = mountPreview(content)

    await w.setProps({ title: 'Black Friday' })

    expect(w.get('[data-testid="web-title"]').text()).toBe('Black Friday')
  })

  it('switches to the app, which opens title, text and legal description in a sheet', async () => {
    const w = mountPreview(content)

    await w.get('[data-testid="platform-app"]').trigger('click')

    expect(w.find('[data-testid="preview-web"]').exists()).toBe(false)
    expect(w.get('[data-testid="app-title"]').text()).toBe(content.title)
    expect(w.find('[data-testid="app-sheet"]').exists()).toBe(false)

    await w.get('[data-testid="app-details-link"]').trigger('click')

    expect(w.get('[data-testid="app-sheet-title"]').text()).toBe(content.title)
    expect(w.get('[data-testid="app-sheet-text"]').text()).toBe(content.text)
    expect(w.get('[data-testid="app-sheet-legal"]').text()).toBe(content.legal)

    await w.get('[data-testid="app-sheet-close"]').trigger('click')

    expect(w.find('[data-testid="app-sheet"]').exists()).toBe(false)
  })

  it('leaves the legal description out of the sheet when it is empty', async () => {
    const w = mountPreview({ title: content.title, text: content.text })

    await w.get('[data-testid="platform-app"]').trigger('click')
    await w.get('[data-testid="app-details-link"]').trigger('click')

    expect(w.find('[data-testid="app-sheet-legal"]').exists()).toBe(false)
  })

  it('shows no label badges when the labels are not available', () => {
    const w = mountPreview(content)

    expect(w.find('[data-testid="web-labels"]').exists()).toBe(false)
  })

  it('shows a placeholder badge until an action label is chosen', async () => {
    const w = mountPreview({ ...content, labels: [] })

    expect(w.find('[data-testid="label-placeholder"]').exists()).toBe(true)

    await w.setProps({ labels: ['3 for 2', 'Black Friday'] })

    expect(w.findAll('[data-testid="label-badge"]').map((el) => el.text())).toEqual(['3 for 2', 'Black Friday'])
    expect(w.find('[data-testid="label-placeholder"]').exists()).toBe(false)
  })

  it('shows the labels in the app too', async () => {
    const w = mountPreview({ ...content, labels: ['3 for 2'] })

    await w.get('[data-testid="platform-app"]').trigger('click')

    expect(w.get('[data-testid="app-labels"]').text()).toBe('3 for 2')
  })

  it('has no language switcher', () => {
    const w = mountPreview(content)

    expect(w.find('[data-testid="language-select"]').exists()).toBe(false)
  })

  it.each(Object.entries(STOREFRONT_SAMPLES))('shows the %s price and add to cart text on web and app', async (sample, expected) => {
    const w = mountPreview({ ...content, sample })

    expect(w.get('[data-testid="web-price"]').text()).toBe(expected.price)
    expect(w.get('[data-testid="web-add-to-cart"]').text()).toBe(expected.addToCart)

    await w.get('[data-testid="platform-app"]').trigger('click')

    expect(w.get('[data-testid="app-price"]').text()).toBe(expected.price)
    expect(w.get('[data-testid="app-add-to-cart"]').text()).toBe(expected.addToCart)
  })

  it('shows the Serbian market as RSD with an English button', () => {
    const w = mountPreview({ ...content, sample: 'serbia', showApp: false })

    expect(w.get('[data-testid="web-price"]').text()).toBe('1.290 RSD')
    expect(w.get('[data-testid="web-add-to-cart"]').text()).toBe('Add to cart')
  })

  it('has no web and app switch and no app view when there is no app', () => {
    const w = mountPreview({ ...content, showApp: false })

    expect(w.find('[data-testid="platform-app"]').exists()).toBe(false)
    expect(w.find('[data-testid="preview-web"]').exists()).toBe(true)
  })
})
