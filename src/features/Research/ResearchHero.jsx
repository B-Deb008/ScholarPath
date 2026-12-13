
import { useState } from 'react'

function ResearchHero({ onSearch, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (event) => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) return

    onSearch?.(query)
    onNavigate?.('papers')
  }

  return (
    <section className="sp-research-hero">
      <div className="sp-research-hero-content">
        <div className="sp-research-hero-eyebrow">
          <span className="sp-research-hero-dot" />
          SCHOLARPATH RESEARCH
        </div>

        <h1>
          Curiosity is where
          <br />
          <em>discovery begins.</em>
        </h1>

        <p className="sp-research-hero-description">
          Explore academic fields, discover meaningful research
          directions, and find scholarly resources that match
          your interests.
        </p>

        <form
          className="sp-research-hero-search"
          onSubmit={handleSearch}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search research topics or papers..."
            aria-label="Search research topics or papers"
          />

          <button type="submit">
            Explore
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <div className="sp-research-hero-links">
          <button
            type="button"
            onClick={() => onNavigate?.('fields')}
          >
            Explore disciplines
            <span aria-hidden="true">↗</span>
          </button>

          <span className="sp-research-hero-link-divider" />

          <button
            type="button"
            onClick={() => onNavigate?.('library')}
          >
            My research library
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      <div
        className="sp-research-hero-visual"
        aria-hidden="true"
      >
        <div className="sp-research-hero-image" />

        <div className="sp-research-hero-image-overlay" />

        <div className="sp-research-hero-visual-label">
          <span>EXPLORE. LEARN. DISCOVER.</span>
          <span className="sp-research-hero-visual-line" />
        </div>
      </div>
    </section>
  )
}

export default ResearchHero
