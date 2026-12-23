const key = 'unwritten-atlas-first-mix-v1'

export function offerFirstMix() {
  try {
    return localStorage.getItem(key) === null
  } catch {
    return true
  }
}

export function dismissFirstMix() {
  try {
    localStorage.setItem(key, 'done')
  } catch {
    // The component still remembers dismissal for this session.
  }
}

export function firstMixStep(first: string | null, second: string | null, success: string | undefined) {
  if (success) return {
    title: 'Discovery complete',
    text: `You made ${success}! Find it in Elements, read its story in Atlas, or open Guide for your next lead.`,
  }
  if (first && second) return {
    title: '3 of 3 · Mix the pair',
    text: 'Choose Mix it! If the pair gives no result, clear the table and try Fire with Water.',
  }
  const one = first ?? second
  if (one) return {
    title: '2 of 3 · Add a partner',
    text: one === 'ember' || one === 'tide'
      ? `Return to Elements and choose ${one === 'ember' ? 'Water' : 'Fire'} for the other slot.`
      : 'Choose a second ingredient from Elements, or clear the table to try Fire and Water.',
  }
  return {
    title: '1 of 3 · Your first experiment',
    text: 'Choose Fire from Elements. On a phone, tap Elements below, then tap Fire to return here.',
  }
}
