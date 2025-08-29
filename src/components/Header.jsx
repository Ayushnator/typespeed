export default function Header({ currentView, onNavigate }) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">Typospeed <small>Type smarter</small></div>
        <nav className="nav">
          <button className={`nav-btn ${currentView === 'home' ? 'active' : ''}`} onClick={() => onNavigate('home')}>Home</button>
          <button className={`nav-btn ${currentView === 'test' ? 'active' : ''}`} onClick={() => onNavigate('test')}>Test</button>
          <button className={`nav-btn ${currentView === 'multi' ? 'active' : ''}`} onClick={() => onNavigate('multi')}>Multiplayer</button>
        </nav>
      </div>
    </header>
  )
}

