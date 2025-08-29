import './App.css'
import TypingGame from './components/TypingGame'
import Header from './components/Header'
import Home from './components/Home'
import Footer from './components/Footer'
import Multiplayer from './components/Multiplayer'
import { useState } from 'react'

function App() {
  const [view, setView] = useState('home')
  const [initialDuration, setInitialDuration] = useState(null)
  const [initialOptions, setInitialOptions] = useState(null)
  function startPreset(duration, options) {
    setInitialDuration(duration)
    setInitialOptions(options || null)
    setView('test')
  }
  return (
    <div className="app-container">
      <Header currentView={view} onNavigate={setView} />
      {view === 'home' ? (
        <Home onStartTest={startPreset} />
      ) : view === 'multi' ? (
        <div className="container">
          <Multiplayer />
        </div>
      ) : (
        <div className="container">
          <TypingGame initialDuration={initialDuration} initialOptions={initialOptions} />
        </div>
      )}
      <Footer />
    </div>
  )
}

export default App
