import type { CardStatement, HistoricalResearchRecord, HistoricalResearchSource, KnowledgeCardContent } from '../../game/content/schema'
import type { ElementDefinition, RecipeDefinition } from '../../game/domain/types'

export interface KnowledgeCardData {
  element: ElementDefinition
  ageName: string
  template: KnowledgeCardContent['template'] | undefined
  overview: CardStatement | undefined
  highlights: readonly CardStatement[]
  process: readonly CardStatement[]
  significance: CardStatement | undefined
  curiosity: CardStatement | undefined
  uncertainty: readonly CardStatement[]
  history: HistoricalResearchRecord | undefined
  relatedDiscoveries: HistoricalResearchRecord['relatedDiscoveries']
  applications: readonly RecipeDefinition[]
  progress?: {
    total: number
    available: number
    waiting: number
    future: number
    terminal: boolean
    exhausted: boolean
    newUses: boolean
  }
  elementsById: ReadonlyMap<string, ElementDefinition>
  sourcesById: ReadonlyMap<string, HistoricalResearchSource>
}