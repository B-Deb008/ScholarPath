import { useState, useRef } from 'react'
import { researchPapers } from './papers'
import PaperReader from './PaperReader'
import '../../styles/library.css'

function ResearchLibrary({
  savedPapers = [],
  savedPaperDetails = {},
  libraryDetails = {},
  libraryLoading = false,
  libraryError = '',
  libraryReady = false,
  onToggleSavedPaper,
  onUpdateLibraryPaper,
  onReloadLibrary,
  onExplorePapers,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [fieldFilter, setFieldFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [collectionFilter, setCollectionFilter] = useState('all')
  const [sortBy, setSortBy] = useState('recent')
  const [activePaper, setActivePaper] = useState(null)
  const [editingNotes, setEditingNotes] = useState(null)
  const [removePaper, setRemovePaper] = useState(null)

  const [notesDrafts, setNotesDrafts] = useState({})
  const [collectionDrafts, setCollectionDrafts] = useState({})
  const [isUpdating, setIsUpdating] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const operationLock = useRef(false)

  const savedResources = [...new Set(savedPapers)]
    .map((id) => {
      const curatedPaper = researchPapers.find(
        (paper) => String(paper.id) === String(id)
      )

      return curatedPaper || savedPaperDetails[id]
    })
    .filter(Boolean)

  const getDetails = (id) => {
    const details = libraryDetails[id] || {}

    return {
      status:
        !details.reading_status ||
        details.reading_status === 'To Read'
          ? 'Not started'
          : details.reading_status,

      notes: details.notes || '',
      collection: details.collection_name || '',
    }
  }

  const getNotesDraft = (id) => {
    return notesDrafts[id] ?? getDetails(id).notes
  }

  const getCollectionDraft = (id) => {
    return collectionDrafts[id] ?? getDetails(id).collection
  }

  const updateDetails = async (id, changes) => {
    if (
      !libraryReady ||
      !onUpdateLibraryPaper ||
      operationLock.current
    ) {
      return false
    }

    const updates = {}

    if (changes.status !== undefined) {
      updates.reading_status =
        changes.status === 'Not started'
          ? 'To Read'
          : changes.status
    }

    if (changes.notes !== undefined) {
      updates.notes = changes.notes
    }

    if (changes.collection !== undefined) {
      updates.collection_name =
        changes.collection.trim() || null
    }

    operationLock.current = true
    setIsUpdating(true)
    setFeedback(null)

    try {
      const success = await onUpdateLibraryPaper(
        id,
        updates
      )

      if (!success) {
        setFeedback({
          type: 'error',
          message: 'Unable to save changes. Please try again.',
        })

        return false
      }

      setFeedback({
        type: 'success',
        message: 'Your changes have been saved.',
      })

      return true
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error.message || 'Unable to save changes.',
      })

      return false
    } finally {
      operationLock.current = false
      setIsUpdating(false)
    }
  }

  const saveNotes = async (id) => {
    const notes = getNotesDraft(id)

    const success = await updateDetails(id, {
      notes,
    })

    if (success) {
      setNotesDrafts((previous) => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })
    }
  }

  const saveCollection = async (id) => {
    const collection = getCollectionDraft(id).trim()

    const success = await updateDetails(id, {
      collection,
    })

    if (success) {
      setCollectionDrafts((previous) => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })
    }
  }

  const fields = [
    ...new Set(
      savedResources
        .map((paper) => paper.field)
        .filter(Boolean)
    ),
  ].sort()

  const levels = [
    ...new Set(
      savedResources.map((paper) => paper.level)
    ),
  ].filter(Boolean)

  const collections = [
    ...new Set(
      savedResources
        .map((paper) => getDetails(paper.id).collection)
        .filter(Boolean)
    ),
  ].sort()

  const readingCount = savedResources.filter(
    (paper) => getDetails(paper.id).status === 'Reading'
  ).length

  const completedCount = savedResources.filter(
    (paper) => getDetails(paper.id).status === 'Completed'
  ).length

  const filteredResources = savedResources
    .filter((paper) => {
      const query = searchQuery.trim().toLowerCase()
      const details = getDetails(paper.id)

      const searchableText = [
        paper.title,
        paper.field,
        paper.discipline,
        paper.description,
        paper.authors,
        paper.journal,
        paper.keywords,
        paper.doi,
        paper.source,
        details.notes,
        details.collection,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (
        searchableText.includes(query) &&
        (fieldFilter === 'all' ||
          paper.field === fieldFilter) &&
        (levelFilter === 'all' ||
          paper.level === levelFilter) &&
        (statusFilter === 'all' ||
          details.status === statusFilter) &&
        (collectionFilter === 'all' ||
          details.collection === collectionFilter)
      )
    })
    .sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title)
      }

      if (sortBy === 'year') {
        return (b.year || 0) - (a.year || 0)
      }

      return 0
    })

  const resetFilters = () => {
    setSearchQuery('')
    setFieldFilter('all')
    setLevelFilter('all')
    setStatusFilter('all')
    setCollectionFilter('all')
    setSortBy('recent')
  }

  const openReader = async (paper) => {
    const details = getDetails(paper.id)

    if (details.status === 'Not started') {
      await updateDetails(paper.id, {
        status: 'Reading',
      })
    }

    setActivePaper(paper)
  }

  const togglePaper = async (paper) => {
    if (
      !paper ||
      !onToggleSavedPaper ||
      operationLock.current
    ) {
      return false
    }

    operationLock.current = true
    setIsUpdating(true)

    try {
      return await onToggleSavedPaper(paper)
    } finally {
      operationLock.current = false
      setIsUpdating(false)
    }
  }

  const confirmRemove = async () => {
    if (!removePaper) return

    const id = removePaper.id

    const success = await togglePaper(removePaper)

    if (success) {
      setNotesDrafts((previous) => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })

      setCollectionDrafts((previous) => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })

      if (editingNotes === id) {
        setEditingNotes(null)
      }

      setRemovePaper(null)

      setFeedback({
        type: 'success',
        message: 'Resource removed from your library.',
      })
    }
  }

  const smallSaveButtonStyle = {
    alignSelf: 'flex-start',
    fontSize: '12px',
    padding: '8px 13px',
    marginTop: '8px',
  }

  return (
    <section className="sp-my-library">
      <header className="ml-heading">
        <span className="ml-eyebrow">
          YOUR ACADEMIC WORKSPACE / LIBRARY
        </span>

        <h1>My Research Library</h1>

        <p>
          A personal space to collect knowledge, organize
          your discoveries and develop your academic interests.
        </p>
      </header>

      {feedback && (
        <div
          role={
            feedback.type === 'error'
              ? 'alert'
              : 'status'
          }
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            marginBottom: '18px',
            borderRadius: '8px',
            background:
              feedback.type === 'error'
                ? '#fff1f0'
                : '#edf7f0',
            color:
              feedback.type === 'error'
                ? '#a12626'
                : '#286343',
            fontSize: '13px',
          }}
        >
          <span>{feedback.message}</span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'inherit',
              fontSize: '20px',
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        </div>
      )}

      <div className="ml-summary">
        <div className="ml-summary-card">
          <span>Saved resources</span>
          <strong>
            {libraryLoading ? '—' : savedResources.length}
          </strong>
          <p>Your personal collection</p>
        </div>

        <div className="ml-summary-card">
          <span>Currently reading</span>
          <strong>
            {libraryLoading ? '—' : readingCount}
          </strong>
          <p>Resources in progress</p>
        </div>

        <div className="ml-summary-card">
          <span>Completed</span>
          <strong>
            {libraryLoading ? '—' : completedCount}
          </strong>
          <p>Reading milestones achieved</p>
        </div>
      </div>

      {libraryLoading ? (
        <div className="ml-empty" role="status">
          <h2>Preparing your library...</h2>

          <p>
            Retrieving your saved academic resources.
          </p>
        </div>
      ) : !libraryReady ? (
        <div className="ml-empty">
          <h2>Unable to load your library</h2>

          <p>
            {libraryError ||
              'Your research library is temporarily unavailable.'}
          </p>

          <button
            type="button"
            className="ml-primary-button"
            onClick={() => onReloadLibrary?.()}
          >
            Try again
          </button>
        </div>
      ) : savedResources.length === 0 ? (
        <div className="ml-empty">
          <div className="ml-empty-icon">
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4h4v16H4z" />
              <path d="M10 4h4v16h-4z" />
              <path d="m16 5 4-1 4 15-4 1z" />
            </svg>
          </div>

          <h2>Every discovery begins somewhere.</h2>

          <p>
            Your library is empty. Explore research resources
            and save the ones that inspire you.
          </p>

          <button
            type="button"
            className="ml-primary-button"
            onClick={() => onExplorePapers?.()}
          >
            Explore Research Resources →
          </button>
        </div>
      ) : (
        <>
          <div className="ml-toolbar">
            <div className="ml-toolbar-heading">
              <div>
                <h2>Your saved collection</h2>

                <p>
                  Organize your resources your way.
                </p>
              </div>

              <button
                type="button"
                className="ml-outline-button"
                onClick={() => onExplorePapers?.()}
              >
                + Discover more
              </button>
            </div>

            <input
              type="search"
              className="ml-search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search titles, topics, collections or notes..."
              aria-label="Search your library"
            />

            <div className="ml-status-tabs">
              {[
                ['all', 'All resources'],
                ['Not started', 'Not started'],
                ['Reading', 'Reading'],
                ['Completed', 'Completed'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={
                    statusFilter === value ? 'active' : ''
                  }
                  onClick={() => setStatusFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ml-filters">
              <select
                value={fieldFilter}
                aria-label="Filter by academic field"
                onChange={(event) =>
                  setFieldFilter(event.target.value)
                }
              >
                <option value="all">All fields</option>

                {fields.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>

              <select
                value={levelFilter}
                aria-label="Filter by difficulty"
                onChange={(event) =>
                  setLevelFilter(event.target.value)
                }
              >
                <option value="all">
                  All difficulty levels
                </option>

                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>

              <select
                value={collectionFilter}
                aria-label="Filter by collection"
                onChange={(event) =>
                  setCollectionFilter(event.target.value)
                }
              >
                <option value="all">All collections</option>

                {collections.map((collection) => (
                  <option
                    key={collection}
                    value={collection}
                  >
                    {collection}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                aria-label="Sort saved resources"
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
              >
                <option value="recent">
                  Recently saved
                </option>

                <option value="title">
                  Title A–Z
                </option>

                <option value="year">
                  Publication year
                </option>
              </select>
            </div>
          </div>

          <div className="ml-results-heading">
            <span>
              {filteredResources.length} of{' '}
              {savedResources.length} resources
            </span>

            <button
              type="button"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>

          {filteredResources.length === 0 ? (
            <div className="ml-empty">
              <h2>No matching resources</h2>

              <p>
                Try changing your search or filters.
              </p>

              <button
                type="button"
                className="ml-outline-button"
                onClick={resetFilters}
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="ml-paper-grid">
              {filteredResources.map((paper) => {
                const details = getDetails(paper.id)

                const notesDraft = getNotesDraft(paper.id)

                const collectionDraft =
                  getCollectionDraft(paper.id)

                const notesChanged =
                  notesDraft !== details.notes

                const collectionChanged =
                  collectionDraft.trim() !==
                  details.collection

                return (
                  <article
                    className="ml-paper-card"
                    key={paper.id}
                  >
                    <div className="ml-paper-top">
                      <div className="ml-paper-icon">
                        <svg
                          width="25"
                          height="25"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M6 3h8l4 4v14H6z" />
                          <path d="M14 3v5h4M9 12h6M9 16h6" />
                        </svg>
                      </div>

                      <span className="ml-saved-label">
                        ✓ Saved
                      </span>
                    </div>

                    <span className="ml-paper-field">
                      {paper.field}
                    </span>

                    <h3>{paper.title}</h3>

                    <p className="ml-paper-description">
                      {paper.description}
                    </p>

                    <div className="ml-paper-meta">
                      {paper.year && (
                        <span>{paper.year}</span>
                      )}

                      {paper.level && (
                        <span
                          className={`ml-level ${paper.level.toLowerCase()}`}
                        >
                          {paper.level}
                        </span>
                      )}

                      {paper.isDynamic && (
                        <span>OpenAlex</span>
                      )}

                      {paper.openAccess && (
                        <span>Open Access</span>
                      )}

                      {details.collection && (
                        <span className="ml-collection-label">
                          {details.collection}
                        </span>
                      )}
                    </div>

                    <div className="ml-reading-status">
                      <label htmlFor={`status-${paper.id}`}>
                        Reading status
                      </label>

                      <select
                        id={`status-${paper.id}`}
                        value={details.status}
                        disabled={isUpdating}
                        onChange={(event) =>
                          updateDetails(paper.id, {
                            status: event.target.value,
                          })
                        }
                      >
                        <option>Not started</option>
                        <option>Reading</option>
                        <option>Completed</option>
                      </select>
                    </div>

                    <div className="ml-collection-editor">
                      <label
                        htmlFor={`collection-${paper.id}`}
                      >
                        Collection
                      </label>

                      <input
                        id={`collection-${paper.id}`}
                        type="text"
                        value={collectionDraft}
                        maxLength={100}
                        disabled={isUpdating}
                        placeholder="e.g. Thesis preparation"
                        onChange={(event) =>
                          setCollectionDrafts(
                            (previous) => ({
                              ...previous,
                              [paper.id]: event.target.value,
                            })
                          )
                        }
                        onKeyDown={(event) => {
                          if (
                            event.key === 'Enter' &&
                            collectionChanged &&
                            !isUpdating
                          ) {
                            event.preventDefault()
                            saveCollection(paper.id)
                          }
                        }}
                      />

                      {collectionChanged && (
                        <button
                          type="button"
                          className="ml-outline-button"
                          style={smallSaveButtonStyle}
                          disabled={isUpdating}
                          onClick={() =>
                            saveCollection(paper.id)
                          }
                        >
                          {isUpdating
                            ? 'Saving...'
                            : 'Save collection'}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="ml-notes-button"
                      onClick={() =>
                        setEditingNotes(
                          editingNotes === paper.id
                            ? null
                            : paper.id
                        )
                      }
                    >
                      {editingNotes === paper.id
                        ? 'Hide notes'
                        : details.notes
                          ? 'Edit personal notes'
                          : '+ Add personal notes'}
                    </button>

                    {editingNotes === paper.id && (
                      <div className="ml-notes-editor">
                        <textarea
                          value={notesDraft}
                          maxLength={12000}
                          disabled={isUpdating}
                          onChange={(event) =>
                            setNotesDrafts(
                              (previous) => ({
                                ...previous,
                                [paper.id]:
                                  event.target.value,
                              })
                            )
                          }
                          placeholder="Record key findings, questions, ideas or important observations..."
                          aria-label={`Notes for ${paper.title}`}
                          rows={5}
                        />

                        <span>
                          {notesChanged
                            ? 'You have unsaved changes.'
                            : 'Your notes are up to date.'}
                        </span>

                        <button
                          type="button"
                          className="ml-primary-button"
                          style={smallSaveButtonStyle}
                          disabled={
                            isUpdating || !notesChanged
                          }
                          onClick={() =>
                            saveNotes(paper.id)
                          }
                        >
                          {isUpdating
                            ? 'Saving...'
                            : 'Save notes'}
                        </button>
                      </div>
                    )}

                    <div className="ml-paper-footer">
                      <button
                        type="button"
                        className="ml-primary-button"
                        disabled={isUpdating}
                        onClick={() => openReader(paper)}
                      >
                        Read resource →
                      </button>

                      <button
                        type="button"
                        className="ml-remove-button"
                        disabled={isUpdating}
                        onClick={() => setRemovePaper(paper)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      {activePaper && (
        <PaperReader
          paper={activePaper}
          isSaved={savedPapers.some(
            (id) =>
              String(id) === String(activePaper.id)
          )}
          onToggleSavedPaper={() =>
            togglePaper(activePaper)
          }
          onClose={() => setActivePaper(null)}
        />
      )}

      {removePaper && (
        <div className="ml-modal-overlay">
          <section
            className="ml-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ml-remove-title"
          >
            <h2 id="ml-remove-title">
              Remove saved resource?
            </h2>

            <p>
              Are you sure you want to remove
              "{removePaper.title}" from your library?
            </p>

            <p>
              Your personal notes, reading status and
              collection information for this resource
              will also be permanently removed.
            </p>

            <div className="ml-modal-actions">
              <button
                type="button"
                className="ml-outline-button"
                disabled={isUpdating}
                onClick={() => setRemovePaper(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="ml-danger-button"
                disabled={isUpdating}
                onClick={confirmRemove}
              >
                {isUpdating
                  ? 'Removing...'
                  : 'Remove resource'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}

export default ResearchLibrary