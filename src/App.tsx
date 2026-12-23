import { useEffect, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { ChallengeHub } from './features/challenges/ChallengeHub'
import { ChallengeRun } from './features/challenges/ChallengeRun'
import { HistoricalAtlas } from './features/journal/HistoricalAtlas'
import { PlayWorkspace } from './features/play/PlayWorkspace'
import { Settings as SettingsDialog } from './features/settings/Settings'
import { useGameStore } from './game/state/useGameStore'
import { useSectionNavigation } from './hooks/useSectionNavigation'
import './styles/index.css'

function App() {
  const { activeSection, setActiveSection, activePanel, setActivePanel, atlas, viewHistory, challenge } = useSectionNavigation()
  const { activeChallenge, challengeSurface, launchChallenge, exitChallenge } = challenge
  const [settingsOpen, setSettingsOpen] = useState(false)
  const persistenceError = useGameStore((state) => state.persistenceError)
  const eras = useGameStore((state) => state.catalog.eras)
  const activeEraId = useGameStore((state) => state.activeEraId)
  const era = eras.find((candidate) => candidate.id === activeEraId) ?? eras[0]
  useEffect(() => useGameStore.connectProgress(), [])

  return (
    <div className="game-shell" data-active-section={activeSection} data-challenge-active={Boolean(activeChallenge)}>
      <AppHeader
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        eraId={era.id}
        hasActiveChallenge={activeChallenge !== null}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {persistenceError && activeSection !== 'atlas' && <p className="persistence-error" role="alert">{persistenceError}</p>}
      {settingsOpen && (
        <SettingsDialog
          onClose={() => setSettingsOpen(false)}
          hasActiveChallenge={activeChallenge !== null}
        />
      )}

      {/* Keep sections mounted so navigation preserves campaign, reading and unfinished runs. */}
      <main id="play-section" className="play-section" aria-label="Play" hidden={activeSection !== 'play'}>
        <PlayWorkspace
          era={era}
          activePanel={activePanel}
          onPanelChange={setActivePanel}
          onViewHistory={viewHistory}
        />
      </main>
      <main id="atlas-section" className="atlas-page" aria-label="Atlas" hidden={activeSection !== 'atlas'}>
        <HistoricalAtlas ref={atlas} />
      </main>
      <main id="challenges-section" className="challenges-page" aria-label="Challenges" hidden={activeSection !== 'challenges'}>
        <div hidden={Boolean(activeChallenge)}>
          <ChallengeHub onChallengeSelected={launchChallenge} />
        </div>
        {activeChallenge && (
          <div className="challenge-surface" ref={challengeSurface}>
            <ChallengeRun key={activeChallenge.id} challenge={activeChallenge} onExit={exitChallenge} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
