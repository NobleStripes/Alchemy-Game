import { BookOpen, FlaskConical, Trophy } from 'lucide-react'
import { useGameStore } from '../game/state/useGameStore'
import type { Section } from '../hooks/useSectionNavigation'

const sections = [
  { id: 'play', label: 'Play', Icon: FlaskConical },
  { id: 'atlas', label: 'Atlas', Icon: BookOpen },
  { id: 'challenges', label: 'Challenges', Icon: Trophy },
] as const

export interface SectionNavigationProps {
  activeSection: Section
  onSectionChange: (section: Section) => void
}

export function SectionNavigation({ activeSection, onSectionChange }: SectionNavigationProps) {
  const count = useGameStore((state) => state.catalog.challenges.length)
  return (
    <nav className="section-nav" aria-label="Main navigation">
      {sections.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-controls={`${id}-section`}
          aria-describedby={`${id}-navigation-help`}
          aria-pressed={activeSection === id}
          data-active={activeSection === id}
          onClick={() => onSectionChange(id)}
        >
          <Icon size={18} aria-hidden="true" />
          {label}
        </button>
      ))}
      <span id="play-navigation-help" className="sr-only">Gameplay: Elements, Combine, and Guide.</span>
      <span id="atlas-navigation-help" className="sr-only">Historical Encyclopedia for discovered entries. Reading is free.</span>
      <span id="challenges-navigation-help" className="sr-only">
        {count === 12 ? 'Rainmaker and eleven isolated Learning Labs.' : `${count} isolated challenges.`}
      </span>
    </nav>
  )
}
