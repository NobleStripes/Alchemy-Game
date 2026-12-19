import type { HistoricalResearchRecord } from '../../../game/content/research'

type DateEntry = HistoricalResearchRecord['approximateDates'][number]

export function chronologyStatus(record: HistoricalResearchRecord | undefined): 'dated' | 'undated' | 'none' {
  if (!record?.approximateDates.length) return 'none'
  return record.approximateDates.some((entry) => entry.dateType !== 'undated') ? 'dated' : 'undated'
}

const ordinals = [
  'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth',
  'eighteenth', 'nineteenth', 'twentieth',
]

// Ordering anchors only, never display years. Keep named periods without a numerical
// anchor out of the sequence rather than inferring dates from a region or game age.
export function evidenceOrder(entry: DateEntry): number | undefined {
  if (entry.dateType === 'undated') return undefined
  const label = entry.dateRange.toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/[–—]/g, '-')
    .replace(/\bmid-/g, '')
  const age = label.match(/\b(\d+)(?:-(\d+))? (?:(thousand|million) )?(?:(?:calibrated |cal )?(?:years )?bp|years (?:ago|old))\b/)
  if (age) {
    const multiplier = age[3] === 'million' ? 1_000_000 : age[3] === 'thousand' ? 1_000 : 1
    // Use the BP baseline for rough comparison only; relative ages are not calendar dates.
    return 1950 - Math.max(Number(age[1]), Number(age[2] ?? 0)) * multiplier
  }

  const calendar = label.match(/\b(\d+)(?:-\d+)? (?:calibrated |cal )?(bce|ce)\b/)
  if (calendar) return Number(calendar[1]) * (calendar[2] === 'bce' ? -1 : 1)

  const period = label.match(/\b(\w+)(?:(?:-| to )(?:early |late )?\w+)? (century|centuries|millennium|millennia) (bce|ce)\b/)
  if (!period) return undefined
  const ordinal = /^\d+(?:st|nd|rd|th)$/.test(period[1])
    ? parseInt(period[1], 10)
    : ordinals.indexOf(period[1]) + 1
  if (!ordinal) return undefined
  const span = period[2].startsWith('cent') ? 100 : 1000
  return period[3] === 'bce' ? -ordinal * span : (ordinal - 1) * span + 1
}

export function earliestEvidence(record: HistoricalResearchRecord | undefined): number | undefined {
  const anchors = record?.approximateDates.map(evidenceOrder).filter((value) => value !== undefined)
  return anchors?.length ? Math.min(...anchors) : undefined
}
