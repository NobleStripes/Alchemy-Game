import type { HistoricalResearchRecord } from '../../../game/content/research'
import type { ChronologyBounds } from '../../../game/content/schema'

export function chronologyStatus(record: HistoricalResearchRecord | undefined): 'dated' | 'undated' | 'none' {
  if (!record?.approximateDates.length) return 'none'
  return record.approximateDates.some((entry) => entry.dateType !== 'undated') ? 'dated' : 'undated'
}

export function earliestEvidence(record: HistoricalResearchRecord | undefined) {
  const years = record?.approximateDates.flatMap(({ bounds }) => bounds ? [bounds.startYear] : [])
  return years?.length ? Math.min(...years) : undefined
}

// Consecutive calendar years 1 BCE and 1 CE are one year apart.
export function yearDistance(from: number, to: number) {
  const ordinal = (year: number) => year > 0 ? year - 1 : year
  return ordinal(to) - ordinal(from)
}

export function formatBounds({ startYear, endYear, approximate }: ChronologyBounds) {
  const label = (year: number) => `${Math.abs(year)} ${year < 0 ? 'BCE' : 'CE'}`
  const end = startYear === endYear ? '' : ` to ${label(endYear)}`
  return `${approximate ? 'Approximate: ' : ''}${label(startYear)}${end}`
}

export function periodFor(year: number) {
  if (year < -3000) return 'Before 3000 BCE'
  if (year < -1000) return '3000 to 1001 BCE'
  if (year < 0) return '1000 to 1 BCE'
  if (year <= 1000) return '1 to 1000 CE'
  return 'After 1000 CE'
}
