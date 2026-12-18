import { BookOpen, Layers3, Sparkles } from 'lucide-react'
import type { PlayPanel } from '../hooks/useSectionNavigation'

const panels = [
  { id: 'combine', label: 'Combine', Icon: Sparkles },
  { id: 'elements', label: 'Elements', Icon: Layers3 },
  { id: 'guide', label: 'Guide', Icon: BookOpen },
] as const

export interface MobilePlayNavigationProps {
  activePanel: PlayPanel
  onPanelChange: (panel: PlayPanel) => void
}

export function MobilePlayNavigation({ activePanel, onPanelChange }: MobilePlayNavigationProps) {
  return (
    <nav className="mobile-panel-nav" aria-label="Game panels">
      {panels.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={`Show ${label} panel`}
          data-active={activePanel === id}
          aria-pressed={activePanel === id}
          onClick={() => onPanelChange(id)}
        >
          <Icon size={18} aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  )
}
