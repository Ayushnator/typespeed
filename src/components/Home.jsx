export default function Home({ onStartTest }) {
  return (
    <div className="home container">
      <section className="hero">
        <div className="hero-content">
          <h2>Typing Tests that build speed and accuracy</h2>
          <p>Quick-start tests in 1, 3, or 5 minutes. Simple design, real-time metrics, and a focused experience.</p>
          <div className="cta-row">
            <button className="cta" onClick={() => onStartTest?.(60)}>Start 1 Minute Test</button>
            <button className="cta" onClick={() => onStartTest?.(180)}>Start 3 Minute Test</button>
            <button className="cta" onClick={() => onStartTest?.(300)}>Start 5 Minute Test</button>
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <h3>How to increase typing speed</h3>
          <ul>
            <li>Start slow and prioritize accuracy over speed.</li>
            <li>Use all fingers with proper hand posture.</li>
            <li>Practice daily in short, focused sessions.</li>
            <li>Read ahead to anticipate the next words.</li>
            <li>Relax your shoulders and breathe steadily.</li>
          </ul>
        </section>
        <section className="card">
          <h3>About the app</h3>
          <p>Typospeed is a minimal typing trainer featuring Zen Mode, Ghost Mode, streak-based power ups, and a daily challenge. Track your results and save high scores locally.</p>
        </section>
      </div>

      <section className="card lessons">
        <h3>Practice Lessons</h3>
        <div className="lessons-grid">
          <button className="lesson" onClick={() => onStartTest?.(60, { wordsOnly: true })}>
            Words Only
          </button>
          <button className="lesson" onClick={() => onStartTest?.(60, { punctuationOff: true })}>
            Punctuation Off
          </button>
          <button className="lesson" onClick={() => onStartTest?.(60, { zenMode: true })}>
            Zen Mode
          </button>
        </div>
      </section>

      <section className="card feedback">
        <h3>Feedback</h3>
        <FeedbackForm />
      </section>
    </div>
  )
}

import { useState } from 'react'
function FeedbackForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function onSubmit(e) {
    e.preventDefault()
    const entry = { name, email, message, date: new Date().toISOString() }
    const list = JSON.parse(localStorage.getItem('feedback') || '[]')
    list.push(entry)
    localStorage.setItem('feedback', JSON.stringify(list))
    setSubmitted(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  if (submitted) {
    return <p>Thanks for your feedback!</p>
  }

  return (
    <form className="feedback-form" onSubmit={onSubmit}>
      <div className="row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
        <input value={email} type="email" onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" />
      </div>
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Your message" rows={4} required />
      <button type="submit">Submit</button>
    </form>
  )
}

