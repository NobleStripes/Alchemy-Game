const fs = require('fs')
const source = fs.readFileSync('src/App.tsx', 'utf8').split(/\r?\n/)
const lines = (first,last,indent=0) => source.slice(first-1,last).map(line=>line.slice(indent)).join('\n')
if (!lines(131,131).includes('game-header') || !lines(319,319).includes('atlas-section')) throw Error('Unexpected source')
fs.mkdirSync('src/features/play',{recursive:true})
fs.writeFileSync('src/components/AppHeader.tsx',`import { FlaskConical, RotateCcw, Settings, Trophy, Volume2, VolumeX } from 'lucide-react'
import { selectDiscoveredElements, selectUnlockedEras } from '../game/state/selectors'
import { useGameStore } from '../game/state/useGameStore'
import { SectionNavigation, type SectionNavigationProps } from './SectionNavigation'

interface AppHeaderProps extends SectionNavigationProps {
  eraId: string
  hasActiveChallenge: boolean
  onOpenSettings: () => void
}

export function AppHeader({ activeSection, onSectionChange, eraId, hasActiveChallenge, onOpenSettings }: AppHeaderProps) {
  const { elements, eras } = useGameStore((state) => state.catalog)
${lines(85,86)}
${lines(88,88)}
${lines(90,92)}
${lines(99,99)}

${lines(111,115)}

  return (
${lines(131,140,2)}

      <SectionNavigation activeSection={activeSection} onSectionChange={onSectionChange} />

${lines(183,244,2).replaceAll('era.id','eraId').replace('() => setSettingsOpen(true)','onOpenSettings').replace('Boolean(activeChallenge)','hasActiveChallenge')}
  )
}
`)
fs.writeFileSync('src/features/play/PlayWorkspace.tsx',`import { DndContext, DragOverlay } from '@dnd-kit/core'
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
${lines(263,283,4).replaceAll("() => setActivePanel('combine')",'showCombine').replace('{viewHistory}','{onViewHistory}')}
      <MobilePlayNavigation activePanel={activePanel} onPanelChange={onPanelChange} />
    </div>
  )
}
`)
fs.writeFileSync('src/App.tsx',`import { useEffect, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { ChallengeHub } from './features/challenges/ChallengeHub'
import { ChallengeRun } from './features/challenges/ChallengeRun'
import { HistoricalAtlas } from './features/journal/HistoricalAtlas'
import { PlayWorkspace } from './features/play/PlayWorkspace'
import { Settings as SettingsDialog } from './features/settings/Settings'
import { useGameStore } from './game/state/useGameStore'
import { useSectionNavigation } from './hooks/useSectionNavigation'
import './Simple.css'

function App() {
  const { activeSection, setActiveSection, activePanel, setActivePanel, atlas, viewHistory, challenge } = useSectionNavigation()
  const { activeChallenge, challengeSurface, launchChallenge, exitChallenge } = challenge
  const [settingsOpen, setSettingsOpen] = useState(false)
  const persistenceError = useGameStore((state) => state.persistenceError)
  const eras = useGameStore((state) => state.catalog.eras)
  const activeEraId = useGameStore((state) => state.activeEraId)
${lines(98,98)}
  useEffect(() => useGameStore.connectProgress(), [])

${lines(129,130)}
      <AppHeader
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        eraId={era.id}
        hasActiveChallenge={activeChallenge !== null}
        onOpenSettings={() => setSettingsOpen(true)}
      />
${lines(245,255)}
        <PlayWorkspace
          era={era}
          activePanel={activePanel}
          onPanelChange={setActivePanel}
          onViewHistory={viewHistory}
        />
${lines(318,336).replace('() => setActiveChallenge(null)','exitChallenge')}
`)
