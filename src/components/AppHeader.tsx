import { FlaskConical, RotateCcw, Settings, Trophy, Volume2, VolumeX } from 'lucide-react'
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
  const discoveredCount = useGameStore((state) => selectDiscoveredElements(state).length)
  const unlockedEras = useGameStore(selectUnlockedEras)
  const setActiveEra = useGameStore((state) => state.setActiveEra)
  const resetProgress = useGameStore((state) => state.resetProgress)
  const soundEnabled = useGameStore((state) => state.soundEnabled)
  const toggleSound = useGameStore((state) => state.toggleSound)
  const progress = Math.round((discoveredCount / elements.length) * 100)

  function handleReset() {
    if (window.confirm('Return the journal to its first four essences? This permanently clears all progress, including disabled regional discoveries and achievements.')) {
      resetProgress()
    }
  }

  return (
    <header className="game-header">
      <div className="header-brand">
        <span className="brand-mark" aria-hidden="true">
          <FlaskConical className="brand-icon" size={22} />
        </span>
        <span className="brand-copy">
          <small>Mix Lab</small>
          <strong className="app-name">The Unwritten Atlas</strong>
        </span>
      </div>

      <SectionNavigation activeSection={activeSection} onSectionChange={onSectionChange} />

      <nav className="era-switcher" aria-label="Play ages" hidden={activeSection !== 'play'}>
        {eras.map((candidate) => {
          const isUnlocked = unlockedEras.includes(candidate)
          return (
            <button
              key={candidate.id}
              type="button"
              data-active={candidate.id === eraId}
              aria-current={candidate.id === eraId ? 'page' : undefined}
              title={candidate.subtitle}
              disabled={!isUnlocked}
              onClick={() => setActiveEra(candidate.id)}
            >
              {candidate.name}
              {candidate.dateRange && (
                <small className="era-date-range">{candidate.dateRange}</small>
              )}
            </button>
          )
        })}
      </nav>

      <div className="header-progress" aria-label={`${progress}% discovered`}>
        <Trophy size={17} aria-hidden="true" />
        <span className="progress-label">
          <strong>{discoveredCount}</strong> / {elements.length}
        </span>
        <div className="progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="icon-button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Settings"
        >
          <Settings size={18} />
        </button>
        <button
          type="button"
          className="icon-button sound-btn"
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <button
          type="button"
          className="icon-button reset-btn"
          disabled={hasActiveChallenge}
          onClick={handleReset}
          aria-label="Reset journal"
          title="Reset journal"
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </header>
  )
}
