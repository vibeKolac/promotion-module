const ISO_DATE = /^\d{4}-\d{2}-\d{2}/

function displayValues(value) {
  if (value === null || value === undefined || value === '') return []
  const text = String(value)
  if (!ISO_DATE.test(text)) return [text]
  const [y, m, d] = text.slice(0, 10).split('-')
  return [text, `${d}/${m}/${y}`]
}

export function matchesAnyValue(row, keys, query, labels = {}) {
  const q = query.trim().toLowerCase().replaceAll('.', '/')
  if (!q) return true
  return keys.some(key =>
    displayValues(row[key]).concat(labels[key] ? [labels[key](row[key])] : [])
      .some(v => String(v).toLowerCase().replaceAll('.', '/').includes(q)),
  )
}
