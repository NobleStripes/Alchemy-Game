export type Format = 'text' | 'json' | 'markdown'
export type Row = Record<string, string | number | boolean | readonly string[] | null>
type CatalogTables = Record<'ages' | 'ingredientUsage' | 'alternateRecipes' | 'crossAgeRecipes', Row[]>

export interface Findings {
  summary: Record<string, number>
  lists?: Record<string, string[]>
  tables?: CatalogTables
  sections?: Record<string, Row[]>
  warnings?: string[]
  errors?: string[]
}

export interface Report extends Findings {
  schemaVersion: 1
  report: string
  lists: Record<string, string[]>
  warnings: string[]
  errors: string[]
}
