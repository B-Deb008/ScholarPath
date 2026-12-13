import { useState } from 'react'
import { researchFields } from './researchFields'
import { researchPapers } from './papers'

import ResearchHero from './ResearchHero'
import DisciplineExplorer from './DisciplineExplorer'
import PaperDiscovery from './PaperDiscovery'
import ResearchLibrary from './ResearchLibrary'
import PaperReader from './PaperReader'
import ResearchRecommendations from './ResearchRecommendations'

import '../../styles/research.css'

function ResearchJourney({
  studentProfile = null,
  onEditProfile,
  savedPapers = [],
  savedPaperDetails = {},
  libraryDetails = {},
  libraryLoading = false,
  libraryError = '',
  libraryReady = false,
  onToggleSavedPaper,
  onUpdateLibraryPaper,
  onReloadLibrary,
  initialTab = 'discover',
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [fieldView, setFieldView] = useState('disciplines')

  const [selectedDiscipline, setSelectedDiscipline] =
    useState(null)

  const [selectedTopic, setSelectedTopic] = useState(null)
  const [selectedInterests, setSelectedInterests] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [readingPaper, setReadingPaper] = useState(null)

  const changeTab = (tab) => {
    setActiveTab(tab)
  }

  const openDiscipline = (discipline) => {
    if (!researchFields[discipline]) return

    setSelectedDiscipline(discipline)
    setSelectedTopic(null)
    setFieldView('subfields')
    setActiveTab('fields')
  }

  const openTopic = (topic) => {
    setSelectedTopic(topic)
    setFieldView('topic')
  }

  const backToDisciplines = () => {
    setFieldView('disciplines')
    setSelectedDiscipline(null)
    setSelectedTopic(null)
  }

  const backToSubfields = () => {
    setFieldView('subfields')
    setSelectedTopic(null)
  }

  const toggleInterest = (topic) => {
    setSelectedInterests((previous) =>
      previous.includes(topic)
        ? previous.filter((item) => item !== topic)
        : [...previous, topic]
    )
  }

  const toggleSavedPaper = async (paperOrId) => {
    if (!onToggleSavedPaper) return false

    return await onToggleSavedPaper(paperOrId)
  }

  const searchTopicPapers = () => {
    if (!selectedTopic) return

    setSearchQuery(selectedTopic)
    setSelectedInterests([selectedTopic])
    changeTab('papers')
  }

  const exploreRecommendedTopic = (topic = '') => {
    setSearchQuery(topic)
    changeTab('papers')
  }

  const relatedResources = selectedTopic
    ? researchPapers.filter((paper) => {
        const topic = selectedTopic.toLowerCase()
        const field = paper.field.toLowerCase()

        return (
          field.includes(topic) ||
          topic.includes(field)
        )
      })
    : []

  const tabs = [
    { id: 'discover', label: 'Discover' },
    { id: 'recommended', label: 'Recommended for You' },
    { id: 'fields', label: 'Explore Fields' },
    { id: 'papers', label: 'Research Resources' },
    { id: 'library', label: 'My Library' },
  ]

  return (
    <main className="sp-research-hub">
      <ResearchHero
        onSearch={(query) => {
          setSearchQuery(query)
          setSelectedInterests([])
          changeTab('papers')
        }}
        onNavigate={changeTab}
      />

      <nav
        className="sp-research-tabs"
        aria-label="Research navigation"
      >
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.id}
            className={`sp-research-tab ${
              activeTab === tab.id ? 'is-active' : ''
            }`}
            onClick={() => changeTab(tab.id)}
          >
            {tab.label}

            {tab.id === 'library' &&
              savedPapers.length > 0 && (
                <span className="sp-research-tab-count">
                  {savedPapers.length}
                </span>
              )}
          </button>
        ))}
      </nav>

      <div className="sp-research-tab-content">
        {activeTab === 'discover' && (
          <div className="sp-research-discover">
            <div className="sp-research-intro">
              <span className="sp-research-eyebrow">
                YOUR ACADEMIC EXPLORATION
              </span>

              <h2>Find your place in research.</h2>

              <p>
                Explore academic disciplines, discover
                specialized research areas, and begin
                building your own research journey.
              </p>

              <div className="sp-research-intro-stats">
                <div>
                  <strong>
                    {Object.keys(researchFields).length}
                  </strong>
                  <span>Disciplines</span>
                </div>

                <div>
                  <strong>
                    {Object.values(researchFields).reduce(
                      (total, fields) =>
                        total + fields.length,
                      0
                    )}
                  </strong>
                  <span>Research areas</span>
                </div>

                <div>
                  <strong>
                    {selectedInterests.length}
                  </strong>
                  <span>Your interests</span>
                </div>
              </div>

              <button
                type="button"
                className="sp-research-primary-button"
                onClick={() => {
                  backToDisciplines()
                  changeTab('fields')
                }}
              >
                Explore academic fields →
              </button>
            </div>

            <div className="sp-research-discover-actions">
              <button
                type="button"
                className="sp-research-action-card"
                onClick={() => {
                  backToDisciplines()
                  changeTab('fields')
                }}
              >
                <span>01 / EXPLORE</span>

                <h3>Discover your research interests</h3>

                <p>
                  Browse disciplines and explore
                  specialized academic subjects.
                </p>

                <strong>Explore fields ↗</strong>
              </button>

              <button
                type="button"
                className="sp-research-action-card"
                onClick={() => changeTab('papers')}
              >
                <span>02 / DISCOVER</span>

                <h3>Find research resources</h3>

                <p>
                  Search academic resources and
                  discover new areas of knowledge.
                </p>

                <strong>Discover resources ↗</strong>
              </button>

              <button
                type="button"
                className="sp-research-action-card"
                onClick={() => changeTab('library')}
              >
                <span>03 / ORGANIZE</span>

                <h3>Build your personal library</h3>

                <p>
                  Save useful resources and return
                  to them whenever you need.
                </p>

                <strong>Open library ↗</strong>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'recommended' && (
          <ResearchRecommendations
            studentProfile={studentProfile}
            selectedInterests={selectedInterests}
            savedPapers={savedPapers}
            onToggleSavedPaper={toggleSavedPaper}
            onOpenPaper={setReadingPaper}
            onEditProfile={onEditProfile}
            onExplore={exploreRecommendedTopic}
          />
        )}

        {activeTab === 'fields' && (
          <>
            {fieldView === 'disciplines' && (
              <DisciplineExplorer
                selectedDiscipline={selectedDiscipline}
                onSelectDiscipline={openDiscipline}
              />
            )}

            {fieldView === 'subfields' &&
              selectedDiscipline && (
                <section className="sp-field-detail">
                  <button
                    type="button"
                    className="sp-field-back"
                    onClick={backToDisciplines}
                  >
                    ← All disciplines
                  </button>

                  <div className="sp-field-detail-hero">
                    <span className="sp-research-eyebrow">
                      ACADEMIC DISCIPLINE
                    </span>

                    <h2>{selectedDiscipline}</h2>

                    <p>
                      Explore the specialized research
                      areas within this discipline.
                      Choose a subject to continue
                      your research journey.
                    </p>

                    <span>
                      {researchFields[selectedDiscipline].length}
                      {' '}research areas
                    </span>
                  </div>

                  <div className="sp-field-subfield-grid">
                    {researchFields[selectedDiscipline].map(
                      (topic, index) => (
                        <button
                          type="button"
                          key={topic}
                          className="sp-field-subfield-card"
                          onClick={() => openTopic(topic)}
                        >
                          <span>
                            {String(index + 1).padStart(
                              2,
                              '0'
                            )}
                          </span>

                          <h3>{topic}</h3>

                          <p>
                            Discover research directions,
                            scholarly resources, and
                            opportunities to learn more.
                          </p>

                          <strong>
                            Explore this area ↗
                          </strong>
                        </button>
                      )
                    )}
                  </div>
                </section>
              )}

            {fieldView === 'topic' && selectedTopic && (
              <section className="sp-field-topic-detail">
                <button
                  type="button"
                  className="sp-field-back"
                  onClick={backToSubfields}
                >
                  ← Back to {selectedDiscipline}
                </button>

                <div className="sp-field-detail-hero">
                  <span className="sp-research-eyebrow">
                    RESEARCH AREA
                  </span>

                  <h2>{selectedTopic}</h2>

                  <p>
                    Explore this academic area,
                    discover related publications,
                    and develop your research interests.
                  </p>
                </div>

                <div className="sp-field-topic-layout">
                  <article className="sp-field-topic-panel">
                    <span className="sp-research-eyebrow">
                      BEGIN YOUR EXPLORATION
                    </span>

                    <h3>Explore {selectedTopic}</h3>

                    <p>
                      Start by learning the fundamental
                      concepts of this subject. Explore
                      scholarly literature, identify
                      questions that interest you, and
                      discover how researchers approach
                      problems in this field.
                    </p>

                    <button
                      type="button"
                      className="sp-research-primary-button"
                      onClick={() =>
                        toggleInterest(selectedTopic)
                      }
                    >
                      {selectedInterests.includes(
                        selectedTopic
                      )
                        ? '✓ Added to my interests'
                        : '+ Add to my interests'}
                    </button>
                  </article>

                  <article className="sp-field-topic-panel">
                    <span className="sp-research-eyebrow">
                      RESEARCH RESOURCES
                    </span>

                    <h3>Discover academic resources</h3>

                    <p>
                      {relatedResources.length > 0
                        ? `${relatedResources.length} curated resources are available. You can also discover related publications through OpenAlex.`
                        : 'Discover real academic publications related to this research area through OpenAlex.'}
                    </p>

                    <button
                      type="button"
                      className="sp-research-primary-button"
                      onClick={searchTopicPapers}
                    >
                      Browse related resources →
                    </button>

                    <a
                      href={`https://scholar.google.com/scholar?q=${encodeURIComponent(
                        selectedTopic
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sp-field-scholar-link"
                    >
                      Search Google Scholar ↗
                    </a>
                  </article>
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === 'papers' && (
          <PaperDiscovery
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedInterests={selectedInterests}
            savedPapers={savedPapers}
            savedPaperDetails={savedPaperDetails}
            onToggleSavedPaper={toggleSavedPaper}
            onOpenPaper={setReadingPaper}
          />
        )}

        {activeTab === 'library' && (
          <ResearchLibrary
            savedPapers={savedPapers}
            savedPaperDetails={savedPaperDetails}
            libraryDetails={libraryDetails}
            libraryLoading={libraryLoading}
            libraryError={libraryError}
            libraryReady={libraryReady}
            onToggleSavedPaper={toggleSavedPaper}
            onUpdateLibraryPaper={onUpdateLibraryPaper}
            onReloadLibrary={onReloadLibrary}
            onExplorePapers={() => changeTab('papers')}
            onOpenPaper={setReadingPaper}
          />
        )}
      </div>

      {readingPaper && (
        <PaperReader
          paper={readingPaper}
          isSaved={savedPapers.some(
            (id) => String(id) === String(readingPaper.id)
          )}
          onToggleSavedPaper={() =>
            toggleSavedPaper(readingPaper)
          }
          onClose={() => setReadingPaper(null)}
        />
      )}
    </main>
  )
}

export default ResearchJourney