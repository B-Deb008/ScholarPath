
import { researchFields } from './researchFields'

function TopicExplorer({
  selectedDiscipline = 'Engineering & Technology',
  selectedInterests = [],
  onToggleInterest,
  onExplorePapers,
}) {
  const topics = researchFields[selectedDiscipline] || []

  const selectedCount = topics.filter((topic) =>
    selectedInterests.includes(topic)
  ).length

  const handleExplorePapers = () => {
    onExplorePapers?.()
  }

  return (
    <section className="sp-topic-explorer">
      <div className="sp-research-section-header">
        <div>
          <span className="sp-research-eyebrow">
            FIND YOUR RESEARCH DIRECTION
          </span>

          <h2>Discover what interests you.</h2>

          <p>
            Explore the different research areas within your
            chosen discipline. Select the subjects that spark
            your curiosity.
          </p>
        </div>

        <div className="sp-topic-selection-counter">
          <strong>{selectedCount}</strong>
          <span>Selected topics</span>
        </div>
      </div>

      <div className="sp-topic-discipline-bar">
        <div>
          <span className="sp-topic-discipline-label">
            YOUR SELECTED DISCIPLINE
          </span>

          <h3>{selectedDiscipline}</h3>

          <p>
            {topics.length} research areas available to explore
          </p>
        </div>

        <span className="sp-topic-discipline-symbol">
          ✦
        </span>
      </div>

      <div className="sp-topic-grid">
        {topics.map((topic, index) => {
          const isSelected = selectedInterests.includes(topic)

          return (
            <button
              type="button"
              key={topic}
              className={`sp-topic-card ${
                isSelected ? 'is-selected' : ''
              }`}
              onClick={() => onToggleInterest?.(topic)}
              aria-pressed={isSelected}
            >
              <div className="sp-topic-card-top">
                <span className="sp-topic-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className="sp-topic-check">
                  {isSelected ? '✓' : '+'}
                </span>
              </div>

              <h3>{topic}</h3>

              <p>
                Explore academic publications, research
                questions, and learning resources related
                to this subject.
              </p>

              <span className="sp-topic-card-action">
                {isSelected
                  ? 'Added to interests'
                  : 'Select this interest'}
              </span>
            </button>
          )
        })}
      </div>

      <div className="sp-topic-bottom-bar">
        <div>
          <strong>
            {selectedCount === 0
              ? 'Your research interests start here'
              : `${selectedCount} research ${
                  selectedCount === 1 ? 'area' : 'areas'
                } selected`}
          </strong>

          <p>
            {selectedCount === 0
              ? 'Choose one or more topics to personalize your discovery experience.'
              : 'Ready to discover research resources related to your interests?'}
          </p>
        </div>

        <button
          type="button"
          className="sp-topic-explore-button"
          onClick={handleExplorePapers}
          disabled={selectedCount === 0}
        >
          Explore papers
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  )
}

export default TopicExplorer
