import { DndContext, DragOverlay } from '@dnd-kit/core'
import { ElementIcon } from '../../components/ElementIcon'
import { MobilePlayNavigation, type MobilePlayNavigationProps } from '../../components/MobilePlayNavigation'
import type { EraDefinition } from '../../game/domain/types'
import { useWorktableDrag } from '../../hooks/useWorktableDrag'
import { Codex } from '../codex/Codex'
import { Journal } from '../journal/Journal'
import { Worktable } from '../worktable/Worktable'

interface PlayWorkspaceProps extends MobilePlayNavigationProps {
  era: EraDefinition
  onViewHistory: (elementId: string, trigger: HTMLButtonElement) => void
}

export function PlayWorkspace({ era, activePanel, onPanelChange, onViewHistory }: PlayWorkspaceProps) {
  const { draggedElement, dragHandlers } = useWorktableDrag()
  const showCombine = () => onPanelChange('combine')

  return (
    <div className="play-workspace">
      <DndContext {...dragHandlers}>
        <div className="game-layout" data-active-panel={activePanel}>
          <Codex onElementSelected={showCombine} />
          <Worktable onViewHistory={onViewHistory} />
          <Journal
            eraId={era.id}
            challengeName={era.name}
            discoveryGoal={era.discoveryGoal}
            landmarkIds={era.landmarkIds}
            onCombinationPrepared={showCombine}
            onViewHistory={onViewHistory}
          />
        </div>
        <DragOverlay dropAnimation={null}>
          {draggedElement && (
            <div className="element-tile drag-preview" data-category={draggedElement.category} aria-hidden="true">
              <span className="element-sigil" aria-hidden="true"><ElementIcon element={draggedElement} /></span>
              <span className="element-copy"><strong>{draggedElement.name}</strong></span>
            </div>
          )}
        </DragOverlay>
      </DndContext>
      <MobilePlayNavigation activePanel={activePanel} onPanelChange={onPanelChange} />
    </div>
  )
}
