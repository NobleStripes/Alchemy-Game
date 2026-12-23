import { useRef, useState } from 'react'
import { useGameStore } from '../../game/state/useGameStore'
import './discoveryTrail.css'

interface DiscoveryTrailProps {
  elementId: string
  label?: string
  onCombinationPrepared?: () => void
  onViewHistory?: (elementId: string, trigger: HTMLButtonElement) => void
}

const classifications = {
  'material-process': 'Material process',
  'simplified-process': 'Simplified process',
  symbolic: 'Symbolic association',
}

interface TrailNodeProps extends DiscoveryTrailProps {
  ancestors: string[]
  onInspect: (id: string) => void
}

function TrailNode({ elementId, ancestors, onInspect, onCombinationPrepared, onViewHistory }: TrailNodeProps) {
  const { elementsById, recipesByResult, reviewsByRecipeId, researchByElementId, eras } = useGameStore((s) => s.catalog)
  const discovered = useGameStore((s) => s.discoveredIds)
  const performed = useGameStore((s) => s.discoveredRecipeIds)
  const prepare = useGameStore((s) => s.prepareCombination)
  const [expanded, setExpanded] = useState(false)
  const element = elementsById.get(elementId)
  if (!element || !discovered.includes(elementId)) return null

  const root = ancestors.length === 0
  const cycle = ancestors.includes(elementId)
  const routes = recipesByResult.get(elementId) ?? []
  const known = routes.filter((recipe) => performed.includes(recipe.id)
    && recipe.inputs.every((id) => discovered.includes(id) && elementsById.has(id)))
  const grant = eras.find((era) => era.grants.includes(elementId))
  const showRoutes = !cycle && (root || expanded)

  return (
    <div className="trail-node">
      <div className="trail-actions">
        {root || cycle ? <strong>{element.name}</strong> : (
          <button type="button" onClick={() => onInspect(elementId)}>Inspect {element.name}</button>
        )}
        {!root && !cycle && known.length > 0 && (
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Collapse' : 'Expand'} {element.name}
          </button>
        )}
        {onViewHistory && researchByElementId.has(elementId) && (
          <button type="button" onClick={(event) => onViewHistory(elementId, event.currentTarget)}>
            Atlas history: {element.name}
          </button>
        )}
      </div>
      {root && <p>{element.description}</p>}
      {element.starter && <p>Starting essence</p>}
      {grant && <p>Automatically granted in {grant.name}</p>}
      {cycle ? <p>Already on this branch — cycle ends here.</p> : (
        <>
          {!element.starter && !grant && !known.length && <p>No performed route recorded.</p>}
          {routes.length > known.length && <p>Some formulas remain unknown.</p>}
          {showRoutes && known.map((recipe) => {
            const inputs = recipe.inputs.map((id) => elementsById.get(id)!.name).join(' + ')
            const review = reviewsByRecipeId.get(recipe.id)
            return (
              <div className="trail-route" key={recipe.id}>
                <p>Performed formula{review && ` · ${classifications[review.classification]}`}</p>
                <strong>{inputs} → {element.name}</strong>
                <button type="button" onClick={() => {
                  if (prepare(...recipe.inputs)) onCombinationPrepared?.()
                }}>
                  Prepare {inputs}
                </button>
                {[...new Set(recipe.inputs)].map((id) => (
                  <TrailNode key={id} elementId={id} ancestors={[...ancestors, elementId]}
                    onInspect={onInspect} onCombinationPrepared={onCombinationPrepared} onViewHistory={onViewHistory} />
                ))}
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

function TrailExplorer(props: DiscoveryTrailProps) {
  const [path, setPath] = useState<string[]>([])
  const [revision, setRevision] = useState(0)
  const heading = useRef<HTMLParagraphElement>(null)
  const current = path.at(-1) ?? props.elementId

  function navigate(next: string[]) {
    setPath(next)
    heading.current?.focus()
  }

  return (
    <>
      <p ref={heading} tabIndex={-1}>
        Gameplay discovery routes, not a record of which formula came first,
        historical invention order or transmission between societies.
      </p>
      <div className="trail-actions">
        {path.length > 0 && (
          <button type="button" onClick={() => navigate(path.slice(0, -1))}>Back to previous discovery</button>
        )}
        <button type="button" onClick={() => setRevision(revision + 1)}>Collapse all branches</button>
      </div>
      <TrailNode {...props} key={`${current}:${revision}`} elementId={current} ancestors={[]}
        onInspect={(id) => navigate([...path, id])} />
    </>
  )
}

export function DiscoveryTrail(props: DiscoveryTrailProps) {
  const [open, setOpen] = useState(false)
  return (
    <details className="discovery-trail" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{props.label ?? 'How I Discovered This'}</summary>
      {open && <TrailExplorer key={props.elementId} {...props} />}
    </details>
  )
}
