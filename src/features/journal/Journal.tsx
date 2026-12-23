import { BookOpen, FlaskConical, Lightbulb } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CollectionDefinition } from '../../game/domain/types'
import { isCollectionComplete } from '../../game/engine/collectionRules'
import { areGlobalHintsUnlocked } from '../../game/engine/hintRules'
import {
  FAILURES_PER_INSIGHT,
  MAX_INSIGHT_CREDITS,
} from '../../game/engine/insightRules'
import { isElementUnstudied } from '../../game/engine/isElementUnstudied'
import {
  selectAvailableRecipes, selectEraProgress, selectPerformedRecipes,
  selectTerminalElements, selectTemporarilyExhaustedElements,
} from '../../game/state/selectors'
import { pairKey } from '../../game/engine/resolveCombination'
import { useGameStore } from '../../game/state/useGameStore'
import { RecipeHistory } from './RecipeHistory'
import { AgeSummaries } from './AgeSummaries'
import { RecentExperiments } from './RecentExperiments'
import { DiscoveryTrail } from './DiscoveryTrail'
import { ElementIcon } from '../../components/ElementIcon'
import { KnowledgeCard } from '../knowledgeCards/KnowledgeCard'
import { selectKnowledgeCard } from '../knowledgeCards/knowledgeCardSelectors'

interface JournalProps {
  eraId: string
  challengeName: string
  discoveryGoal: number
  landmarkIds: string[]
  onCombinationPrepared?: () => void
  onViewHistory?: (elementId: string, trigger: HTMLButtonElement) => void
}

export function Journal({
  eraId,
  challengeName,
  discoveryGoal,
  landmarkIds,
  onCombinationPrepared,
  onViewHistory,
}: JournalProps) {
  const catalog = useGameStore((state) => state.catalog)
  const { collections, elements, elementsById, elementsByEra, eras, recipesById,
    recipesByIngredient, recipesByResult } = catalog
  const selectElement = useGameStore((state) => state.selectElement)
  const slotsLocked = useGameStore((state) => state.firstSlotLocked && state.secondSlotLocked)
  const [cardPath, setCardPath] = useState<string[]>([])
  const cardTrigger = useRef<HTMLButtonElement>(null)
  const discoveredIds = useGameStore((state) => state.discoveredIds)
  const discoveredRecipeIds = useGameStore(
    (state) => state.discoveredRecipeIds,
  )
  const insightCredits = useGameStore((state) => state.insightCredits)
  const insightFailureProgress = useGameStore(
    (state) => state.insightFailureProgress,
  )
  const revealedHintRecipeIds = useGameStore(
    (state) => state.revealedHintRecipeIds,
  )
  const failedPairKeys = useGameStore((state) => state.failedPairKeys)
  const unlockedEraIds = useGameStore((state) => state.unlockedEraIds)
  const requestHint = useGameStore((state) => state.requestHint)
  const prepareCombination = useGameStore((state) => state.prepareCombination)
  const rewardedCollectionIds = useGameStore((state) => state.rewardedCollectionIds)
  const era = eras.find((candidate) => candidate.id === eraId)
  const [selection, setSelection] = useState<{ id: string, page: string, newUses: boolean } | null>(null)
  const selectedElementId = selection?.page === eraId ? selection.id : null
  const research = useRef<HTMLDetailsElement>(null)
  const newUseIds = useGameStore((state) => state.newUseIds)
  const dismissNewUses = useGameStore((state) => state.dismissNewUses)
  const [formulaSearch, setFormulaSearch] = useState('')

  function inspect(id: string) {
    if (!discoveredIds.includes(id)) return
    setCardPath([])
    setSelection({ id, page: eraId, newUses: newUseIds.includes(id) })
    if (newUseIds.includes(id)) dismissNewUses(id)
    if (research.current) {
      research.current.open = true
      research.current.querySelector('summary')?.focus()
    }
  }

  function prepareButton(inputs: [string, string], requiredEraId?: string) {
    const firstInput = elementsById.get(inputs[0])
    const secondInput = elementsById.get(inputs[1])
    if (!firstInput || !secondInput) return null
    const label = `Prepare ${firstInput.name} + ${secondInput.name}`
    return (
      <button
        type="button"
        className="prepare-button"
        aria-label={label}
        title={label}
        disabled={
          !inputs.every((inputId) => discoveredIds.includes(inputId)) ||
          Boolean(requiredEraId && !unlockedEraIds.includes(requiredEraId))
        }
        onClick={() => {
          if (prepareCombination(...inputs)) onCombinationPrepared?.()
        }}
      >
        <FlaskConical size={16} aria-hidden="true" />
      </button>
    )
  }

  const selectedCandidate = selectedElementId
    ? elementsById.get(selectedElementId)
    : null
  const selectedElement =
    selectedCandidate && discoveredIds.includes(selectedCandidate.id)
      ? selectedCandidate : null
  const terminalIds = useGameStore(selectTerminalElements)
  const exhaustedIds = useGameStore(selectTemporarilyExhaustedElements)
  const performed = useGameStore(selectPerformedRecipes)
  const available = useGameStore(selectAvailableRecipes)
  const relatedRecipes = new Set(selectedElement ? [
    ...(recipesByIngredient.get(selectedElement.id) ?? []),
    ...(recipesByResult.get(selectedElement.id) ?? []),
  ] : [])
  const knownRecipes = performed.filter((recipe) => relatedRecipes.has(recipe))
  const cardId = cardPath.at(-1)
  const card = cardId && selectedElement
    ? selectKnowledgeCard(catalog, cardId, {
        discovered: new Set(discoveredIds),
        performed: new Set(discoveredRecipeIds),
        unlocked: new Set(unlockedEraIds),
        exhausted: exhaustedIds,
        newUses: newUseIds.includes(cardId) || (selection?.id === cardId && selection.newUses),
      })
    : undefined
  const hiddenRecipeCount = relatedRecipes.size - knownRecipes.length
  const failedPartners = selectedElement
    ? elements.filter((element) =>
        failedPairKeys.includes(pairKey(selectedElement.id, element.id)),
      )
    : []
  const openHintRecipes = revealedHintRecipeIds
    .filter((recipeId) => !discoveredRecipeIds.includes(recipeId))
    .map((recipeId) => recipesById.get(recipeId))
    .filter((recipe) => recipe !== undefined)
  const hasAvailableHint = available.some(
    (recipe) =>
      !discoveredRecipeIds.includes(recipe.id) &&
      !revealedHintRecipeIds.includes(recipe.id),
  )

  const discoveredElements = useGameStore(selectEraProgress).get(eraId)?.discovered ?? []
  const availableElements = elementsByEra.get(eraId) ?? []
  const recordedFormulas = performed.filter((recipe) =>
    elementsById.get(recipe.result)?.era === eraId,
  )
  const formulaQuery = formulaSearch.trim().toLocaleLowerCase()
  const matchingFormulas = recordedFormulas.filter((recipe) =>
    [...recipe.inputs, recipe.result].some((id) =>
      elementsById.get(id)?.name.toLocaleLowerCase().includes(formulaQuery),
    ),
  )
  const eraFormulaCount = recordedFormulas.length
  const landmarks = landmarkIds
    .map((elementId) => elementsById.get(elementId))
    .filter((element) => element !== undefined)
  const foundLandmarkCount = landmarkIds.filter((elementId) =>
    discoveredIds.includes(elementId),
  ).length
  const challengeComplete =
    discoveredElements.length >= discoveryGoal &&
    foundLandmarkCount === landmarkIds.length
  const categoryProgress = [
    ['essence', 'Essence'],
    ['matter', 'Matter'],
    ['weather', 'Weather'],
    ['life', 'Life'],
    ['craft', 'Craft'],
    ['society', 'Society'],
    ['knowledge', 'Knowledge'],
    ['transport', 'Transport'],
  ]
    .map(([category, label]) => ({
      category,
      label,
      discovered: discoveredElements.filter(
        (element) => element.category === category,
      ).length,
      total: availableElements.filter(
        (element) => element.category === category,
      ).length,
    }))
    .filter(({ total }) => total > 0)
  const insightsUnlocked = areGlobalHintsUnlocked(
    discoveredIds,
    failedPairKeys,
    elements,
    eras[0],
  )
  const walletPaused =
    insightCredits >= MAX_INSIGHT_CREDITS &&
    insightFailureProgress === FAILURES_PER_INSIGHT - 1

  const optionalLandmarks = collections.filter((collection) => collection.era === eraId && collection.landmarkId)

  function collectionGoal(collection: CollectionDefinition) {
    const foundCount = collection.elementIds.filter((id) => discoveredIds.includes(id)).length
    const rewarded = rewardedCollectionIds.includes(collection.id)
    const complete = isCollectionComplete(collection, discoveredIds)
    return (
      <li key={collection.id} className="collection-goal">
        <strong>{collection.name}</strong>
        <span className="collection-count">{foundCount}/{collection.elementIds.length}</span>
        {collection.landmarkId && (
          <span className="history-indicator">
            {complete ? 'Landmark objective complete' : discoveredIds.includes(collection.landmarkId)
              ? 'Landmark discovered; supporting discoveries remain' : 'Landmark not yet discovered'}
          </span>
        )}
        <span className="collection-reward">
          {rewarded ? '+1 Insight reward earned' : complete ? '+1 Insight on next successful campaign combination' : '+1 Insight on completion'}
        </span>
        {collection.education && (
          <>
            <span className="history-indicator">Optional historical discovery objective</span>
            <p className="detail-desc">{collection.education}</p>
            <p className="detail-desc">Earlier gameplay pages connect these discoveries; they are not universal historical prerequisites. Reading is free and does not affect this reward.</p>
          </>
        )}
        <ul className="collection-members">
          {collection.elementIds.map((id) => (
            <li key={id} data-found={discoveredIds.includes(id)}>
              {discoveredIds.includes(id) ? (
                <>
                  {elementsById.get(id)?.name}
                  {collection.education && elementsById.get(id)?.era !== eraId && (
                    <small className="collection-foundation">
                      Earlier gameplay page: {eras.find((candidate) => candidate.id === elementsById.get(id)?.era)?.name}
                    </small>
                  )}
                </>
              ) : 'Unknown element'}
            </li>
          ))}
        </ul>
      </li>
    )
  }

  return (
    <aside className="journal" aria-labelledby="journal-title">
      <div className="section-heading">
        <div>
          <span className="panel-kicker">Keep exploring</span>
          <h2 id="journal-title" tabIndex={-1}>Discoveries</h2>
        </div>
      </div>

      <section className="hint-panel" aria-labelledby="insight-title">
        <div className="hint-heading">
          <strong id="insight-title">💡 Hints</strong>
          <span>{insightCredits} available</span>
        </div>
        <p className="insight-progress">
          Insight: {insightFailureProgress}/{FAILURES_PER_INSIGHT} unsuccessful
          experiments{walletPaused ? ' · paused while wallet is full' : ''}
        </p>

        {openHintRecipes.length > 0 ? (
          <div className="open-leads">
            <strong>Open leads</strong>
            <ul>
              {openHintRecipes.map((recipe) => {
                const firstInput = elementsById.get(recipe.inputs[0])
                const secondInput = elementsById.get(recipe.inputs[1])
                const resultEraId = elementsById.get(recipe.result)?.era
                const lockedEra = eras.find(
                  (era) => era.id === resultEraId && !unlockedEraIds.includes(era.id),
                )
                if (!firstInput || !secondInput) return null

                return (
                  <li key={recipe.id}>
                    <span>{firstInput.name} + {secondInput.name}</span>
                    {lockedEra && <span className="era-requirement">Requires {lockedEra.name}</span>}
                    {prepareButton(recipe.inputs, resultEraId)}
                  </li>
                )
              })}
            </ul>
          </div>
        ) : insightsUnlocked ? (
          <p className="hint-text">Reveal a promising combination when needed.</p>
        ) : (
          <p className="hint-text hint-locked">
            Insights unlock after Origins or 3 recorded failures.
          </p>
        )}

        <button
          type="button"
          className="hint-button"
          onClick={requestHint}
          disabled={
            !insightsUnlocked || insightCredits === 0 || !hasAvailableHint
          }
        >
          <Lightbulb size={16} aria-hidden="true" />
          {!insightsUnlocked
            ? 'Insights locked'
            : insightCredits === 0
              ? 'No Insights available'
              : 'Reveal lead'}
        </button>
      </section>

      <div className="progress-summary">
        <span><strong>{discoveredElements.length}</strong> discovered</span>
        <span><strong>{eraFormulaCount}</strong> formulas recorded</span>
      </div>
      {era?.education && (
        <details className="guide-section" key={era.id}>
          <summary>About {era.name}</summary>
          <p>{era.dateRange}</p>
          <p>{era.education}</p>
        </details>
      )}
      <section className="challenge-status" aria-label={`${challengeName} challenge`}>
        <strong>{challengeName} challenge</strong>
        <p>
          Catalogue {Math.min(discoveredElements.length, discoveryGoal)}/
          {discoveryGoal} · Landmarks {foundLandmarkCount}/{landmarkIds.length}
        </p>
        <div className="landmark-list">            {landmarks.map((landmark) => (
            <span
              key={landmark.id}
              className="landmark-chip"
              data-found={discoveredIds.includes(landmark.id)}
            >
              <span className="landmark-icon" aria-hidden="true">
                <ElementIcon element={landmark} />
              </span>
              <span>{landmark.name}</span>
            </span>
          ))}
        </div>
        {challengeComplete && (
          <p className="challenge-complete">
            🏆 This page's landmarks are recorded. Continue exploring the Atlas.
          </p>
        )}
      </section>

      <AgeSummaries />
      {newUseIds.length > 0 && (
        <details className="guide-section">
          <summary>New Uses ({newUseIds.length})</summary>
          {newUseIds.map((id) => (
            <button key={id} type="button" className="journal-element-btn" onClick={() => inspect(id)}>
              Inspect {elementsById.get(id)?.name} for new uses
            </button>
          ))}
        </details>
      )}
      {optionalLandmarks.length > 0 && (
        <details className="guide-section" open>
          <summary>Optional landmark track</summary>
          <p className="detail-desc">
            {optionalLandmarks.filter((collection) => isCollectionComplete(collection, discoveredIds)).length}/{optionalLandmarks.length} objectives complete.
            Record each landmark and its supporting discoveries, using any existing recipe route.
            These objectives do not change page completion, earlier achievements or other challenges.
            Each earns the standard one-time collection reward; Mint remains an independent optional branch.
          </p>
          <ul className="collection-goals" aria-label="Optional landmark goals">
            {optionalLandmarks.map(collectionGoal)}
          </ul>
        </details>
      )}

      <details className="guide-section" open>
        <summary>Collections</summary>
        <ul className="collection-goals" aria-label="Collection goals">
          {collections.filter((collection) => collection.era === eraId && !collection.landmarkId).map(collectionGoal)}
        </ul>
        <div className="category-progress" aria-label="Category progress">
          {categoryProgress.map(({ category, label, discovered, total }) => (
            <div
              key={category}
              className="category-progress-row"
              aria-label={`${label}: ${discovered} of ${total}`}
            >
              <span>{label}</span>
              <div aria-hidden="true" className="cat-progress-track">
                <span style={{ width: `${(discovered / total) * 100}%` }} />
              </div>
              <strong>{discovered}/{total}</strong>
            </div>
          ))}
        </div>

        <div className="journal-record-heading">
          <strong>Discovered on this page</strong>
        </div>
        <div className="discovery-grid" aria-label="Discovery record">
          {discoveredElements.map((element) => (
            <button
              key={element.id}
              type="button"
              className="journal-element-btn"
              data-selected={selectedElementId === element.id}
              aria-pressed={selectedElementId === element.id}
              onClick={() => inspect(element.id)}
              aria-label={`Inspect ${element.name}`}
            >
              <span className="journal-el-icon" aria-hidden="true">
                <ElementIcon element={element} />
              </span>
              <span className="journal-el-name">{element.name}</span>
              {isElementUnstudied(element.id, recipesByIngredient.get(element.id) ?? [], discoveredRecipeIds) && (
                <span className="unstudied-tag" aria-hidden="true">Unstudied</span>
              )}
            </button>
          ))}
        </div>
      </details>


      <details className="guide-section formula-archive">
        <summary>Recorded Formulas ({eraFormulaCount})</summary>
        <label className="formula-search-label" htmlFor="formula-search">Search formulas</label>
        <input
          id="formula-search"
          className="formula-search"
          type="search"
          value={formulaSearch}
          onChange={(event) => setFormulaSearch(event.target.value)}
        />
        {recordedFormulas.length === 0 ? (
          <p className="journal-empty">No formulas recorded in this age yet.</p>
        ) : matchingFormulas.length === 0 ? (
          <p className="journal-empty">No matching formulas.</p>
        ) : (
          <ul className="formula-list" aria-label="Recorded formula archive">
            {matchingFormulas.map((recipe) => (
              <li key={recipe.id} className="formula-card archive-formula">
                <strong>
                  {elementsById.get(recipe.inputs[0])?.name} + {elementsById.get(recipe.inputs[1])?.name} → {elementsById.get(recipe.result)?.name}
                </strong>
                {prepareButton(recipe.inputs)}
                <RecipeHistory recipeId={recipe.id} />
              </li>
            ))}
          </ul>
        )}
      </details>

      <RecentExperiments
        prepareButton={prepareButton}
        onViewHistory={onViewHistory}
        onInspect={inspect}
      />

      <details ref={research} className="guide-section research-section" open={Boolean(selectedElement)}>
        <summary>Element research</summary>
        <section className="element-detail" aria-live="polite">
          {selectedElement ? (
            <>
            {!card && <>
            <div className="element-detail-heading">
              <span className="detail-sigil" data-category={selectedElement.category} aria-hidden="true">
                <ElementIcon element={selectedElement} />
              </span>
              <div>
                <h3>{selectedElement.name}</h3>
                <span className="detail-cat-badge">{selectedElement.category}</span>
              </div>
            </div>
            <p className="detail-desc">{selectedElement.description}</p>
            {terminalIds.has(selectedElement.id) ? (
              <p className="element-status">Terminal: no authored recipe uses this element as an ingredient. You can still select it and read its history.</p>
            ) : exhaustedIds.has(selectedElement.id) ? (
              <p className="element-status">Exhausted for now: every outgoing formula in unlocked ages has been performed. Another age may expose new uses.</p>
            ) : null}
            </>}
            <button
              ref={cardTrigger}
              type="button"
              className="journal-element-btn view-history-button"
              aria-expanded={Boolean(card)}
              onClick={() => setCardPath(card ? [] : [selectedElement.id])}
            >
              Knowledge Card
            </button>
            {onViewHistory && !card && (
              <button
                type="button"
                className="journal-element-btn view-history-button"
                aria-label={`View history of ${selectedElement.name}`}
                onClick={(event) => onViewHistory(selectedElement.id, event.currentTarget)}
              >
                <BookOpen size={16} aria-hidden="true" />
                View History
              </button>
            )}

            {card ? (
              <KnowledgeCard
                card={card}
                slotsLocked={slotsLocked}
                onNavigate={(id) => setCardPath([...cardPath, id])}
                onBack={cardPath.length > 1 ? () => setCardPath(cardPath.slice(0, -1)) : undefined}
                trail={(
                  <DiscoveryTrail
                    label="View Discovery Trail"
                    elementId={card.element.id}
                    onCombinationPrepared={onCombinationPrepared}
                    onViewHistory={onViewHistory}
                  />
                )}
                onClose={() => {
                  setCardPath([])
                  cardTrigger.current?.focus()
                }}
                onViewHistory={onViewHistory}
                onUseOnWorktable={(id) => {
                  selectElement(id)
                  onCombinationPrepared?.()
                }}
              />
            ) : <>
            <DiscoveryTrail
              elementId={selectedElement.id}
              onCombinationPrepared={onCombinationPrepared}
              onViewHistory={onViewHistory}
            />
            <h4>Recorded formulas</h4>
            {knownRecipes.length > 0 ? (
              <ul className="formula-list">
                {knownRecipes.map((recipe) => {
                  const firstInput = elementsById.get(recipe.inputs[0])
                  const secondInput = elementsById.get(recipe.inputs[1])
                  const result = elementsById.get(recipe.result)
                  if (!firstInput || !secondInput || !result) return null

                  return (
                    <li key={recipe.id} className="formula-card">
                      <strong>
                        {firstInput.name} + {secondInput.name} → {result.name}
                      </strong>
                      {prepareButton(recipe.inputs)}
                      <p>{recipe.flavor}</p>
                      <RecipeHistory recipeId={recipe.id} />
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="journal-empty">No performed formula touches this entry yet.</p>
            )}

            {hiddenRecipeCount > 0 && (
              <p className="hidden-formulas">
                {hiddenRecipeCount}{' '}
                {hiddenRecipeCount === 1 ? 'formula remains' : 'formulas remain'}{' '}
                undeciphered.
              </p>
            )}

            {failedPartners.length > 0 && (
              <>
                <h4>Tested, no reaction</h4>
                <ul className="failed-partners">
                  {failedPartners.map((partner) => (
                    <li key={partner.id}>
                      <span>{partner.icon || '•'}</span>
                      <span>{partner.name} — no reaction</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            </>}
            </>
          ) : (
            <p className="journal-empty">
              Select an element above to inspect its formulas and experiments.
            </p>
          )}
        </section>
      </details>
    </aside>
  )
}