import { useEffect, useRef, useState } from 'react'
import type { HistoricalAtlasHandle } from '../features/journal/HistoricalAtlas'
import { useChallengeNavigation } from './useChallengeNavigation'

export type Section = 'play' | 'atlas' | 'challenges'
export type PlayPanel = 'combine' | 'elements' | 'guide'

const panelHeadings = {
  combine: 'worktable-title',
  elements: 'codex-title',
  guide: 'journal-title',
}

export function useSectionNavigation() {
  const [activeSection, setActiveSection] = useState<Section>('play')
  const [activePanel, setActivePanel] = useState<PlayPanel>('combine')
  const previousSection = useRef(activeSection)
  const atlas = useRef<HistoricalAtlasHandle>(null)
  const historyReturnTarget = useRef<HTMLButtonElement | null>(null)
  const challenge = useChallengeNavigation(activeSection === 'challenges')
  const { activeChallenge } = challenge

  useEffect(() => {
    if (previousSection.current === activeSection) return
    previousSection.current = activeSection
    if (activeSection === 'challenges') {
      if (!activeChallenge) document.getElementById('challenges-title')?.focus()
    } else if (activeSection === 'atlas') {
      document.getElementById(historyReturnTarget.current ? 'atlas-history-title' : 'atlas-title')?.focus()
    } else if (historyReturnTarget.current) {
      historyReturnTarget.current.focus()
      historyReturnTarget.current = null
    } else {
      document.getElementById(panelHeadings[activePanel])?.focus()
    }
  }, [activeSection, activePanel, activeChallenge])

  function viewHistory(elementId: string, trigger: HTMLButtonElement) {
    historyReturnTarget.current = trigger
    atlas.current?.openEntry(elementId)
    setActiveSection('atlas')
  }

  return { activeSection, setActiveSection, activePanel, setActivePanel, atlas, viewHistory, challenge }
}
