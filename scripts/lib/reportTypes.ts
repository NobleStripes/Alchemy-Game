export type Format = 'text' | 'json' | 'markdown'

export interface Findings {
  summary: Record<string, number>
  lists?: Record<string, string[]>
  warnings?: string[]
  errors?: string[]
}

export interface Report extends Required<Findings> {
  schemaVersion: 1
  report: string
}
