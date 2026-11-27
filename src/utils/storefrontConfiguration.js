export const PRODUCT_CONDITION_FIELDS = ['skus', 'brands', 'categories', 'product_lines']
export const STOREFRONT_CONFIGURATION_ID = 'storefront-configuration'

const flatten = (conditions = []) =>
  conditions.flatMap((condition) => (condition.type === 'group' ? flatten(condition.conditions) : [condition]))

export function hasProductCondition(conditions) {
  return flatten(conditions).some(
    (condition) => PRODUCT_CONDITION_FIELDS.includes(condition.field) && condition.values?.length,
  )
}

export function hasProductPageValues(draft) {
  return [draft.promotionTitle, draft.promotionText, draft.promotionLegal].some((value) => value?.trim()) || !!draft.tags?.length
}

const joinWords = (words) =>
  words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : words[0]

const shorten = (value, max = 40) => (value.length > max ? `${value.slice(0, max - 1)}…` : value)

export function storefrontConfigurationLines(draft, labelNames = []) {
  const lines = []
  if (hasProductCondition(draft.conditions)) {
    const title = draft.promotionTitle?.trim()
    const parts = []
    if (title) parts.push(`promotion title "${shorten(title)}"`)
    if (draft.promotionText?.trim()) parts.push('promotion text')
    if (draft.promotionLegal?.trim()) parts.push('legal description')
    if (parts.length) lines.push(`Product detail page: ${joinWords(parts)}.`)

    const count = draft.tags?.length ?? 0
    if (count) {
      lines.push(
        labelNames.length
          ? `Action labels on the product: ${labelNames.join(', ')}.`
          : `Action labels on the product: ${count} selected.`,
      )
    }
  }
  const cartName = draft.cartName?.trim()
  if (cartName) lines.push(`Cart: customers see "${shorten(cartName)}" instead of the promotion name.`)
  return lines
}

export function scrollToStorefrontConfiguration() {
  document.getElementById(STOREFRONT_CONFIGURATION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
