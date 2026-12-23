import { useLayoutEffect, useRef, useState } from 'react'
import { selectTemporarilyExhaustedElements } from '../../game/state/selectors'
import { useGameStore } from '../../game/state/useGameStore'
import { DiscoveryTrail } from '../journal/DiscoveryTrail'
import { KnowledgeCard } from './KnowledgeCard'
import { selectKnowledgeCard } from './knowledgeCardSelectors'
import './discoveryDialog.css'

interface Props {
  resultId: string
  onClose: () => void
  onHistory?: (id: string) => void
}

export function DiscoveryDialog({ resultId, onClose, onHistory }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [path, setPath] = useState([resultId])
  const id = path.at(-1) ?? resultId
  const catalog = useGameStore((s) => s.catalog)
  const discovered = useGameStore((s) => s.discoveredIds)
  const performed = useGameStore((s) => s.discoveredRecipeIds)
  const unlocked = useGameStore((s) => s.unlockedEraIds)
  const exhausted = useGameStore(selectTemporarilyExhaustedElements)
  const newUses = useGameStore((s) => s.newUseIds.includes(id))
  const locked = useGameStore((s) => s.firstSlotLocked && s.secondSlotLocked)
  const select = useGameStore((s) => s.selectElement)
  const card = selectKnowledgeCard(catalog, id, {
    discovered: new Set(discovered), performed: new Set(performed),
    unlocked: new Set(unlocked), exhausted, newUses,
  })
  const visible = Boolean(card)

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node) return
    if (typeof node.showModal === 'function') node.showModal()
    else node.setAttribute('open', '')
    return () => { node.close?.() }
  }, [visible])

  useLayoutEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0
  }, [id])

  if (!card) return null
  return (
    <dialog className="discovery-dialog" ref={dialog} aria-label={`Knowledge Card: ${card.element.name}`}
      onCancel={(event) => { event.preventDefault(); onClose() }}>
      <KnowledgeCard card={card} onClose={onClose} slotsLocked={locked}
        onNavigate={(next) => setPath([...path, next])}
        onBack={path.length > 1 ? () => setPath(path.slice(0, -1)) : undefined}
        onViewHistory={onHistory}
        onUseOnWorktable={(elementId) => { onClose(); select(elementId) }}
        trail={<DiscoveryTrail label="View Discovery Trail" elementId={id}
          onCombinationPrepared={onClose} onViewHistory={onHistory} />}
      />
    </dialog>
  )
}
