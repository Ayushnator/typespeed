import { useEffect, useMemo, useState } from 'react'
import TypingGame from './TypingGame'
import { getRandomText } from '../data/texts'

export default function Multiplayer() {
  const [stage, setStage] = useState('lobby') // lobby | playing | results
  const [players, setPlayers] = useState([{ name: 'Player 1' }, { name: 'Player 2' }])
  const [duration, setDuration] = useState(60)
  const [roundText, setRoundText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scores, setScores] = useState([])

  useEffect(() => {
    setRoundText(getRandomText('medium'))
  }, [])

  function addPlayer() {
    setPlayers((ps) => [...ps, { name: `Player ${ps.length + 1}` }])
  }
  function updatePlayerName(i, name) {
    setPlayers((ps) => ps.map((p, idx) => (idx === i ? { ...p, name } : p)))
  }
  function startMatch() {
    setScores([])
    setCurrentIndex(0)
    setStage('playing')
  }
  function onFinishRun(result) {
    setScores((s) => [...s, result])
    if (currentIndex + 1 < players.length) {
      setCurrentIndex((i) => i + 1)
    } else {
      setStage('results')
    }
  }

  const ranked = useMemo(() => {
    const list = [...scores]
    list.sort((a, b) => b.wpm - a.wpm)
    return list
  }, [scores])

  if (stage === 'lobby') {
    return (
      <div className="container card">
        <h3>Multiplayer (Offline)</h3>
        <div className="row" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span>Duration:</span>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            <option value={60}>1 min</option>
            <option value={180}>3 min</option>
            <option value={300}>5 min</option>
          </select>
        </div>
        <div className="players" style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
          {players.map((p, i) => (
            <input key={i} value={p.name} onChange={(e) => updatePlayerName(i, e.target.value)} />
          ))}
          <button onClick={addPlayer}>Add Player</button>
        </div>
        <button style={{ marginTop: '0.75rem' }} onClick={startMatch}>Start Match</button>
      </div>
    )
  }

  if (stage === 'playing') {
    const player = players[currentIndex]
    return (
      <div>
        <h3 style={{ textAlign: 'center' }}>Now typing: {player.name} ({currentIndex + 1}/{players.length})</h3>
        <TypingGame
          multiplayer
          playerName={player.name}
          fixedText={roundText}
          initialDuration={duration}
          initialOptions={{ zenMode: false }}
          onFinish={onFinishRun}
        />
      </div>
    )
  }

  return (
    <div className="container card">
      <h3>Results</h3>
      {ranked.length === 0 ? (
        <p>No results.</p>
      ) : (
        <ol>
          {ranked.map((r, i) => (
            <li key={i}>{r.playerName} — {r.wpm} WPM, {r.accuracy}%</li>
          ))}
        </ol>
      )}
      <button onClick={() => setStage('lobby')}>New Match</button>
    </div>
  )
}

