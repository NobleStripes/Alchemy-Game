import { ElementIcon, ElementImageFigure } from '../../components/ElementIcon'
import type { KnowledgeCardData } from './knowledgeCardTypes'

export function KnowledgeCardHeader({ element, ageName, titleId, onClose, template }: Pick<KnowledgeCardData, 'element' | 'ageName' | 'template'> & {
  titleId: string
  onClose?: () => void
}) {
  return (
    <header>
      <div className="knowledge-card-title">
        <span className="detail-sigil" data-category={element.category} aria-hidden="true"><ElementIcon element={element} /></span>
        <h3 id={titleId}>{element.name}</h3>
        {onClose && <button type="button" autoFocus aria-label="Close knowledge card" onClick={onClose}>Close</button>}
      </div>
      <p>Gameplay age: {ageName} · {element.category}</p>
      {element.image && <details><summary>Image and credit</summary><ElementImageFigure element={element} /></details>}
      <details open={!template}><summary>Gameplay description</summary><p>{element.description}</p></details>
    </header>
  )
}