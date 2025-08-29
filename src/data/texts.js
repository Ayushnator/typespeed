export const EASY_TEXTS = [
  'Practice makes progress.',
  'Type fast, stay calm.',
  'Focus on accuracy first.',
  'Small steps every day.',
  'Keep your hands relaxed.'
]

export const MEDIUM_TEXTS = [
  'Speed grows when precision is your priority and rhythm is steady.',
  'Typing is a mindful craft where calm breathing guides each keystroke.',
  'Consistency beats bursts of speed when building lasting skill.'
]

export const HARD_TEXTS = [
  'Discipline is choosing what you want most over what you want now.',
  'Clarity emerges when distractions are deliberately dismissed and focus deepens.',
  'Mastery arrives quietly, after countless deliberate, boring repetitions.'
]

export function getRandomText(difficulty) {
  const pool = difficulty === 'hard' ? HARD_TEXTS : difficulty === 'medium' ? MEDIUM_TEXTS : EASY_TEXTS
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getDailyText(difficulty) {
  const dateKey = new Date().toISOString().slice(0, 10)
  const pool = difficulty === 'hard' ? HARD_TEXTS : difficulty === 'medium' ? MEDIUM_TEXTS : EASY_TEXTS
  // Simple deterministic pick based on date
  const idx = [...dateKey].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % pool.length
  return pool[idx]
}

