import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import FieldPlacementHint from '../../src/components/promotions/FieldPlacementHint.vue'

const vuetify = createVuetify({ components, directives })

globalThis.devicePixelRatio = 1

const wrappers = []

const mountHint = (field) => {
  const w = mount(FieldPlacementHint, { props: { field }, global: { plugins: [vuetify] }, attachTo: document.body })
  wrappers.push(w)
  return w
}

describe('FieldPlacementHint', () => {
  afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount())
  })

  it.each(['title', 'text', 'legal', 'labels'])('renders a button for %s', (field) => {
    const w = mountHint(field)

    expect(w.find(`[data-testid="placement-${field}"]`).exists()).toBe(true)
  })

  it('explains what an action label is and where it is placed once opened', async () => {
    const w = mountHint('labels')

    await w.get('[data-testid="placement-labels"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain('What an action label is')
    expect(card.textContent).toContain('3 for 2')
    expect(card.textContent).toContain('Small badges on top of the product image, at its top left')
    expect(card.textContent).toContain('Small badges on top of the product image')
  })

  it('does not add an explanation to the description fields', async () => {
    const w = mountHint('title')

    await w.get('[data-testid="placement-title"]').trigger('click')

    expect(document.body.querySelector('[data-testid="placement-intro"]')).toBeNull()
  })

  it('describes the web page and the app by default', async () => {
    const w = mountHint('title')

    await w.get('[data-testid="placement-title"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain('Web:')
    expect(card.textContent).toContain('App:')
  })

  it('leaves the app out when there is no app', async () => {
    const w = mount(FieldPlacementHint, { props: { field: 'title', showApp: false }, global: { plugins: [vuetify] }, attachTo: document.body })
    wrappers.push(w)

    await w.get('[data-testid="placement-title"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain('Web:')
    expect(card.textContent).not.toContain('App:')
  })

  it('explains the cart name and that it overrides the promotion name', async () => {
    const w = mountHint('cartName')

    await w.get('[data-testid="placement-cartName"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain('What the cart name is')
    expect(card.textContent).toContain('replaces the promotion name')
    expect(card.textContent).toContain('if it is empty, the promotion name is used')
    expect(card.textContent).toContain('Discount row')
  })

  it('leaves the app out of the action label explanation when there is no app', async () => {
    const w = mount(FieldPlacementHint, { props: { field: 'labels', showApp: false }, global: { plugins: [vuetify] }, attachTo: document.body })
    wrappers.push(w)

    await w.get('[data-testid="placement-labels"]').trigger('click')
    const intro = document.body.querySelector('[data-testid="placement-intro"]')

    expect(intro.textContent).toContain('category listings of the web.')
    expect(intro.textContent).not.toMatch(/\bapp\b/)
  })

  it.each([
    ['discount', 'Discount: the name is shown in the discount row of the web cart and of the app cart.'],
    ['step_discount', 'Step discount: the name is shown in the discount row of the web cart and of the app cart.'],
  ])('describes the discount row and shows the app for %s', async (ruleType, line) => {
    const w = mount(FieldPlacementHint, { props: { field: 'cartName', ruleType }, global: { plugins: [vuetify] }, attachTo: document.body })
    wrappers.push(w)

    await w.get('[data-testid="placement-cartName"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain(line)
    expect(card.textContent).toContain('Web: Discount row of the cart')
    expect(card.textContent).toContain('App: Discount row in the cart list')
  })

  it.each([
    ['multi_buy', 'Multi-buy: the name is shown on the red label over the free item of the web cart. The app does not show it.'],
    ['gift', 'Gift: the name is shown on the red label over the free item of the web cart, like a multi-buy. The app does not show it.'],
  ])('describes the red label and leaves the app out for %s', async (ruleType, line) => {
    const w = mount(FieldPlacementHint, { props: { field: 'cartName', ruleType }, global: { plugins: [vuetify] }, attachTo: document.body })
    wrappers.push(w)

    await w.get('[data-testid="placement-cartName"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain(line)
    expect(card.textContent).toContain('Web: Red label over the free item of the cart')
    expect(card.textContent).not.toContain('App: ')
  })

  it('leaves the app out of the discount description when there is no app', async () => {
    const w = mount(FieldPlacementHint, { props: { field: 'cartName', ruleType: 'discount', showApp: false }, global: { plugins: [vuetify] }, attachTo: document.body })
    wrappers.push(w)

    await w.get('[data-testid="placement-cartName"]').trigger('click')
    const card = document.body.querySelector('[data-testid="placement-card"]')

    expect(card.textContent).toContain('Discount: the name is shown in the discount row of the web cart.')
    expect(card.textContent).not.toContain('App: ')
  })
})
