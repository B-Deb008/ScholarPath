
import { useState } from 'react'
import '../styles/landing.css'

const icons = {
  book: (
    <>
      <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Z" />
      <path d="M12 6v14" />
    </>
  ),
  cap: (
    <>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11v5c3 3 9 3 12 0v-5M22 9v7" />
    </>
  ),
  university: (
    <>
      <path d="m2 9 10-6 10 6H2ZM4 20h16M2 23h20" />
      <path d="M6 10v9m6-9v9m6-9v9" />
    </>
  ),
  map: (
    <>
      <path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Z" />
      <path d="M9 3v16m6-14v16" />
    </>
  ),
  laptop: (
    <>
      <rect x="4" y="4" width="16" height="12" rx="1" />
      <path d="m2 20 2-4h16l2 4H2Z" />
    </>
  ),
  heart: (
    <path d="M20.8 5.7a5.5 5.5 0 0 0-7.8 0L12 6.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z" />
  ),
  flask: (
    <>
      <path d="M9 2h6m-5 0v7L4 20a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L14 9V2" />
      <path d="M7 16h10" />
    </>
  ),
  chart: (
    <>
      <path d="M3 21h18M5 18v-5h3v5H5Zm6 0V9h3v9h-3Zm6 0V4h3v14h-3Z" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M2 20v-2a7 7 0 0 1 14 0v2H2ZM17 5a3 3 0 0 1 0 6" />
    </>
  ),
  leaf: (
    <path d="M20 4C9 4 4 9 4 16c0 3 2 4 5 4 7 0 12-6 11-16ZM4 20c3-5 7-8 12-11" />
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  arrow: <path d="M4 12h16m-7-7 7 7-7 7" />,
  play: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m10 8 6 4-6 4V8Z" />
    </>
  ),
}

function Icon({ name, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}

function ScholarPathLogo() {
  return (
    <img
      src="/scholarpath-logo.svg"
      alt=""
      aria-hidden="true"
      draggable="false"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        objectFit: 'contain',
      }}
    />
  )
}

const features = [
  {
    icon: 'book',
    title: 'Explore Research',
    description: 'Discover papers and build your research journey',
  },
  {
    icon: 'cap',
    title: 'Find Scholarships',
    description: 'Browse funding opportunities worldwide',
  },
  {
    icon: 'university',
    title: 'Discover Universities',
    description: 'Explore programs, eligibility and campus life',
  },
  {
    icon: 'map',
    title: 'Plan Your Roadmap',
    description: 'Set goals, track tasks and stay on schedule',
  },
]

const disciplines = [
  ['laptop', 'Engineering', '& Technology'],
  ['heart', 'Medicine', '& Health Sciences'],
  ['flask', 'Natural', 'Sciences'],
  ['chart', 'Business', '& Management'],
  ['book', 'Arts &', 'Humanities'],
  ['people', 'Social', 'Sciences'],
  ['leaf', 'Environmental', 'Studies'],
  ['more', 'More', 'Disciplines'],
]

function LandingPage({ onLogin, onRegister }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const goToSection = (section) => {
    setMenuOpen(false)

    document.getElementById(section)?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  return (
    <div className="sp-landing" id="home">
      <header className="sp-header">
        <a href="#home" className="sp-brand">
          <span className="sp-brand-symbol">
            <ScholarPathLogo />
          </span>
          <span>ScholarPath</span>
        </a>

        <button
          className="sp-mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          ☰
        </button>

        <nav className={`sp-nav ${menuOpen ? 'sp-nav-open' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="#research" onClick={() => setMenuOpen(false)}>
            Research
          </a>
          <a href="#scholarships" onClick={() => setMenuOpen(false)}>
            Scholarships
          </a>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            Roadmap
          </a>
          <a href="#disciplines" onClick={() => setMenuOpen(false)}>
            Resources
          </a>
        </nav>

        <div className="sp-header-actions">
          <button
            className="sp-search"
            onClick={() => goToSection('disciplines')}
            aria-label="Browse disciplines"
          >
            <Icon name="search" size={22} />
          </button>

          <button className="sp-outline-btn" onClick={onLogin}>
            Log In
          </button>

          <button className="sp-solid-btn" onClick={onRegister}>
            Get Started
          </button>
        </div>
      </header>

      <main>
        <section className="sp-hero">
          <div className="sp-hero-content">
            <div className="sp-hero-tag">
              <Icon name="cap" size={18} />
              Research • Scholarships • Study Abroad
            </div>

            <h1>
              Discover. Research.
              <br />
              <em>Study Abroad.</em>
            </h1>

            <p>
              A one-stop platform to explore research opportunities,
              find scholarships and plan your higher studies abroad.
            </p>

            <div className="sp-hero-buttons">
              <button className="sp-hero-primary" onClick={onRegister}>
                Start Your Journey
                <Icon name="arrow" size={20} />
              </button>

              <button
                className="sp-hero-secondary"
                onClick={() => goToSection('features')}
              >
                <Icon name="play" size={18} />
                How It Works
              </button>
            </div>
          </div>
        </section>

        <section className="sp-feature-bar" id="features">
          {features.map((feature) => (
            <button key={feature.title} onClick={onLogin}>
              <Icon name={feature.icon} size={40} />
              <span>
                <strong>{feature.title}</strong>
                <small>{feature.description}</small>
              </span>
            </button>
          ))}
        </section>

        <section className="sp-explore" id="explore">
          <div className="sp-section-top">
            <div>
              <div className="sp-kicker">EXPLORE YOUR PATH</div>
              <h2>What would you like to explore today?</h2>
            </div>

            <button
              className="sp-view-all"
              onClick={() => goToSection('disciplines')}
            >
              View All →
            </button>
          </div>

          <div className="sp-path-cards">
            <button
              className="sp-photo-card sp-research-card"
              id="research"
              onClick={onLogin}
            >
              <span className="sp-card-icon">
                <Icon name="book" size={28} />
              </span>

              <span className="sp-card-bottom">
                <span>
                  <strong>Research Journey</strong>
                  <small>
                    Explore fields, discover papers and
                    build your research profile.
                  </small>
                </span>
                <span className="sp-circle-arrow">
                  <Icon name="arrow" size={22} />
                </span>
              </span>
            </button>

            <button
              className="sp-photo-card sp-scholarship-card"
              id="scholarships"
              onClick={onLogin}
            >
              <span className="sp-card-icon">
                <Icon name="cap" size={28} />
              </span>

              <span className="sp-card-bottom">
                <span>
                  <strong>Scholarships & Study Abroad</strong>
                  <small>
                    Find universities, compare scholarships
                    and plan your higher studies.
                  </small>
                </span>
                <span className="sp-circle-arrow">
                  <Icon name="arrow" size={22} />
                </span>
              </span>
            </button>
          </div>
        </section>

        <section className="sp-disciplines" id="disciplines">
          <div className="sp-discipline-intro">
            <h2>Browse by Discipline</h2>
            <p>Explore opportunities across diverse fields.</p>
          </div>

          <div className="sp-discipline-grid">
            {disciplines.map(([icon, first, second]) => (
              <button
                key={first}
                className="sp-discipline"
                onClick={onLogin}
              >
                <Icon name={icon} size={27} />
                <span>
                  {first}
                  <br />
                  {second}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="sp-footer">
        <strong>ScholarPath</strong>
        <span>Your journey. Your possibilities.</span>
        <button onClick={onRegister}>
          Begin your journey →
        </button>
      </footer>
    </div>
  )
}

export default LandingPage
