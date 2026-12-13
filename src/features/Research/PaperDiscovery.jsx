
import { useEffect, useState } from 'react'
import { researchPapers } from './papers'
import ResearchPaperCard from '../../components/ResearchPaperCard'
import { searchResearchPapers } from '../../services/api'

function reconstructAbstract(invertedIndex) {
  if (!invertedIndex) return ''

  const words = []

  Object.entries(invertedIndex).forEach(([word, positions]) => {
    positions.forEach((position) => {
      words[position] = word
    })
  })

  return words.join(' ')
}

export function formatResearchPaper(work) {
  const locations = [
    work.best_oa_location,
    work.primary_location,
    ...(work.locations || []),
  ].filter(Boolean)

  const isValidUrl = (url) =>
    typeof url === 'string' &&
    /^https?:\/\//i.test(url)

  const backendSources = work.scholarpath_sources || {}

  const fallbackPdfSources = locations
    .filter(
      (location) =>
        location.is_oa &&
        isValidUrl(location.pdf_url)
    )
    .map((location) => ({
      url: location.pdf_url,
      source:
        location.source?.display_name ||
        'Academic repository',
      availability: 'unverified',
    }))

  const fallbackPublicationSources = locations
    .filter(
      (location) =>
        location.is_oa &&
        isValidUrl(location.landing_page_url)
    )
    .map((location) => ({
      url: location.landing_page_url,
      source:
        location.source?.display_name ||
        'Academic repository',
    }))

  const uniqueSources = (sources) =>
    Array.from(
      new Map(
        sources
          .filter((source) => isValidUrl(source?.url))
          .map((source) => [source.url, source])
      ).values()
    )

  const pdfSources = uniqueSources([
    ...fallbackPdfSources,
    ...(backendSources.pdf_sources || []),
  ])

  const publicationSources = uniqueSources([
    ...fallbackPublicationSources,
    ...(backendSources.publication_sources || []),
  ])

  const originalPublication = [
    backendSources.original_publication,
    work.doi,
    work.primary_location?.landing_page_url,
    work.best_oa_location?.landing_page_url,
    work.id,
  ].find(isValidUrl) || ''

  const abstract = reconstructAbstract(
    work.abstract_inverted_index
  )

  const authors = (work.authorships || [])
    .map((item) => item.author?.display_name)
    .filter(Boolean)
    .join(', ')

  const field =
    work.primary_topic?.subfield?.display_name ||
    work.primary_topic?.field?.display_name ||
    'General Research'

  const discipline =
    work.primary_topic?.domain?.display_name ||
    'Interdisciplinary Studies'

  const keywords = (work.keywords || [])
    .map((keyword) => keyword.display_name)
    .filter(Boolean)

  const type =
    work.type === 'review'
      ? 'Review paper'
      : work.type === 'article'
        ? 'Research article'
        : work.type === 'preprint'
          ? 'Preprint'
          : work.type === 'book'
            ? 'Academic book'
            : work.type === 'book-chapter'
              ? 'Book chapter'
              : 'Academic publication'

  return {
    id: `openalex-${work.id.split('/').pop()}`,

    openAlexId: work.id.split('/').pop(),

    title:
      work.title ||
      work.display_name ||
      'Untitled publication',

    authors: authors || 'Authors not available',

    field,

    discipline,

    year: work.publication_year,

    level: 'Unclassified',

    type,

    journal:
      work.primary_location?.source?.display_name ||
      'OpenAlex indexed publication',

    openAccess: work.open_access?.is_oa === true,

    verified: false,

    doi: work.doi || '',

    description:
      abstract ||
      'Explore this academic publication to learn more about its research topic, methodology and findings.',

    learningOutcomes: [],

    keywords,

    link: originalPublication,

    originalPublication,

    pdfUrl: pdfSources[0]?.url || '',

    pdfSources,

    publicationSources,

    hasPdfSources: pdfSources.length > 0,

    pdfAvailability:
      pdfSources.length > 0
        ? 'reported'
        : 'not_reported',

    pdfVerified: false,

    citationCount: work.cited_by_count || 0,

    source: 'OpenAlex',

    isDynamic: true,
  }
}

function PaperDiscovery({
  searchQuery = '',
  onSearchChange,
  selectedInterests = [],
  savedPapers = [],
  savedPaperDetails = {},
  onToggleSavedPaper,
  onOpenPaper,
}) {
  const [difficulty, setDifficulty] = useState('All')
  const [showSavedOnly, setShowSavedOnly] = useState(false)

  const [filterByInterests, setFilterByInterests] =
    useState(true)

  const [selectedField, setSelectedField] = useState('All')

  const [livePapers, setLivePapers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [totalAvailable, setTotalAvailable] = useState(0)
  const [retryCount, setRetryCount] = useState(0)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const activeQuery =
    searchQuery.trim() ||
    (selectedField !== 'All' ? selectedField : '')

  useEffect(() => {
    if (activeQuery.length < 3 || showSavedOnly) {
      setLivePapers([])
      setLoading(false)
      setError('')
      setTotalAvailable(0)
      return
    }

    const controller = new AbortController()

    setLoading(true)
    setError('')
    setLivePapers([])
    setTotalAvailable(0)

    const timer = setTimeout(async () => {
      try {
        const data = await searchResearchPapers(
          activeQuery,
          controller.signal
        )

        if (controller.signal.aborted) return

        const papers = (data.results || [])
          .filter((work) => work.id)
          .map(formatResearchPaper)

        setLivePapers(papers)
        setTotalAvailable(data.meta?.count || 0)
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          'Live research discovery is temporarily unavailable. You can still explore our curated resources.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 800)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [activeQuery, showSavedOnly, retryCount])

  const savedLivePapers = savedPapers
    .map((id) => savedPaperDetails[id])
    .filter((paper) => paper && paper.isDynamic)

  const allSavedResources = [
    ...researchPapers.filter((paper) =>
      savedPapers.includes(paper.id)
    ),
    ...savedLivePapers,
  ]

  const uniqueSavedResources = [
    ...new Map(
      allSavedResources.map((paper) => [paper.id, paper])
    ).values(),
  ]

  const resourcePool = showSavedOnly
    ? uniqueSavedResources
    : researchPapers

  const availableFields = [
    ...new Set(
      [
        ...researchPapers,
        ...savedLivePapers,
      ]
        .map((paper) => paper.field)
        .filter(Boolean)
    ),
  ].sort()

  const filteredPapers = resourcePool.filter((paper) => {
    const searchableText = [
      paper.title,
      paper.field,
      paper.discipline,
      paper.description,
      paper.level,
      paper.authors,
      paper.journal,
      paper.type,
      paper.keywords,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    const matchesSearch =
      !normalizedQuery ||
      searchableText.includes(normalizedQuery)

    const matchesDifficulty =
      difficulty === 'All' ||
      paper.level === difficulty

    const matchesField =
      selectedField === 'All' ||
      paper.field === selectedField

    const matchesSaved =
      !showSavedOnly ||
      savedPapers.includes(paper.id)

    const matchesInterests =
      showSavedOnly ||
      !filterByInterests ||
      normalizedQuery.length > 0 ||
      selectedField !== 'All' ||
      selectedInterests.length === 0 ||
      selectedInterests.some((interest) => {
        const selected = interest.toLowerCase()
        const field = (paper.field || '').toLowerCase()

        return (
          field.includes(selected) ||
          selected.includes(field)
        )
      })

    return (
      matchesSearch &&
      matchesDifficulty &&
      matchesField &&
      matchesSaved &&
      matchesInterests
    )
  })

  const normalizeDoi = (doi) =>
    (doi || '')
      .toLowerCase()
      .replace(/^https?:\/\/(dx\.)?doi\.org\//, '')

  const filteredLivePapers = livePapers.filter((paper) => {
    const duplicate = filteredPapers.some((existing) => {
      const sameTitle =
        existing.title.toLowerCase() ===
        paper.title.toLowerCase()

      const sameDoi =
        normalizeDoi(paper.doi) &&
        normalizeDoi(paper.doi) ===
          normalizeDoi(existing.doi)

      return sameTitle || sameDoi
    })

    const matchesDifficulty =
      difficulty === 'All' ||
      difficulty === paper.level

    return !duplicate && matchesDifficulty && !showSavedOnly
  })

  const totalResults =
    filteredPapers.length + filteredLivePapers.length

  const clearFilters = () => {
    onSearchChange?.('')
    setDifficulty('All')
    setSelectedField('All')
    setShowSavedOnly(false)
    setFilterByInterests(false)
  }

  const togglePaper = (paper) => {
    if (!paper) return

    if (paper.isDynamic) {
      onToggleSavedPaper?.(paper)
    } else {
      onToggleSavedPaper?.(paper.id)
    }
  }

  return (
    <section className="sp-paper-discovery">
      <div className="sp-research-section-header">
        <div>
          <span className="sp-research-eyebrow">
            YOUR RESEARCH RESOURCES
          </span>

          <h2>Discover research resources.</h2>

          <p>
            Explore curated academic publications and
            discover real research from across the world
            through OpenAlex.
          </p>
        </div>

        <span className="sp-paper-results-count">
          {totalResults}{' '}
          {totalResults === 1 ? 'result' : 'results'}
        </span>
      </div>

      <div className="sp-paper-toolbar">
        <div className="sp-paper-search">
          <span aria-hidden="true">⌕</span>

          <input
            type="search"
            placeholder="Search titles, topics, authors, or keywords..."
            value={searchQuery}
            onChange={(event) =>
              onSearchChange?.(event.target.value)
            }
            aria-label="Search research resources"
          />
        </div>

        <select
          className="sp-paper-filter"
          value={selectedField}
          onChange={(event) =>
            setSelectedField(event.target.value)
          }
          aria-label="Filter by academic field"
        >
          <option value="All">All academic fields</option>

          {availableFields.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </select>

        <select
          className="sp-paper-filter"
          value={difficulty}
          onChange={(event) =>
            setDifficulty(event.target.value)
          }
          aria-label="Filter by difficulty"
        >
          <option value="All">All levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Unclassified">Unclassified</option>
        </select>

        <label className="sp-paper-saved-filter">
          <input
            type="checkbox"
            checked={showSavedOnly}
            onChange={(event) =>
              setShowSavedOnly(event.target.checked)
            }
          />

          Saved only
        </label>
      </div>

      {selectedInterests.length > 0 && !showSavedOnly && (
        <div className="sp-paper-active-interests">
          {filterByInterests ? (
            <>
              <span>
                Curated resources for your interests:
              </span>

              {selectedInterests.map((interest) => (
                <span
                  className="sp-paper-interest-tag"
                  key={interest}
                >
                  {interest}
                </span>
              ))}

              <button
                type="button"
                className="sp-paper-open-link"
                onClick={() => setFilterByInterests(false)}
              >
                Explore all fields →
              </button>
            </>
          ) : (
            <>
              <span>Exploring all academic fields</span>

              <button
                type="button"
                className="sp-paper-open-link"
                onClick={() => setFilterByInterests(true)}
              >
                Show my interests
              </button>
            </>
          )}
        </div>
      )}

      {!activeQuery && !showSavedOnly && (
        <div className="sp-paper-active-interests">
          <span>
            Live research discovery is available.
            Search any academic topic to explore
            publications indexed by OpenAlex.
          </span>
        </div>
      )}

      {showSavedOnly && (
        <div className="sp-paper-active-interests">
          <span>
            Showing your saved research resources,
            including curated publications and
            publications discovered through OpenAlex.
          </span>

          <button
            type="button"
            className="sp-paper-open-link"
            onClick={() => {
              onSearchChange?.('')
              setSelectedField('All')
              setDifficulty('All')
            }}
          >
            Show all saved resources →
          </button>
        </div>
      )}

      {filteredPapers.length > 0 && (
        <>
          <div
            className="sp-research-section-header"
            style={{ marginTop: '28px' }}
          >
            <div>
              <span className="sp-research-eyebrow">
                {showSavedOnly
                  ? 'YOUR PERSONAL COLLECTION'
                  : 'SCHOLARPATH COLLECTION'}
              </span>

              <h2>
                {showSavedOnly
                  ? 'Saved research resources'
                  : 'Curated resources'}
              </h2>

              <p>
                {showSavedOnly
                  ? 'Revisit publications you have collected throughout your academic journey.'
                  : 'Selected publications to support your academic and research journey.'}
              </p>
            </div>

            <span className="sp-paper-results-count">
              {filteredPapers.length} resources
            </span>
          </div>

          <div className="sp-paper-grid">
            {filteredPapers.map((paper) => (
              <ResearchPaperCard
                key={paper.id}
                paper={paper}
                isSaved={savedPapers.includes(paper.id)}
                onToggleSaved={() => togglePaper(paper)}
                onOpenPaper={() => onOpenPaper?.(paper)}
              />
            ))}
          </div>
        </>
      )}

      {activeQuery.length >= 3 && !showSavedOnly && (
        <div style={{ marginTop: '36px' }}>
          <div className="sp-research-section-header">
            <div>
              <span className="sp-research-eyebrow">
                POWERED BY OPENALEX
              </span>

              <h2>Live research discovery</h2>

              <p>
                Explore real open-access publications
                related to "{activeQuery}".
              </p>
            </div>

            {!loading && !error && (
              <span className="sp-paper-results-count">
                {totalAvailable.toLocaleString()} indexed works
              </span>
            )}
          </div>

          {loading && (
            <div
              className="sp-paper-empty"
              role="status"
              aria-live="polite"
            >
              <span className="sp-paper-empty-icon">⌕</span>

              <h3>Discovering research papers...</h3>

              <p>
                Searching OpenAlex for relevant academic
                publications.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="sp-paper-empty" role="alert">
              <h3>Unable to connect</h3>

              <p>{error}</p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount((previous) => previous + 1)
                }
              >
                Try again
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            filteredLivePapers.length > 0 && (
              <>
                <div className="sp-paper-active-interests">
                  <span>
                    Showing {filteredLivePapers.length} live
                    publications. Reading difficulty has not
                    been assessed for these resources.
                    PDF links are reported by academic
                    sources and may not always be accessible.
                  </span>
                </div>

                <div className="sp-paper-grid">
                  {filteredLivePapers.map((paper) => (
                    <ResearchPaperCard
                      key={paper.id}
                      paper={paper}
                      isSaved={savedPapers.includes(paper.id)}
                      onToggleSaved={() => togglePaper(paper)}
                      onOpenPaper={() => onOpenPaper?.(paper)}
                    />
                  ))}
                </div>

                <p
                  style={{
                    textAlign: 'center',
                    fontSize: '13px',
                    color: '#777',
                    marginTop: '24px',
                  }}
                >
                  Research data provided by OpenAlex.
                  Publication rights remain with their
                  respective authors and publishers.
                </p>
              </>
            )}

          {!loading &&
            !error &&
            filteredLivePapers.length === 0 && (
              <div className="sp-paper-empty">
                <span className="sp-paper-empty-icon">⌕</span>

                <h3>No matching live publications</h3>

                <p>
                  Try another research topic or select
                  All levels to explore unclassified papers.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear all filters
                </button>
              </div>
            )}
        </div>
      )}

      {filteredPapers.length === 0 &&
        (activeQuery.length < 3 || showSavedOnly) && (
          <div className="sp-paper-empty">
            <span className="sp-paper-empty-icon">
              {showSavedOnly ? '♡' : '⌕'}
            </span>

            <h3>
              {showSavedOnly && savedPapers.length === 0
                ? 'No saved resources yet'
                : 'No matching resources found'}
            </h3>

            <p>
              {showSavedOnly && savedPapers.length === 0
                ? 'Explore academic publications and save the resources you find useful.'
                : 'Try another keyword, academic field, or reading level.'}
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              {showSavedOnly && savedPapers.length === 0
                ? 'Discover research resources'
                : 'Clear all filters'}
            </button>
          </div>
        )}
    </section>
  )
}

export default PaperDiscovery
