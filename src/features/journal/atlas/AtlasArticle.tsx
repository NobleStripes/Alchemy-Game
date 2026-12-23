import type { Ref } from 'react'
import { ElementImageFigure } from '../../../components/ElementIcon'
import type { ElementDefinition } from '../../../game/domain/types'
import type { HistoricalResearchRecord } from '../../../game/content/research'
import { useGameStore } from '../../../game/state/useGameStore'
import { AtlasBibliography } from './AtlasBibliography'
import { AtlasChronology } from './AtlasChronology'
import { AtlasEvidence } from './AtlasEvidence'
import { AtlasRelatedDiscoveries } from './AtlasRelatedDiscoveries'
import { placementLabels } from './atlasLabels'
import { entrySources } from './atlasSearch'
import { MethodsGlossary } from './MethodsGlossary'

function ResearchEntry({
  record, discovered, onSelect,
}: {
  record: HistoricalResearchRecord
  discovered: ReadonlySet<string>
  onSelect: (elementId: string) => void
}) {
  const catalog = useGameStore((state) => state.catalog)
  const sources = entrySources(record, discovered, catalog)
  const isHistoricalModel = record.agePlacement.status === 'historical-model'

  function citations(sourceIds: string[]) {
    return sourceIds.map((id) => {
      const number = sources.findIndex((source) => source.id === id) + 1
      return (
        <a key={id} href={`#history-source-${id}`} aria-label={`Reference ${number}`}
          onClick={() => {
            const references = document.querySelector<HTMLDetailsElement>('#article-references')
            if (references) references.open = true
          }}>
          {' '}[{number}]
        </a>
      )
    })
  }

  function passage(entry: HistoricalResearchRecord['historicalOverview']) {
    return <p>{entry.text}{citations(entry.sourceIds)}</p>
  }

  return (
    <>
      {isHistoricalModel && (
        <p><span className="history-indicator">{placementLabels[record.agePlacement.status]}</span></p>
      )}
      <h4>Historical overview</h4>
      {passage(record.historicalOverview)}
      <AtlasChronology record={record} citations={citations} headingId="article-chronology" />
      <h4>{isHistoricalModel ? 'Concept and use' : 'Manufacture and use'}</h4>
      {passage(record.manufactureOrUse)}
      <h4>Why it mattered</h4>
      {passage(record.historicalSignificance)}
      <AtlasEvidence record={record} passage={passage} headingId="article-evidence" />
      <details open className="article-secondary">
        <summary><h4>Gameplay interpretation</h4></summary>
        <span className="history-indicator">Symbolic combinations: gameplay abstractions</span>
        <p>These notes are not recipe hints or historical manufacturing instructions.</p>
        {!isHistoricalModel && <span className="history-indicator">{placementLabels[record.agePlacement.status]}</span>}
        <p>{record.agePlacement.text}{citations(record.agePlacement.sourceIds)}</p>
        <ul>{record.gameplaySimplifications.map((text) => <li key={text}>{text}</li>)}</ul>
      </details>
      <h4>Historical uncertainty</h4>
      <ul>{record.historicalUncertainty.map((text) => <li key={text}>{text}</li>)}</ul>
      <details className="article-secondary">
        <summary>How to read uncertainty</summary>
        <p>Not finding evidence is not proof of absence. A missing trace weighs against a claim only if
          we would expect it to survive and a suitable search would likely have found it.</p>
        <p>Decay, excavation choices and uneven coverage can make one place or period look better documented than another.
          The earliest surviving example need not be the first invention.</p>
        <p>Dates can disagree because they refer to different things: a deposit, the material in it or a later repair.
          Compare the dated samples and uncertainties before choosing between interpretations.</p>
        <p>Invention, transmission and widespread adoption are different events. Similar finds alone do not
          establish contact or independent invention.</p>
      </details>
      <MethodsGlossary elementId={record.elementId} />
      <AtlasRelatedDiscoveries record={record} discovered={discovered} citations={citations} onSelect={onSelect} />
      <AtlasBibliography sources={sources} />
    </>
  )
}

export function AtlasArticle({ selected, discovered, headingRef, onSelect }: {
  selected: ElementDefinition
  discovered: ReadonlySet<string>
  headingRef: Ref<HTMLHeadingElement>
  onSelect: (elementId: string) => void
}) {
  const { eras, researchByElementId } = useGameStore((state) => state.catalog)
  const readHistoricalElementIds = useGameStore((state) => state.readHistoricalElementIds)
  const toggleHistoricalRead = useGameStore((state) => state.toggleHistoricalRead)
  const record = researchByElementId.get(selected.id)
  return (
    <article className="element-detail history-entry" aria-labelledby="atlas-history-title">
      <h3 id="atlas-history-title" tabIndex={-1} ref={headingRef}>{selected.name}</h3>
      <p className="detail-cat-badge">
        {eras.find((era) => era.id === selected.era)?.name} · {selected.category}
      </p>
      <ElementImageFigure element={selected} />
      <details className="guide-section" key={selected.id}>
        <summary>About gameplay ages</summary>
        <p>
          Origins is an undated prologue inspired by ancient Greek elemental philosophy,
          not a claim that this philosophy preceded prehistoric humanity.
        </p>
        <p>
          The Three-Age System reflects particular archaeological traditions, not one worldwide sequence.
          Boundaries vary geographically; first appearance and widespread adoption are different.
          Classical Antiquity is an overlapping Mediterranean chapter, not a universal next stage.
          Its approximate gameplay frame is 800 BCE–500 CE, not a date for every discovery or region.
        </p>
      </details>
      {record ? (
        <>
          <button
            type="button"
            className="journal-element-btn history-read-control"
            onClick={() => toggleHistoricalRead(selected.id)}
          >
            Mark {selected.name} as {readHistoricalElementIds.includes(selected.id) ? 'unread' : 'read'}
          </button>
          <p className="detail-desc">A personal reading marker, not a knowledge test. It costs no Insight and earns no reward.</p>
          <ResearchEntry key={selected.id} record={record} discovered={discovered} onSelect={onSelect} />
        </>
      ) : (
        <>
          <h4>Historical notes not yet researched</h4>
          <p>No verified historical record is available for this discovery yet. No historical date is assigned here.</p>
          <h4>Atlas description (gameplay, not verified history)</h4>
          <p>{selected.description}</p>
          <span className="history-indicator">Symbolic combinations: gameplay abstractions</span>
        </>
      )}
    </article>
  )
}
