import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { useState } from 'react'
import { useGameStore } from '../game/state/useGameStore'

export function useWorktableDrag() {
  const [draggedElementId, setDraggedElementId] = useState<string | null>(null)
  const elementsById = useGameStore((state) => state.catalog.elementsById)
  const placeElement = useGameStore((state) => state.placeElement)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )

  function onDragStart({ active }: DragStartEvent) {
    setDraggedElementId(String(active.id).replace('element/', ''))
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setDraggedElementId(null)
    if (over?.id === 'slot-first' || over?.id === 'slot-second') {
      placeElement(over.id === 'slot-first' ? 'first' : 'second', String(active.id).replace('element/', ''))
    }
  }

  return {
    draggedElement: draggedElementId ? elementsById.get(draggedElementId) : undefined,
    dragHandlers: { sensors, onDragStart, onDragEnd, onDragCancel: () => setDraggedElementId(null) },
  }
}
