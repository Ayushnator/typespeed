export function calculateWpm(totalTypedChars, elapsedSeconds) {
  if (elapsedSeconds <= 0) return 0
  const words = totalTypedChars / 5
  return Math.round((words / (elapsedSeconds / 60)) || 0)
}

export function calculateAccuracy(correctChars, totalTypedChars) {
  if (totalTypedChars === 0) return 100
  return Math.max(0, Math.min(100, Math.round((correctChars / totalTypedChars) * 100)))
}

export function splitTextToChars(text) {
  return text.split('')
}

export function generateQuoteForPerformance({ wpm, accuracy }) {
  if (wpm >= 80 && accuracy >= 95) return 'Speed is good, but accuracy wins battles.'
  if (wpm >= 60 && accuracy >= 90) return 'Calm hands, clear mind, steady wins.'
  if (wpm >= 40 && accuracy >= 85) return 'Consistency builds speed over time.'
  return 'Every keystroke is a step forward. Keep going.'
}

