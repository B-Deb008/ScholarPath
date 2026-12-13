
import { useEffect, useState } from 'react'

function ResearchPaperCard({
  paper,
  isSaved = false,
  onToggleSaved,
  onOpenPaper,
  onRead,
}) {
  const [showFullDescription, setShowFullDescription] =
    useState(false)

  useEffect(() => {
    setShowFullDescription(false)
  }, [paper?.id])

  if (!paper) return null

  const isValidUrl = (url) =>
    typeof url === 'string' &&
    /^https?:\/\//i.test(url)

  const hasPdf =
    isValidUrl(paper.pdfUrl) ||
    (paper.pdfSources || []).some((source) =>
      isValidUrl(source?.url)
    )

  const resourceUrl = [
    paper.originalPublication,
    paper.link,
    paper.pdfUrl,
  ].find(isValidUrl)

  const openReader = onOpenPaper || onRead

  const isDynamic =
    paper.isDynamic ||
    String(paper.id || '').startsWith('openalex-')

  const isResearchPaper = Boolean(
    isDynamic ||
    paper.authors ||
    paper.journal ||
    paper.doi ||
    hasPdf
  )

  const authors = Array.isArray(paper.authors)
    ? paper.authors.join(', ')
    : paper.authors || paper.author

  const difficulty = (
    paper.level || 'Unclassified'
  ).toLowerCase()

  const description =
    paper.description ||
    'Explore this academic resource to learn more about its topic and findings.'

  const descriptionLimit = 260

  const isLongDescription =
    description.length > descriptionLimit

  const shortenedDescription = isLongDescription
    ? description
        .slice(0, descriptionLimit)
        .replace(/\s+\S*$/, '') + '...'
    : description

  return (
    <article
      className="paper-card sp-academic-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div className="paper-card-top">
        <span className="paper-field">
          {paper.field || 'General Research'}
        </span>

        <button
          type="button"
          className={`sp-paper-save-button ${
            isSaved ? 'is-saved' : ''
          }`}
          onClick={() => onToggleSaved?.()}
          aria-label={
            isSaved
              ? 'Remove from library'
              : 'Save to library'
          }
          aria-pressed={isSaved}
          title={
            isSaved
              ? 'Remove from library'
              : 'Save to library'
          }
        >
          <svg
            width="19"
            height="19"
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
        </button>
      </div>

      <div className="sp-paper-metadata">
        {isResearchPaper
          ? paper.type || 'Research publication'
          : 'Topic search resource'}

        {paper.year && (
          <span className="paper-year">
            · {paper.year}
          </span>
        )}
      </div>

      <h3>{paper.title}</h3>

      {authors && (
        <div className="sp-paper-authors">
          {authors}
        </div>
      )}

      {paper.journal && (
        <div className="sp-paper-journal">
          {paper.journal}
        </div>
      )}

      <div
        style={{
          marginBottom: '16px',
        }}
      >
        <p
          className="sp-paper-description"
          style={{
            display: 'block',
            overflow: 'visible',
            maxHeight: 'none',
            WebkitLineClamp: 'unset',
            marginBottom: '6px',
          }}
        >
          {showFullDescription
            ? description
            : shortenedDescription}
        </p>

        {isLongDescription && (
          <button
            type="button"
            onClick={() =>
              setShowFullDescription(
                (previous) => !previous
              )
            }
            aria-expanded={showFullDescription}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '0',
              color: '#702D40',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {showFullDescription
              ? 'Show less ↑'
              : 'Show more ↓'}
          </button>
        )}
      </div>

      <div
        className="sp-paper-badges"
        style={{
          marginTop: 'auto',
          paddingTop: '8px',
        }}
      >
        <span
          className={`paper-level sp-difficulty-${difficulty}`}
        >
          {paper.level || 'Unclassified'}
        </span>

        {paper.openAccess === true && (
          <span className="sp-open-access">
            Open access
          </span>
        )}

        {hasPdf && (
          <span
            className="sp-pdf-badge"
            title="A PDF link has been reported, but accessibility depends on the original source."
          >
            {isDynamic
              ? 'PDF source reported'
              : 'PDF link provided'}
          </span>
        )}

        {isDynamic && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '6px 10px',
              borderRadius: '6px',
              background: '#f4ecee',
              color: '#702D40',
              fontSize: '11px',
              fontWeight: 600,
            }}
          >
            OpenAlex
          </span>
        )}
      </div>

      <div
        className="paper-actions sp-paper-footer"
        style={{
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {isSaved && (
          <span className="sp-paper-save-status">
            ✓ Saved to library
          </span>
        )}

        {openReader && (
          <button
            type="button"
            className="sp-paper-read-button"
            onClick={() => openReader(paper)}
          >
            <svg
              width="17"
              height="17"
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

            Read resource
          </button>
        )}

        {resourceUrl ? (
          <a
            href={resourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-paper-source-link"
          >
            {isResearchPaper
              ? 'View publication ↗'
              : 'Explore resource ↗'}
          </a>
        ) : (
          <span className="sp-paper-source-unavailable">
            Source unavailable
          </span>
        )}
      </div>
    </article>
  )
}

export default ResearchPaperCard
