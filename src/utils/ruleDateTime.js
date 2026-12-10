export const TIME_CONFIGURATION_ENABLED = false
export const DEFAULT_START_TIME = '00:00'
export const DEFAULT_END_TIME = '23:59'

function at(date, time, fallback) {
  if (!date) return null
  return new Date(`${date}T${time || fallback}:00`)
}

export const ruleStartAt = (rule) => at(rule.startDate, rule.startTime, DEFAULT_START_TIME)
export const ruleEndAt = (rule) => at(rule.endDate, rule.endTime, DEFAULT_END_TIME)
export const pauseStartAt = (rule) => at(rule.pauseStart, rule.pauseStartTime, DEFAULT_START_TIME)
export const pauseEndAt = (rule) => at(rule.pauseEnd, rule.pauseEndTime, DEFAULT_END_TIME)

const pad = (n) => String(n).padStart(2, '0')

export function nowParts(now = new Date()) {
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  }
}

export function formatDateTime(date, time, fallbackTime) {
  if (!date) return ''
  const [y, m, d] = date.split('-')
  const day = `${d}/${m}/${y}`
  return TIME_CONFIGURATION_ENABLED ? `${day} ${time || fallbackTime}` : day
}

export const formatRuleStart = (rule) => formatDateTime(rule.startDate, rule.startTime, DEFAULT_START_TIME)
export const formatRuleEnd = (rule) => formatDateTime(rule.endDate, rule.endTime, DEFAULT_END_TIME)
export const formatPauseStart = (rule) => formatDateTime(rule.pauseStart, rule.pauseStartTime, DEFAULT_START_TIME)
export const formatPauseEnd = (rule) => formatDateTime(rule.pauseEnd, rule.pauseEndTime, DEFAULT_END_TIME)

export function hasPause(rule) {
  return !!(rule.pauseScheduled && rule.pauseStart && rule.pauseEnd)
}

export function isPausedAt(rule, now = new Date()) {
  if (!hasPause(rule)) return false
  return now >= pauseStartAt(rule) && now < pauseEndAt(rule)
}

export function pausesWholePeriod(rule) {
  if (!hasPause(rule) || !rule.startDate || !rule.endDate) return false
  if (!TIME_CONFIGURATION_ENABLED) return rule.pauseStart === rule.startDate && rule.pauseEnd === rule.endDate
  return pauseStartAt(rule).getTime() === ruleStartAt(rule).getTime() && pauseEndAt(rule).getTime() === ruleEndAt(rule).getTime()
}

export function periodSentence(rule) {
  const from = formatRuleStart(rule)
  const to = formatRuleEnd(rule)
  if (rule.startDate && rule.endDate) return `Active from ${from} to ${to}.`
  if (rule.startDate) return `Starts on ${from}, no end date set.`
  if (rule.endDate) return `Active until ${to}.`
  return ''
}

export function pauseSentence(rule) {
  if (!hasPause(rule)) return ''
  if (pausesWholePeriod(rule)) {
    return `Paused for the whole time, from ${formatPauseStart(rule)} to ${formatPauseEnd(rule)}: the promotion will not apply at any point.`
  }
  return `Paused from ${formatPauseStart(rule)} to ${formatPauseEnd(rule)}.`
}
