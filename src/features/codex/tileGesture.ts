import type { HTMLAttributes } from 'react'

// Keep the browser in charge of panning and zoom. Some browsers still emit
// a click after a short swipe, even if the finger returns to its start.
export function createTileGesture(): HTMLAttributes<HTMLDivElement> {
  let touch: { id: number, x: number, y: number, blocked: boolean } | undefined

  function track(event: { pointerId: number, clientX: number, clientY: number }) {
    if (touch && event.pointerId === touch.id &&
        Math.hypot(event.clientX - touch.x, event.clientY - touch.y) >= 8) {
      touch.blocked = true
    }
  }

  return {
    onPointerDownCapture(event) {
      if (event.isPrimary) {
        touch = event.pointerType === 'touch'
          ? { id: event.pointerId, x: event.clientX, y: event.clientY, blocked: false }
          : undefined
      } else if (touch) {
        touch.blocked = true
      }
    },
    onPointerMoveCapture: track,
    onPointerUpCapture: track,
    onPointerCancelCapture(event) {
      if (touch?.id === event.pointerId) touch.blocked = true
    },
    onClickCapture(event) {
      // Keyboard and assistive activation have no pointer click count.
      if (touch?.blocked && event.detail > 0) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
  }
}
