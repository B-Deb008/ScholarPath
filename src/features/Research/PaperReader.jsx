
import { useEffect, useRef, useState } from 'react'
import { resolveResearchPaper } from '../../services/api'
import PDFViewer from './PDFViewer'

function isValidUrl(url) {
  return (
    typeof url === 'string' &&
    /^https?:\/\//i.test(url)
  )
}

function uniqueSources(sources) {
  return Array.from(
    new Map(
      sources
        .filter((source) => isValidUrl(source?.url))
        .map((source) => [source.url, source])
    ).values()
  )
}

function groupAcademicSources(sources) {
  const groups = new Map()

  uniqueSources(sources).forEach((source) => {
    const name =
      String(source.source || '').trim() ||
      'Academic repository'

    const key = name
      .toLowerCase()
      .replace(/\s+/g, ' ')

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        name,
        sources: [],
      })
    }

    groups.get(key).sources.push(source)
  })

  return Array.from(groups.values())
}

const sourceCardStyle = {
  border: '1px solid #e5ddd7',
  borderRadius: '12px',
  padding: '16px',
  background: '#faf8f5',
}

const sourceActionsStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '12px',
  marginTop: '12px',
}

function AcademicSourceGroup({ group }) {
  const [expanded, setExpanded] = useState(false)

  const totalSources = group.sources.length

  const visibleSources = expanded
    ? group.sources
    : group.sources.slice(0, 1)

  return (
    <article style={sourceCardStyle}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            flexShrink: 0,
            borderRadius: '10px',
            background: '#f1e5e9',
            color: '#702D40',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10h18" />
            <path d="M3 21h18" />
            <path d="M5 10v8" />
            <path d="M10 10v8" />
            <path d="M14 10v8" />
            <path d="M19 10v8" />
            <path d="M2 7l10-5 10 5v3H2Z" />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <strong
            style={{
              color: '#19283D',
              fontSize: '15px',
              lineHeight: 1.5,
            }}
          >
            {group.name}
          </strong>

          <p
            style={{
              margin: '4px 0 0',
              fontSize: '12px',
              color: '#756b67',
            }}
          >
            {totalSources} reported publication{' '}
            {totalSources === 1
              ? 'location'
              : 'locations'}
          </p>
        </div>
      </div>

      <p
        style={{
          fontSize: '13px',
          lineHeight: 1.6,
          color: '#655b58',
          margin: '12px 0',
        }}
      >
        Explore alternative publication locations.
        Full-text access may vary between sources.
      </p>

      <div>
        {visibleSources.map((source, index) => (
          <div
            key={source.url}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              padding: '12px 0',
              borderTop: '1px solid #e5ddd7',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#19283D',
                fontSize: '13px',
              }}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#702D40"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 3h9l5 5v13H6Z" />
                <path d="M14 3v6h6" />
                <path d="M9 13h8" />
                <path d="M9 17h8" />
              </svg>

              <span>
                Publication source {index + 1}
              </span>
            </div>

            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="sp-reader-external"
              title={source.url}
              aria-label={`Visit ${group.name}, source ${index + 1}`}
            >
              Visit source ↗
            </a>
          </div>
        ))}
      </div>

      {totalSources > 1 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() =>
            setExpanded((previous) => !previous)
          }
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            width: '100%',
            padding: '11px 14px',
            marginTop: '6px',
            background: '#f1e5e9',
            border: '1px solid #ead9df',
            borderRadius: '8px',
            color: '#702D40',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          {expanded
            ? 'Show fewer sources'
            : `View ${totalSources - 1} more ${
                totalSources - 1 === 1
                  ? 'source'
                  : 'sources'
              }`}

          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{
              transform: expanded
                ? 'rotate(180deg)'
                : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      )}
    </article>
  )
}

function PaperReader({
  paper,
  isSaved = false,
  onToggleSavedPaper,
  onClose,
}) {
  const [showPdf, setShowPdf] = useState(false)
  const [selectedPdf, setSelectedPdf] = useState('')
  const [resolvedSources, setResolvedSources] = useState(null)
  const [loadingSources, setLoadingSources] = useState(false)
  const [sourceError, setSourceError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const readingSourcesRef = useRef(null)
  const scrollToSourcesRef = useRef(false)

  const isDynamic =
    paper?.isDynamic ||
    String(paper?.id || '').startsWith('openalex-')

  const workId = paper?.openAlexId || paper?.id

  useEffect(() => {
    setShowPdf(false)
    setSelectedPdf('')
    setResolvedSources(null)
    setSourceError('')
    scrollToSourcesRef.current = false
  }, [paper?.id])

  useEffect(() => {
    if (!isDynamic || !workId) {
      setLoadingSources(false)
      return
    }

    const controller = new AbortController()

    setLoadingSources(true)
    setSourceError('')

    async function loadSources() {
      try {
        const data = await resolveResearchPaper(
          workId,
          controller.signal
        )

        if (controller.signal.aborted) return

        setResolvedSources(data)
      } catch (error) {
        if (controller.signal.aborted) return

        setSourceError(
          'Updated reading sources could not be retrieved. You can still try the previously recorded sources or visit the original publication.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSources(false)
        }
      }
    }

    loadSources()

    return () => controller.abort()
  }, [isDynamic, workId, retryCount])

  useEffect(() => {
    if (!paper) return

    const previousOverflow =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (showPdf) {
          setShowPdf(false)
        } else {
          onClose?.()
        }
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      document.body.style.overflow =
        previousOverflow

      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [paper, onClose, showPdf])

  useEffect(() => {
    if (
      !showPdf &&
      scrollToSourcesRef.current &&
      readingSourcesRef.current
    ) {
      scrollToSourcesRef.current = false

      readingSourcesRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })

      readingSourcesRef.current.focus({
        preventScroll: true,
      })
    }
  }, [showPdf])

  if (!paper) return null

  const currentSources =
    resolvedSources &&
    String(resolvedSources.id || '')
      .split('/')
      .pop()
      .toUpperCase() ===
      String(workId || '')
        .replace(/^openalex-/i, '')
        .split('/')
        .pop()
        .toUpperCase()
      ? resolvedSources
      : null

  const storedPdfSources = uniqueSources([
    ...(isValidUrl(paper.pdfUrl)
      ? [
          {
            url: paper.pdfUrl,
            source:
              paper.journal || 'Publication source',
            availability: 'unverified',
          },
        ]
      : []),

    ...(paper.pdfSources || []),
  ])

  const pdfSources = uniqueSources(
    currentSources
      ? currentSources.pdf_sources || []
      : storedPdfSources
  )

  const publicationSources = uniqueSources([
    ...(paper.publicationSources || []),
    ...(currentSources?.publication_sources || []),
  ])

  const resourceUrl = [
    currentSources?.original_publication,
    paper.originalPublication,
    paper.link,
    paper.pdfUrl,
  ].find(isValidUrl)

  const alternativePublications =
    publicationSources.filter(
      (source) => source.url !== resourceUrl
    )

  const groupedPublications =
    groupAcademicSources(alternativePublications)

  const activePdf =
    pdfSources.find(
      (source) => source.url === selectedPdf
    ) || pdfSources[0]

  const hasPdf = pdfSources.length > 0

  const authors = Array.isArray(paper.authors)
    ? paper.authors.join(', ')
    : paper.authors || paper.author

  const difficulty = (
    paper.level || 'Unclassified'
  ).toLowerCase()

  const doiUrl = paper.doi
    ? `https://doi.org/${String(paper.doi)
        .trim()
        .replace(
          /^https?:\/\/(dx\.)?doi\.org\//i,
          ''
        )
        .replace(/^doi:\s*/i, '')}`
    : ''

  const openPdf = (url) => {
    if (!isValidUrl(url)) return

    setSelectedPdf(url)
    setShowPdf(true)
  }

  const toggleSaved = () => {
    onToggleSavedPaper?.(paper.id)
  }

  const goToReadingSources = () => {
    if (showPdf) {
      scrollToSourcesRef.current = true
      setShowPdf(false)
      return
    }

    readingSourcesRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })

    readingSourcesRef.current?.focus({
      preventScroll: true,
    })
  }

  const sourcePanelStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '20px',
    marginBottom: '20px',
    scrollMarginTop: '16px',
    outline: 'none',
  }

  return (
    <div className="sp-reader-overlay">
      <div
        className="sp-reader-backdrop"
        onClick={() => onClose?.()}
      />

      <section
        className={`sp-reader-panel ${
          showPdf && activePdf
            ? 'sp-reader-fullscreen'
            : 'sp-reader-details-mode'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={paper.title}
      >
        {showPdf && activePdf ? (
          <>
            <header className="sp-reader-fullscreen-header">
              <div className="sp-reader-fullscreen-heading">
                <button
                  type="button"
                  className="sp-reader-back-button"
                  onClick={() => setShowPdf(false)}
                >
                  ← Back to publication details
                </button>

                <h2>{paper.title}</h2>
              </div>

              <div className="sp-reader-fullscreen-actions">
                <button
                  type="button"
                  className={`sp-reader-save ${
                    isSaved ? 'is-saved' : ''
                  }`}
                  onClick={toggleSaved}
                  aria-pressed={isSaved}
                >
                  {isSaved
                    ? '✓ Saved'
                    : '+ Save to library'}
                </button>

                <a
                  href={activePdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-reader-external"
                  title="The academic source may open or download the PDF"
                >
                  Open external PDF ↗
                </a>

                <button
                  type="button"
                  className="sp-reader-close"
                  onClick={() => onClose?.()}
                  aria-label="Close reader"
                >
                  ×
                </button>
              </div>
            </header>

            <div
              style={{
                padding: '12px 20px',
                background: '#faf8f5',
                borderBottom: '1px solid #e5ddd7',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                fontSize: '13px',
                color: '#655b58',
                flexShrink: 0,
              }}
            >
              <strong>PDF source:</strong>

              {pdfSources.length > 1 ? (
                <select
                  value={activePdf.url}
                  onChange={(event) =>
                    setSelectedPdf(event.target.value)
                  }
                  aria-label="Choose PDF source"
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #ded5cf',
                    borderRadius: '8px',
                    background: '#fff',
                    maxWidth: '100%',
                  }}
                >
                  {pdfSources.map((source, index) => (
                    <option
                      key={source.url}
                      value={source.url}
                    >
                      {index + 1}.{' '}
                      {source.source || 'Academic source'}
                    </option>
                  ))}
                </select>
              ) : (
                <span>
                  {activePdf.source || 'Academic source'}
                </span>
              )}

              <span>
                If the PDF fails to load, try another
                reading source.
              </span>

              {resourceUrl && (
                <a
                  href={resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#702D40',
                    fontWeight: 600,
                  }}
                >
                  Original publication ↗
                </a>
              )}
            </div>

            <div
              className="sp-reader-pdf-view"
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              <PDFViewer
                key={activePdf.url}
                url={activePdf.url}
                onViewSources={goToReadingSources}
              />
            </div>

            <footer className="sp-reader-footer">
              <span>
                ScholarPath · Research Reader
              </span>

              <button
                type="button"
                onClick={goToReadingSources}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#702D40',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                PDF not loading? View other sources →
              </button>
            </footer>
          </>
        ) : (
          <>
            <header className="sp-reader-header">
              <div className="sp-reader-heading">
                <span className="sp-research-eyebrow">
                  SCHOLARPATH · PUBLICATION DETAILS
                </span>

                <div className="sp-reader-publication-type">
                  {paper.type || 'Research resource'}

                  {paper.year
                    ? ` · ${paper.year}`
                    : ''}
                </div>

                <h2>{paper.title}</h2>

                {authors && (
                  <p className="sp-reader-authors">
                    {authors}
                  </p>
                )}

                {paper.journal && (
                  <p className="sp-reader-journal">
                    {paper.journal}
                  </p>
                )}

                <div className="sp-reader-badges">
                  {paper.field && (
                    <span className="sp-reader-field-badge">
                      {paper.field}
                    </span>
                  )}

                  {paper.level && (
                    <span
                      className={`sp-reader-level-badge ${difficulty}`}
                    >
                      {paper.level}
                    </span>
                  )}

                  {paper.openAccess === true && (
                    <span className="sp-reader-access-badge">
                      Open access
                    </span>
                  )}

                  {hasPdf && (
                    <span className="sp-reader-pdf-badge">
                      {isDynamic
                        ? 'PDF source reported'
                        : 'PDF link provided'}
                    </span>
                  )}

                  {isDynamic && (
                    <span className="sp-reader-field-badge">
                      OpenAlex
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="sp-reader-close"
                onClick={() => onClose?.()}
                aria-label="Close publication details"
              >
                ×
              </button>
            </header>

            <div className="sp-reader-details-content">
              <section className="sp-reader-about">
                <span className="sp-research-eyebrow">
                  BEFORE YOU BEGIN
                </span>

                <h3>About this publication</h3>

                <p>{paper.description}</p>
              </section>

              {paper.learningOutcomes?.length > 0 && (
                <section className="sp-reader-learning">
                  <h3>What you will learn</h3>

                  <ul className="sp-reader-outcomes">
                    {paper.learningOutcomes.map(
                      (outcome, index) => (
                        <li key={index}>
                          <span className="sp-reader-outcome-icon">
                            ✓
                          </span>

                          <span>{outcome}</span>
                        </li>
                      )
                    )}
                  </ul>
                </section>
              )}

              {paper.keywords?.length > 0 && (
                <section className="sp-reader-keywords-section">
                  <h3>Research keywords</h3>

                  <div className="sp-reader-keywords">
                    {paper.keywords.map(
                      (keyword, index) => (
                        <span key={`${keyword}-${index}`}>
                          {keyword}
                        </span>
                      )
                    )}
                  </div>
                </section>
              )}

              <div className="sp-reader-reading-tip">
                <strong>Reading guidance</strong>

                <p>
                  Start with the abstract or
                  introduction. Identify the main
                  ideas, research questions and
                  unfamiliar concepts before
                  exploring the full publication.
                </p>
              </div>

              {paper.doi && (
                <div className="sp-reader-doi">
                  <strong>DOI</strong>

                  <a
                    href={doiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {paper.doi} ↗
                  </a>
                </div>
              )}

              <section
                ref={readingSourcesRef}
                tabIndex={-1}
                style={sourcePanelStyle}
                aria-label="Reading sources"
              >
                <span className="sp-research-eyebrow">
                  ACCESS THE PUBLICATION
                </span>

                <h3 style={{ margin: 0 }}>
                  Reading sources
                </h3>

                <p
                  style={{
                    margin: 0,
                    fontSize: '14px',
                    lineHeight: 1.7,
                    color: '#655b58',
                  }}
                >
                  Choose how you would like to
                  access this publication.
                  Availability depends on the
                  original academic source.
                </p>

                {loadingSources && (
                  <div
                    className="sp-reader-reading-tip"
                    role="status"
                    aria-live="polite"
                  >
                    <strong>
                      Retrieving reading sources...
                    </strong>

                    <p>
                      ScholarPath is requesting the
                      latest publication information
                      from OpenAlex.
                    </p>
                  </div>
                )}

                {sourceError && (
                  <div
                    className="sp-reader-no-pdf"
                    role="alert"
                  >
                    <p>{sourceError}</p>

                    <button
                      type="button"
                      className="sp-reader-back-button"
                      onClick={() =>
                        setRetryCount(
                          (previous) => previous + 1
                        )
                      }
                    >
                      Refresh reading sources ↻
                    </button>
                  </div>
                )}

                {resourceUrl && (
                  <article style={sourceCardStyle}>
                    <strong style={{ color: '#19283D' }}>
                      Original publication
                    </strong>

                    <p
                      style={{
                        margin: '8px 0',
                        fontSize: '13px',
                        lineHeight: 1.6,
                      }}
                    >
                      Visit the original publisher
                      or publication page for
                      available reading formats,
                      full-text access and citation
                      information.
                    </p>

                    <a
                      href={resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sp-reader-external"
                    >
                      Visit original publication ↗
                    </a>
                  </article>
                )}

                {!loadingSources && pdfSources.length > 0 && (
                  <>
                    <h4
                      style={{
                        margin: '12px 0 0',
                        color: '#19283D',
                      }}
                    >
                      Direct PDF sources
                    </h4>

                    {pdfSources.map((source, index) => (
                      <article
                        key={source.url}
                        style={sourceCardStyle}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px',
                          }}
                        >
                          <strong style={{ color: '#19283D' }}>
                            PDF source {index + 1}
                          </strong>

                          <span className="sp-reader-pdf-badge">
                            Not verified
                          </span>
                        </div>

                        <p
                          style={{
                            margin: '8px 0',
                            fontSize: '13px',
                            lineHeight: 1.6,
                          }}
                        >
                          {source.source || 'Academic repository'}
                        </p>

                        <div style={sourceActionsStyle}>
                          <button
                            type="button"
                            className="sp-reader-open-pdf-button"
                            onClick={() => openPdf(source.url)}
                          >
                            Read in ScholarPath
                          </button>

                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="sp-reader-external"
                            title="The academic source may open or download the PDF"
                          >
                            Open PDF externally ↗
                          </a>
                        </div>
                      </article>
                    ))}
                  </>
                )}

                {!loadingSources &&
                  groupedPublications.length > 0 && (
                    <>
                      <div
                        style={{
                          marginTop: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        <h4
                          style={{
                            margin: 0,
                            color: '#19283D',
                          }}
                        >
                          Alternative academic sources
                        </h4>

                        <span
                          style={{
                            fontSize: '12px',
                            color: '#756b67',
                          }}
                        >
                          {groupedPublications.length}{' '}
                          {groupedPublications.length === 1
                            ? 'repository'
                            : 'repositories'}
                          {' · '}
                          {alternativePublications.length}{' '}
                          {alternativePublications.length === 1
                            ? 'location'
                            : 'locations'}
                        </span>
                      </div>

                      {groupedPublications.map((group) => (
                        <AcademicSourceGroup
                          key={`${paper.id}-${group.id}`}
                          group={group}
                        />
                      ))}
                    </>
                  )}

                {!loadingSources && !hasPdf && (
                  <div className="sp-reader-no-pdf">
                    <strong>
                      No direct PDF source reported
                    </strong>

                    <p>
                      A direct PDF link is not
                      currently reported in our
                      publication data. Full-text
                      access may still be available
                      through the original
                      publication or an alternative
                      academic repository.
                    </p>
                  </div>
                )}

                {!loadingSources && hasPdf && isDynamic && (
                  <div className="sp-reader-reading-tip">
                    <strong>
                      Having trouble opening a PDF?
                    </strong>

                    <p>
                      Some reported links may be
                      outdated or restricted.
                      Try another PDF source or
                      visit the original
                      publication.
                    </p>
                  </div>
                )}
              </section>
            </div>

            <div
              className="sp-reader-details-actions"
              style={{
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <button
                type="button"
                className="sp-reader-open-pdf-button"
                onClick={goToReadingSources}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Z" />
                  <path d="M12 6v14" />
                </svg>

                Reading options
              </button>

              {hasPdf && !loadingSources && !isDynamic && (
                <button
                  type="button"
                  className="sp-reader-save"
                  onClick={() => openPdf(activePdf.url)}
                >
                  Open PDF
                </button>
              )}

              <button
                type="button"
                className={`sp-reader-save ${
                  isSaved ? 'is-saved' : ''
                }`}
                onClick={toggleSaved}
                aria-pressed={isSaved}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={isSaved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 4h12v17l-6-4-6 4V4Z" />
                </svg>

                {isSaved
                  ? 'Saved to library'
                  : 'Save to library'}
              </button>

              {resourceUrl && (
                <a
                  href={resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-reader-external"
                >
                  Original publication ↗
                </a>
              )}
            </div>

            <footer className="sp-reader-footer">
              <span>
                ScholarPath · Research Journey
              </span>

              <span>
                Credit original authors.
              </span>
            </footer>
          </>
        )}
      </section>
    </div>
  )
}

export default PaperReader
