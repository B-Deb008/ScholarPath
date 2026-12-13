
import { researchFields } from './researchFields'

const disciplineDetails = {
  'Engineering & Technology': {
    icon: '⚙',
    description:
      'Explore technology, engineering systems, computing, and innovation.',
    color: 'blue',
  },

  'Medicine & Health': {
    icon: '✚',
    description:
      'Discover medical science, healthcare, and human wellbeing.',
    color: 'rose',
  },

  'Natural Sciences': {
    icon: '✧',
    description:
      'Investigate the natural world through scientific discovery.',
    color: 'green',
  },

  'Business & Economics': {
    icon: '◈',
    description:
      'Understand markets, organizations, finance, and entrepreneurship.',
    color: 'gold',
  },

  'Social Sciences': {
    icon: '◎',
    description:
      'Study human behaviour, societies, and global relationships.',
    color: 'purple',
  },

  'Arts & Humanities': {
    icon: '✦',
    description:
      'Explore culture, history, philosophy, and creative expression.',
    color: 'burgundy',
  },

  'Law & Public Policy': {
    icon: '⚖',
    description:
      'Examine justice, governance, rights, and public policy.',
    color: 'slate',
  },

  'Agriculture & Food Sciences': {
    icon: '❀',
    description:
      'Explore food systems, agriculture, and sustainable resources.',
    color: 'green',
  },

  'Architecture & Design': {
    icon: '▧',
    description:
      'Discover the relationship between design, space, and society.',
    color: 'gold',
  },

  'Education & Learning': {
    icon: '▤',
    description:
      'Research teaching, learning, and educational development.',
    color: 'blue',
  },

  'Media & Communication': {
    icon: '◉',
    description:
      'Study digital media, journalism, and communication.',
    color: 'rose',
  },

  'Interdisciplinary Studies': {
    icon: '✳',
    description:
      'Connect multiple academic fields to explore new questions.',
    color: 'purple',
  },
}

function DisciplineExplorer({
  selectedDiscipline,
  onSelectDiscipline,
  onExploreTopics,
}) {
  const disciplines = Object.keys(researchFields)

  const handleSelect = (discipline) => {
    onSelectDiscipline?.(discipline)
    onExploreTopics?.(discipline)
  }

  return (
    <section className="sp-discipline-explorer">
      <div className="sp-research-section-header">
        <div>
          <span className="sp-research-eyebrow">
            EXPLORE YOUR POSSIBILITIES
          </span>

          <h2>Where does your curiosity lead?</h2>

          <p>
            Every research journey begins with an interest.
            Choose a discipline to discover its academic fields
            and research opportunities.
          </p>
        </div>

        <span className="sp-discipline-count">
          {disciplines.length} disciplines
        </span>
      </div>

      <div className="sp-discipline-grid">
        {disciplines.map((discipline, index) => {
          const details = disciplineDetails[discipline]

          const isSelected =
            selectedDiscipline === discipline

          const fieldCount =
            researchFields[discipline].length

          return (
            <button
              type="button"
              key={discipline}
              className={`sp-discipline-card ${
                isSelected ? 'is-selected' : ''
              }`}
              data-color={details.color}
              onClick={() => handleSelect(discipline)}
              aria-pressed={isSelected}
            >
              <div className="sp-discipline-card-top">
                <span className="sp-discipline-card-icon">
                  {details.icon}
                </span>

                <span className="sp-discipline-card-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="sp-discipline-card-content">
                <h3>{discipline}</h3>

                <p>{details.description}</p>
              </div>

              <div className="sp-discipline-card-footer">
                <span>
                  {fieldCount} research areas
                </span>

                <span
                  className="sp-discipline-card-arrow"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default DisciplineExplorer
