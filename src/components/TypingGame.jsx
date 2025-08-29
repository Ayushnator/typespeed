import { useEffect, useMemo, useRef, useState } from 'react'
import { calculateAccuracy, calculateWpm, splitTextToChars, generateQuoteForPerformance } from '../utils/metrics'
import { getRandomText, getDailyText } from '../data/texts'
import { generateWordsText } from '../data/words'

export default function TypingGame({ initialDuration, initialOptions, fixedText, playerName, multiplayer = false, onFinish }) {
  const [difficulty, setDifficulty] = useState('easy')
  const [zenMode, setZenMode] = useState(initialOptions?.zenMode || false)
  const [punctuationOff, setPunctuationOff] = useState(initialOptions?.punctuationOff || false)
  const [wordsOnly, setWordsOnly] = useState(initialOptions?.wordsOnly || false)
  const [duration, setDuration] = useState(initialDuration || 60) // 60/180/300
  const [darkMode, setDarkMode] = useState(false)
  const [dailyChallenge, setDailyChallenge] = useState(false)
  const [seconds, setSeconds] = useState(initialDuration || 60)
  const [isRunning, setIsRunning] = useState(false)
  const [text, setText] = useState(fixedText || '')
  const [typed, setTyped] = useState('')
  const [streak, setStreak] = useState(0)
  const [bonusTime, setBonusTime] = useState(0)

  const inputRef = useRef(null)
  const startTimeRef = useRef(null)
  const timerRef = useRef(null)
  const ghostRunRef = useRef(null) // best run timestamps for ghost cursor

  const targetChars = useMemo(() => splitTextToChars(text), [text])
  const typedChars = useMemo(() => splitTextToChars(typed), [typed])

  const correctChars = useMemo(() => {
    let correct = 0
    for (let i = 0; i < typedChars.length; i++) {
      if (typedChars[i] === targetChars[i]) correct++
    }
    return correct
  }, [typedChars, targetChars])

  const totalTypedChars = typed.length
  const elapsedSeconds = useMemo(() => {
    if (!startTimeRef.current) return 0
    return (Date.now() - startTimeRef.current) / 1000
  }, [typed, isRunning])

  const wpm = calculateWpm(totalTypedChars, Math.max(elapsedSeconds, 1))
  const accuracy = calculateAccuracy(correctChars, totalTypedChars)

  useEffect(() => {
    if (initialDuration) setDuration(initialDuration)
    if (initialOptions?.zenMode !== undefined) setZenMode(Boolean(initialOptions.zenMode))
    if (initialOptions?.punctuationOff !== undefined) setPunctuationOff(Boolean(initialOptions.punctuationOff))
    if (initialOptions?.wordsOnly !== undefined) setWordsOnly(Boolean(initialOptions.wordsOnly))
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode, initialDuration, initialOptions])

  useEffect(() => {
    let chosen = fixedText || (dailyChallenge ? getDailyText(difficulty) : getRandomText(difficulty))
    if (wordsOnly) {
      const wordCount = difficulty === 'hard' ? 80 : difficulty === 'medium' ? 60 : 40
      chosen = generateWordsText(wordCount)
    }
    if (punctuationOff) {
      chosen = chosen.replace(/[.,/#!$%\^&*;:{}=\-_`~()]/g, '')
    }
    setText(chosen)
    setTyped('')
    setSeconds(duration)
    setBonusTime(0)
    setStreak(0)
    setIsRunning(false)
    clearInterval(timerRef.current)
  }, [difficulty, dailyChallenge, punctuationOff, wordsOnly, duration, fixedText])

  function startGame() {
    setTyped('')
    setStreak(0)
    setBonusTime(0)
    setIsRunning(true)
    startTimeRef.current = Date.now()
    if (!zenMode) {
      setSeconds(duration)
      clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          const next = s - 1
          return next <= 0 ? 0 : next
        })
      }, 1000)
    }
    // Prepare ghost capture
    ghostRunRef.current = []
    focusInput()
  }

  // Keep input focused when game is running
  useEffect(() => {
    if (isRunning) {
      focusInput()
    }
  }, [isRunning, zenMode, difficulty])

  function endGame() {
    setIsRunning(false)
    clearInterval(timerRef.current)
    // Save ghost if best
    const bestWpm = Number(localStorage.getItem('best_wpm') || 0)
    if (wpm > bestWpm) {
      localStorage.setItem('best_wpm', String(wpm))
      localStorage.setItem('best_accuracy', String(accuracy))
      localStorage.setItem('best_ghost', JSON.stringify(ghostRunRef.current))
      localStorage.setItem('best_text', text)
    }
    if (onFinish) {
      const timeUsedVal = Math.round(zenMode ? elapsedSeconds : duration - seconds)
      onFinish({ playerName: playerName || 'Player', wpm, accuracy, totalTyped: totalTypedChars, timeUsed: timeUsedVal })
    }
  }

  function focusInput() {
    inputRef.current?.focus()
  }

  // Start on first keypress and keep focus
  useEffect(() => {
    function handleKeydown() {
      if (!isRunning) {
        startGame()
      } else {
        focusInput()
      }
    }
    window.addEventListener('keydown', handleKeydown)
    return () => window.removeEventListener('keydown', handleKeydown)
  }, [isRunning, zenMode, difficulty])

  function onChange(e) {
    if (!isRunning) return
    const value = e.target.value
    setTyped(value)
    // streak and power-up bonus
    const lastIndex = value.length - 1
    if (value[lastIndex] && value[lastIndex] === targetChars[lastIndex]) {
      setStreak((s) => {
        const next = s + 1
        if (!zenMode && next > 0 && next % 20 === 0) {
          // +2 seconds per streak of 20
          setBonusTime((b) => b + 2)
          setSeconds((sec) => sec + 2)
        }
        return next
      })
    } else {
      setStreak(0)
    }
    // capture ghost event
    if (isRunning) {
      const t = Date.now() - startTimeRef.current
      ghostRunRef.current.push({ t, index: value.length - 1 })
    }
    // Auto end when finished text in zen off
    if (!zenMode && value.length >= targetChars.length) {
      endGame()
    }
  }

  useEffect(() => {
    if (!zenMode && isRunning && seconds === 0) {
      endGame()
    }
  }, [seconds, isRunning, zenMode])

  function restart() {
    setTyped('')
    setStreak(0)
    setBonusTime(0)
    setIsRunning(false)
    clearInterval(timerRef.current)
  }

  const showResults = !isRunning && (typed.length > 0 || (!zenMode && seconds === 0))

  // Ghost mode playback
  const [showGhost, setShowGhost] = useState(false)
  const ghost = useMemo(() => {
    try {
      const bestText = localStorage.getItem('best_text')
      if (bestText !== text) return null
      const data = localStorage.getItem('best_ghost')
      return data ? JSON.parse(data) : null
    } catch (e) {
      return null
    }
  }, [text])

  const ghostCursorIndex = useGhostCursor(showGhost ? ghost : null, isRunning)

  const timeUsed = zenMode ? elapsedSeconds : duration - seconds
  const finalQuote = generateQuoteForPerformance({ wpm, accuracy })

  return (
    <div className={`game ${darkMode ? 'dark' : 'light'}`}>
      <Controls
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        zenMode={zenMode}
        setZenMode={setZenMode}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        dailyChallenge={dailyChallenge}
        setDailyChallenge={setDailyChallenge}
        punctuationOff={punctuationOff}
        setPunctuationOff={setPunctuationOff}
        wordsOnly={wordsOnly}
        setWordsOnly={setWordsOnly}
        duration={duration}
        setDuration={setDuration}
        onStart={startGame}
        onRestart={restart}
        isRunning={isRunning}
      />

      <Metrics
        seconds={seconds + bonusTime}
        duration={duration}
        isRunning={isRunning}
        zenMode={zenMode}
        wpm={wpm}
        accuracy={accuracy}
        totalTyped={totalTypedChars}
      />

      <TypingArea
        targetChars={targetChars}
        typedChars={typedChars}
        cursorIndex={typed.length}
        ghostCursorIndex={ghostCursorIndex}
        onChange={onChange}
        value={typed}
        inputRef={inputRef}
        focusInput={focusInput}
        disabled={!isRunning}
      />

      {showResults && (
        <Summary wpm={wpm} accuracy={accuracy} totalTyped={totalTypedChars} timeUsed={Math.round(timeUsed)} quote={finalQuote} multiplayer={multiplayer} />
      )}

      {ghost && (
        <div className="ghost-toggle">
          <label>
            <input type="checkbox" checked={showGhost} onChange={(e) => setShowGhost(e.target.checked)} /> Ghost Mode
          </label>
        </div>
      )}
    </div>
  )
}

function Controls({ difficulty, setDifficulty, zenMode, setZenMode, darkMode, setDarkMode, dailyChallenge, setDailyChallenge, punctuationOff, setPunctuationOff, wordsOnly, setWordsOnly, duration, setDuration, onStart, onRestart, isRunning }) {
  return (
    <div className="controls">
      <div className="row">
        <button onClick={onStart} disabled={isRunning}>Start</button>
        <button onClick={onRestart}>Reset</button>
        <label>
          <input type="checkbox" checked={zenMode} onChange={(e) => setZenMode(e.target.checked)} /> Zen Mode
        </label>
        <label>
          <input type="checkbox" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} /> Dark
        </label>
        <label>
          <input type="checkbox" checked={dailyChallenge} onChange={(e) => setDailyChallenge(e.target.checked)} /> Daily Challenge
        </label>
        <label>
          <input type="checkbox" checked={punctuationOff} onChange={(e) => setPunctuationOff(e.target.checked)} /> Punctuation Off
        </label>
        <label>
          <input type="checkbox" checked={wordsOnly} onChange={(e) => setWordsOnly(e.target.checked)} /> Words Only
        </label>
      </div>
      <div className="row">
        <span>Difficulty:</span>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <span>Duration:</span>
        <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          <option value={60}>1 min</option>
          <option value={180}>3 min</option>
          <option value={300}>5 min</option>
        </select>
      </div>
    </div>
  )
}

function Metrics({ seconds, duration, isRunning, zenMode, wpm, accuracy, totalTyped }) {
  const percent = zenMode ? 0 : Math.max(0, Math.min(100, Math.round((seconds / duration) * 100)))
  return (
    <div className="metrics">
      {!zenMode && <div className="metric"><span className="label">Time</span><span className="value">{isRunning ? seconds : 60}</span></div>}
      <div className="metric"><span className="label">WPM</span><span className="value">{wpm}</span></div>
      <div className="metric accuracy-metric">
        <span className="label">Accuracy</span>
        <span className="value">{accuracy}%</span>
        <div className="accuracy-bar" aria-label="accuracy bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={accuracy}>
          <div className="fill" style={{ width: `${accuracy}%` }} />
        </div>
      </div>
      <div className="metric"><span className="label">Typed</span><span className="value">{totalTyped}</span></div>
      {!zenMode && (
        <div className="metric time-progress">
          <span className="label">Time Left</span>
          <div className="time-bar" aria-label="time left" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <div className="fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}
    </div>
  )
}

function TypingArea({ targetChars, typedChars, cursorIndex, ghostCursorIndex, onChange, value, inputRef, focusInput, disabled }) {
  return (
    <div className="typing" onClick={focusInput}>
      <div className="text">
        {targetChars.map((char, idx) => {
          const typedChar = typedChars[idx]
          const isCorrect = typedChar === char
          const isIncorrect = typedChar && typedChar !== char
          const isCursor = cursorIndex === idx
          const isGhost = ghostCursorIndex === idx
          return (
            <span key={idx} className={`${isCorrect ? 'correct' : ''} ${isIncorrect ? 'incorrect' : ''}`}>
              {isCursor && <span className="cursor" />}
              {isGhost && <span className="ghost-cursor" />}
              {char}
            </span>
          )
        })}
      </div>
      <input
        ref={inputRef}
        className="hidden-input"
        type="text"
        autoFocus
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        value={value}
        onChange={onChange}
        disabled={false}
        aria-label="typing input"
      />
    </div>
  )
}

function Summary({ wpm, accuracy, totalTyped, timeUsed, quote, multiplayer }) {
  return (
    <div className="summary">
      <h3>Results</h3>
      <div className="row">
        <div><strong>WPM:</strong> {wpm}</div>
        <div><strong>Accuracy:</strong> {accuracy}%</div>
        <div><strong>Typed:</strong> {totalTyped}</div>
        <div><strong>Time:</strong> {timeUsed}s</div>
      </div>
      <p className="quote">{quote}</p>
      {!multiplayer && <LeaderboardInput wpm={wpm} accuracy={accuracy} />}
    </div>
  )
}

function LeaderboardInput({ wpm, accuracy }) {
  const [name, setName] = useState('')
  function save() {
    const entry = { name: name || 'Anonymous', wpm, accuracy, date: new Date().toISOString() }
    const list = JSON.parse(localStorage.getItem('leaderboard') || '[]')
    list.push(entry)
    list.sort((a, b) => b.wpm - a.wpm)
    const top = list.slice(0, 10)
    localStorage.setItem('leaderboard', JSON.stringify(top))
    setName('')
  }
  return (
    <div className="leaderboard-input">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <button onClick={save}>Save Score</button>
      <Leaderboard />
    </div>
  )
}

function Leaderboard() {
  let items = []
  try {
    items = JSON.parse(localStorage.getItem('leaderboard') || '[]')
  } catch (e) {}
  return (
    <div className="leaderboard">
      <h4>Leaderboard</h4>
      {items.length === 0 ? (
        <p>No scores yet. Be the first!</p>
      ) : (
        <ol>
          {items.map((it, idx) => (
            <li key={idx}>{it.name} — {it.wpm} WPM, {it.accuracy}%</li>
          ))}
        </ol>
      )}
    </div>
  )
}

function useGhostCursor(ghost, isRunning) {
  const [index, setIndex] = useState(null)
  useEffect(() => {
    if (!ghost || !isRunning) {
      setIndex(null)
      return
    }
    let i = 0
    const start = Date.now()
    const id = setInterval(() => {
      const elapsed = Date.now() - start
      while (i < ghost.length && ghost[i].t <= elapsed) {
        setIndex(ghost[i].index)
        i++
      }
      if (i >= ghost.length) clearInterval(id)
    }, 16)
    return () => clearInterval(id)
  }, [ghost, isRunning])
  return index
}

