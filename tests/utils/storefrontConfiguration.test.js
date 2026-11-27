import { hasProductCondition, hasProductPageValues, storefrontConfigurationLines } from '../../src/utils/storefrontConfiguration'

const condition = (field, values = ['A']) => ({ field, mode: 'include', operator: 'is', values })

describe('hasProductCondition', () => {
  it.each(['skus', 'brands', 'categories', 'product_lines'])('is true for a %s condition with values', (field) => {
    expect(hasProductCondition([condition(field)])).toBe(true)
  })

  it('is false for other conditions, empty values and no conditions', () => {
    expect(hasProductCondition([condition('subtotal', ['200'])])).toBe(false)
    expect(hasProductCondition([condition('skus', [])])).toBe(false)
    expect(hasProductCondition([])).toBe(false)
    expect(hasProductCondition(undefined)).toBe(false)
  })

  it('finds a product condition inside a group', () => {
    expect(hasProductCondition([{ type: 'group', conditions: [condition('brands')] }])).toBe(true)
  })
})

describe('hasProductPageValues', () => {
  it('is true when a text or a label is filled in', () => {
    expect(hasProductPageValues({ promotionTitle: 'Title' })).toBe(true)
    expect(hasProductPageValues({ tags: ['t1'] })).toBe(true)
  })

  it('is false for blank values', () => {
    expect(hasProductPageValues({ promotionTitle: '  ', promotionText: '', tags: [] })).toBe(false)
  })
})

describe('storefrontConfigurationLines', () => {
  const draft = (overrides = {}) => ({
    conditions: [condition('skus')],
    promotionTitle: '',
    promotionText: '',
    promotionLegal: '',
    tags: [],
    cartName: '',
    ...overrides,
  })

  it('has no lines when nothing is configured', () => {
    expect(storefrontConfigurationLines(draft())).toEqual([])
  })

  it('says what is set on the product detail page', () => {
    expect(storefrontConfigurationLines(draft({ promotionTitle: 'Offer 3 for 2', promotionText: 'Text', promotionLegal: 'Legal' }))).toEqual([
      'Product detail page: promotion title "Offer 3 for 2", promotion text and legal description.',
    ])
    expect(storefrontConfigurationLines(draft({ promotionText: 'Text' }))).toEqual(['Product detail page: promotion text.'])
  })

  it('names the action labels, or counts them when the names are not known', () => {
    expect(storefrontConfigurationLines(draft({ tags: ['t1', 't2'] }), ['3 for 2', 'Black Friday'])).toEqual([
      'Action labels on the product: 3 for 2, Black Friday.',
    ])
    expect(storefrontConfigurationLines(draft({ tags: ['t1'] }))).toEqual(['Action labels on the product: 1 selected.'])
  })

  it('says that the cart name replaces the promotion name for customers', () => {
    expect(storefrontConfigurationLines(draft({ cartName: '15% off Voltaren' }))).toEqual([
      'Cart: customers see "15% off Voltaren" instead of the promotion name.',
    ])
  })

  it('shortens a long name', () => {
    const [line] = storefrontConfigurationLines(draft({ cartName: 'x'.repeat(80) }))

    expect(line).not.toContain('x'.repeat(41))
    expect(line).toContain('…')
  })

  it('keeps the product page lines out while no product condition is applied', () => {
    const noCondition = draft({ conditions: [condition('subtotal', ['200'])], promotionTitle: 'Title', tags: ['t1'], cartName: 'Cart' })

    expect(storefrontConfigurationLines(noCondition, ['A'])).toEqual(['Cart: customers see "Cart" instead of the promotion name.'])
    expect(noCondition.promotionTitle).toBe('Title')
  })

  it('brings the product page lines back when the condition returns', () => {
    const values = { promotionTitle: 'Title', tags: ['t1'] }

    expect(storefrontConfigurationLines(draft({ ...values, conditions: [] }), ['A'])).toEqual([])
    expect(storefrontConfigurationLines(draft({ ...values, conditions: [condition('skus')] }), ['A'])).toEqual([
      'Product detail page: promotion title "Title".',
      'Action labels on the product: A.',
    ])
  })
})
