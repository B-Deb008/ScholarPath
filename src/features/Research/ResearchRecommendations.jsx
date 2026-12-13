import { useEffect, useRef, useState } from 'react'
import { researchPapers } from './papers'
import ResearchPaperCard from '../../components/ResearchPaperCard'
import { searchResearchPapers } from '../../services/api'
import { formatResearchPaper } from './PaperDiscovery'

const fieldTopics = {
  'Computer Science & IT': [
    'Artificial Intelligence',
    'Information Systems',
    'Human Computer Interaction',
    'Cybersecurity',
    'Data Science',
    'Software Engineering',
  ],

  'Engineering & Technology': [
    'Renewable Energy',
    'Robotics',
    'Sustainable Engineering',
    'Materials Science',
    'Electrical Engineering',
    'Industrial Automation',
  ],

  'Business & Management': [
    'Business Management',
    'Digital Marketing',
    'Entrepreneurship',
    'Organizational Behavior',
    'Financial Management',
    'Supply Chain Management',
  ],

  'Arts & Humanities': [
    'Literary Studies',
    'Cultural Studies',
    'Visual Arts',
    'History',
    'Philosophy',
    'Linguistics',
  ],

  'Social Sciences': [
    'Social Psychology',
    'Sociology',
    'International Relations',
    'Human Development',
    'Public Policy',
    'Social Inequality',
  ],

  'Natural Sciences': [
    'Molecular Biology',
    'Environmental Science',
    'Physics',
    'Chemistry',
    'Ecology',
    'Biotechnology',
  ],

  'Medicine & Health': [
    'Public Health',
    'Clinical Research',
    'Mental Health',
    'Medical Imaging',
    'Epidemiology',
    'Healthcare Management',
  ],

  'Agriculture & Environment': [
    'Sustainable Agriculture',
    'Climate Change',
    'Food Security',
    'Soil Science',
    'Biodiversity Conservation',
    'Environmental Management',
  ],

  Education: [
    'Educational Psychology',
    'Learning Technologies',
    'Inclusive Education',
    'Curriculum Development',
    'Higher Education',
    'Teaching Methods',
  ],

  Law: [
    'Human Rights Law',
    'International Law',
    'Constitutional Law',
    'Environmental Law',
    'Intellectual Property',
    'Cyber Law',
  ],

  'Architecture & Design': [
    'Sustainable Architecture',
    'Urban Planning',
    'Interior Design',
    'Architectural Heritage',
    'Design Thinking',
    'Landscape Architecture',
  ],
}

const colors = {
  navy: '#19283D',
  burgundy: '#702D40',
  gold: '#C5A477',
  cream: '#FAF8F5',
  border: '#E5DED5',
  muted: '#64748B',
}

const styles = {
  hero: {
    background:
      'linear-gradient(125deg, #19283D, #34445A)',
    borderRadius: '18px',
    padding: 'clamp(20px, 3vw, 28px)',
    color: '#FFFFFF',
    marginBottom: '30px',
  },

  eyebrow: {
    color: colors.burgundy,
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '1.8px',
    display: 'block',
    marginBottom: '10px',
  },

  heading: {
    fontFamily: 'Georgia, serif',
    fontSize: 'clamp(26px, 3vw, 36px)',
    fontWeight: 500,
    margin: '0 0 12px',
    lineHeight: 1.3,
  },

  description: {
    fontSize: '14px',
    lineHeight: 1.8,
    margin: '0 0 20px',
  },

  profileGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
    gap: '16px',
    marginTop: '24px',
  },

 profileCard: {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.13)',
  borderRadius: '10px',
  padding: '12px 16px',
},

  profileLabel: {
    display: 'block',
    color: '#D6C1A3',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '1px',
    marginBottom: '9px',
  },

  section: {
    marginBottom: '32px',
  },

  sectionHeading: {
    color: colors.navy,
    fontSize: '25px',
    fontFamily: 'Georgia, serif',
    fontWeight: 500,
    margin: '0 0 10px',
  },

  topicGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
    gap: '14px',
    marginTop: '20px',
  },

  notice: {
    padding: '15px 18px',
    background: colors.cream,
    border: `1px solid ${colors.border}`,
    borderRadius: '9px',
    fontSize: '13px',
    color: colors.muted,
    lineHeight: 1.7,
    marginBottom: '20px',
  },

  secondaryButton: {
    border: `1px solid ${colors.burgundy}`,
    borderRadius: '8px',
    background: '#FFFFFF',
    color: colors.burgundy,
    padding: '10px 16px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
}

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function uniqueTopics(values) {
  const seen = new Set()

  return values
    .map((value) => String(value || '').trim())
    .filter((value) => {
      const key = normalize(value)

      if (!key || seen.has(key)) return false

      seen.add(key)

      return true
    })
}

function getProfileInterests(value, academicField) {
  const rawText = Array.isArray(value)
    ? value.join(', ')
    : String(value || '')

  const text = normalize(rawText)

  if (!text) return []

  const availableTopics = uniqueTopics([
    ...getFieldTopics(academicField),
    ...Object.values(fieldTopics).flat(),
  ])

  const detectedTopics = availableTopics.filter(
    (topic) =>
      ` ${text} `.includes(
        ` ${normalize(topic)} `
      )
  )

  const interestRules = [
    {
      keywords: /\b(machine learning|deep learning|ai)\b/,
      topics: ['Artificial Intelligence'],
    },
    {
      keywords: /\b(programming|coding|software development|web development)\b/,
      topics: ['Software Engineering'],
    },
    {
      keywords: /\b(ui|ux|user experience|interface design)\b/,
      topics: ['Human Computer Interaction'],
    },
    {
      keywords: /\b(data analytics|big data|data analysis)\b/,
      topics: ['Data Science'],
    },
    {
      keywords: /\b(network security|ethical hacking|information security)\b/,
      topics: ['Cybersecurity'],
    },
    {
      keywords: /\b(mis|management information systems)\b/,
      topics: ['Information Systems'],
    },
    {
      keywords: /\b(global warming|climate crisis)\b/,
      topics: ['Climate Change'],
    },
    {
      keywords: /\b(digital learning|online learning|e learning)\b/,
      topics: ['Learning Technologies'],
    },
    {
      keywords: /\b(anxiety|depression|psychological wellbeing)\b/,
      topics: ['Mental Health'],
    },
  ]

  interestRules.forEach((rule) => {
    if (rule.keywords.test(text)) {
      detectedTopics.push(...rule.topics)
    }
  })

  const field = normalize(academicField)

  if (field === 'computer science and it') {
    if (/\b(projects?|problem solving|solves? problems?)\b/.test(text)) {
      detectedTopics.push(
        'Software Engineering',
        'Information Systems'
      )
    }

    if (/\b(creative|creativity|innovation|design)\b/.test(text)) {
      detectedTopics.push(
        'Human Computer Interaction',
        'Design Thinking'
      )
    }
  }

  const explicitTopics = rawText
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter((item) => {
      const words = item.split(/\s+/)

      return (
        item.length >= 3 &&
        item.length <= 70 &&
        words.length <= 6 &&
        !/\b(i|my|me|am|want|like|student|interested|learn|things|because|and)\b/i.test(item)
      )
    })

  return uniqueTopics([
    ...detectedTopics,
    ...explicitTopics,
  ]).slice(0, 8)
}

function getFieldTopics(field) {
  const matchingField = Object.keys(fieldTopics).find(
    (item) => normalize(item) === normalize(field)
  )

  return matchingField
    ? fieldTopics[matchingField]
    : []
}

function getPaperText(paper) {
  return normalize(
    [
      paper.title,
      paper.field,
      paper.discipline,
      paper.description,
      paper.type,
      paper.keywords,
    ]
      .filter(Boolean)
      .join(' ')
  )
}

function matchesTopic(paper, topic) {
  const text = getPaperText(paper)
  const normalizedTopic = normalize(topic)

  if (!normalizedTopic) return false

  const aliases = {
    'artificial intelligence': [
      'machine learning',
      'deep learning',
      'neural networks',
      'artificial intelligence',
    ],

    'software engineering': [
      'software development',
      'software architecture',
      'software testing',
      'software engineering',
      'software design',
    ],

    'human computer interaction': [
      'human computer interaction',
      'user experience',
      'user interface',
      'usability',
      'interaction design',
    ],

    'information systems': [
      'information systems',
      'management information systems',
      'enterprise systems',
      'information management',
    ],

    cybersecurity: [
      'cybersecurity',
      'cyber security',
      'network security',
      'information security',
      'computer security',
    ],

    'data science': [
      'data science',
      'data mining',
      'data analytics',
      'big data',
      'predictive analytics',
    ],

    'design thinking': [
      'design thinking',
      'human centered design',
      'user centered design',
      'creative problem solving',
    ],
  }

  const searchTerms = uniqueTopics([
    normalizedTopic,
    ...(aliases[normalizedTopic] || []),
  ])

  return searchTerms.some((term) =>
    ` ${text} `.includes(
      ` ${normalize(term)} `
    )
  )
}

function isReviewPaper(paper) {
  const text = normalize(
    `${paper.type || ''} ${paper.title || ''}`
  )

  return /\b(review|survey|meta analysis)\b/.test(
    text
  )
}

function normalizeDoi(doi) {
  return String(doi || '')
    .toLowerCase()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//, '')
    .trim()
}

function removeDuplicates(papers) {
  const ids = new Set()
  const titles = new Set()
  const dois = new Set()

  return papers.filter((paper) => {
    const id = String(paper.id)
    const title = normalize(paper.title)
    const doi = normalizeDoi(paper.doi)

    if (
      ids.has(id) ||
      (title && titles.has(title)) ||
      (doi && dois.has(doi))
    ) {
      return false
    }

    ids.add(id)

    if (title) titles.add(title)
    if (doi) dois.add(doi)

    return true
  })
}

function RecommendationCard({
  paper,
  reason,
  savedPapers,
  onToggleSavedPaper,
  onOpenPaper,
}) {
  const isSaved = savedPapers.some(
    (id) => String(id) === String(paper.id)
  )

  return (
    <div
      style={{
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div
        style={{
          background: '#F3EDE6',
          borderLeft: `3px solid ${colors.gold}`,
          borderRadius: '6px',
          padding: '12px 14px',
          color: colors.navy,
          fontSize: '12px',
          lineHeight: 1.6,
        }}
      >
        <strong
          style={{
            color: colors.burgundy,
            display: 'block',
            marginBottom: '4px',
          }}
        >
          WHY THIS RESOURCE?
        </strong>

        {reason}
      </div>

      <ResearchPaperCard
        paper={paper}
        isSaved={isSaved}
        onToggleSaved={() =>
          onToggleSavedPaper?.(
            paper.isDynamic ? paper : paper.id
          )
        }
        onOpenPaper={() =>
          onOpenPaper?.(paper)
        }
      />
    </div>
  )
}

function ResearchRecommendations({
  studentProfile = null,
  selectedInterests = [],
  savedPapers = [],
  onToggleSavedPaper,
  onOpenPaper,
  onEditProfile,
  onExplore,
}) {
  const academicField = String(
    studentProfile?.academicField || ''
  ).trim()

const profileInterests = getProfileInterests(
  studentProfile?.researchInterests,
  academicField
)

  const personalInterests = uniqueTopics([
    ...profileInterests,
    ...selectedInterests,
  ])

  const suggestedTopics = getFieldTopics(
    academicField
  )

  const topics = uniqueTopics([
    ...personalInterests,
    ...suggestedTopics,
    ...(
      academicField &&
      academicField !== 'Other' &&
      suggestedTopics.length === 0
        ? [academicField]
        : []
    ),
  ]).slice(0, 12)

  const [selectedTopic, setSelectedTopic] =
    useState('')

    const liveResultsRef = useRef(null)

  const [livePapers, setLivePapers] =
    useState([])

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [retryCount, setRetryCount] =
    useState(0)

  const activeTopic = topics.includes(selectedTopic)
  ? selectedTopic
  : ''
 useEffect(() => {
  if (activeTopic) {
    liveResultsRef.current?.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    })
  }
}, [activeTopic])

  const curatedRecommendations = researchPapers
    .map((paper) => {
      const matchingInterests =
        personalInterests.filter((interest) =>
          matchesTopic(paper, interest)
        )

      const matchingTopics =
        suggestedTopics.filter((topic) =>
          matchesTopic(paper, topic)
        )

      const matchesField =
        academicField !== 'Other' &&
        matchesTopic(paper, academicField)

      const matches =
        matchingInterests.length > 0 ||
        matchingTopics.length > 0 ||
        matchesField

      const score =
        matchingInterests.length * 5 +
        matchingTopics.length * 2 +
        (matchesField ? 3 : 0) +
        (paper.level === 'Beginner' ? 2 : 0) +
        (isReviewPaper(paper) ? 1 : 0)

      const reason =
        matchingInterests.length > 0
          ? `Related to your research interest: ${matchingInterests.join(', ')}.`
          : matchingTopics.length > 0
            ? `Related to a research area within your academic field: ${matchingTopics.join(', ')}.`
            : `Related to your academic field: ${academicField}.`

      return {
        paper,
        matches,
        score,
        reason,
      }
    })
    .filter(
      (item) =>
        item.matches &&
        item.paper.openAccess === true
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)

  useEffect(() => {
    if (!activeTopic || activeTopic.length < 3) {
      setLivePapers([])
      setLoading(false)
      setError('')
      return
    }

    const controller = new AbortController()

    setLoading(true)
    setError('')
    setLivePapers([])

    async function loadRecommendations() {
      try {
        const data = await searchResearchPapers(
          activeTopic,
          controller.signal
        )

        if (controller.signal.aborted) return

        const papers = (data.results || [])
          .filter(
            (work) =>
              typeof work.id === 'string' &&
              work.open_access?.is_oa === true
          )
          .map(formatResearchPaper)

        const ranked = removeDuplicates(papers)
  .filter((paper) =>
    matchesTopic(paper, activeTopic)
  )
          .sort((a, b) => {
            const score = (paper) =>
              (matchesTopic(paper, activeTopic)
                ? 5
                : 0) +
              (isReviewPaper(paper) ? 3 : 0) +
              (paper.hasPdfSources ? 1 : 0)

            return score(b) - score(a)
          })

        setLivePapers(ranked)
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          'Research recommendations are temporarily unavailable. Please try again or explore another research topic.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadRecommendations()

    return () => controller.abort()
  }, [activeTopic, retryCount])

  const recommendedLivePapers = livePapers
    .filter((paper) => {
      return !curatedRecommendations.some(
        ({ paper: curated }) => {
          const paperDoi = normalizeDoi(paper.doi)
          const curatedDoi = normalizeDoi(
            curated.doi
          )

          return (
            normalize(paper.title) ===
              normalize(curated.title) ||
            (
              paperDoi &&
              paperDoi === curatedDoi
            )
          )
        }
      )
    })
    .slice(0, 6)

  return (
    <section
      style={{
        paddingTop: '8px',
        paddingBottom: '24px',
      }}
    >
      {!activeTopic && (
  <div style={styles.hero}>
        <span
          style={{
            ...styles.eyebrow,
            color: colors.gold,
          }}
        >
          YOUR PERSONALIZED RESEARCH JOURNEY
        </span>

        <h2
          style={{
            ...styles.heading,
            color: '#FFFFFF',
          }}
        >
          Discover research that inspires you.
        </h2>

        <p
          style={{
            ...styles.description,
            color: '#D5DCE5',
            maxWidth: '650px',
          }}
        >
          Explore academic publications and research
          directions aligned with your academic
          background, personal interests and
          learning goals.
        </p>

        <div style={styles.profileGrid}>
          <div style={styles.profileCard}>
            <span style={styles.profileLabel}>
              YOUR ACADEMIC FIELD
            </span>

            <strong
              style={{
                color: '#FFFFFF',
                fontSize: '16px',
              }}
            >
              {academicField || 'Not specified'}
            </strong>
          </div>

          <div style={styles.profileCard}>
            <span style={styles.profileLabel}>
              YOUR RESEARCH INTERESTS
            </span>

            <strong
              style={{
                color: '#FFFFFF',
                fontSize: '14px',
                lineHeight: 1.7,
                overflowWrap: 'anywhere',
              }}
            >
              {personalInterests.length > 0
                ? personalInterests.join(', ')
                : 'Not specified'}
            </strong>
          </div>

          <div style={styles.profileCard}>
            <span style={styles.profileLabel}>
              SUGGESTED RESEARCH DIRECTIONS
            </span>

            <strong
              style={{
                color: '#FFFFFF',
                fontSize: '26px',
              }}
            >
              {topics.length}
            </strong>
          </div>
        </div>

        {typeof onEditProfile === 'function' && (
          <button
            type="button"
            onClick={onEditProfile}
            style={{
              background: colors.gold,
              color: colors.navy,
              border: 'none',
              borderRadius: '8px',
              padding: '12px 18px',
              marginTop: '22px',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Update Academic Profile →
          </button>
        )}
      </div>
      )}

      {topics.length === 0 ? (
        <div className="sp-paper-empty">
          <h3>Make research personal.</h3>

          <p>
            Add your academic field and research
            interests to your profile to discover
            personalized research recommendations.
          </p>

          {typeof onEditProfile === 'function' && (
            <button
              type="button"
              onClick={onEditProfile}
            >
              Complete Academic Profile
            </button>
          )}

          {typeof onExplore === 'function' && (
            <button
              type="button"
              onClick={() => onExplore('')}
              style={{
                ...styles.secondaryButton,
                marginTop: '12px',
              }}
            >
              Explore Research Resources
            </button>
          )}
        </div>
      ) : (
        <>
          <section
  style={{
    ...styles.section,
    display: activeTopic ? 'none' : 'block',
  }}
>
  <span style={styles.eyebrow}>
    EXPLORE YOUR INTERESTS
            </span>

            <h3 style={styles.sectionHeading}>
              Suggested research directions
            </h3>

            <p
              style={{
                ...styles.description,
                color: colors.muted,
              }}
            >
              Select a research topic to discover
              related academic publications.
            </p>

            <div style={styles.topicGrid}>
              {topics.map((topic, index) => {
                const isActive =
                  activeTopic === topic

                const isPersonal =
                  personalInterests.some(
                    (interest) =>
                      normalize(interest) ===
                      normalize(topic)
                  )

                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={isActive}
                   onClick={() => {
  setSelectedTopic(topic)
}}
                    style={{
                      textAlign: 'left',
                        padding: '14px 16px',
                      borderRadius: '12px',
                      border: `1px solid ${
                        isActive
                          ? colors.burgundy
                          : colors.border
                      }`,
                      background: isActive
                        ? '#F4E9EC'
                        : '#FFFFFF',
                      color: colors.navy,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      transition:
                        'background 0.2s ease, border-color 0.2s ease',
                    }}
                  >
                    <span
                      style={{
                        color: colors.burgundy,
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '1px',
                      }}
                    >
                      {String(index + 1).padStart(
                        2,
                        '0'
                      )}
                      {' / '}
                      {isPersonal
                        ? 'YOUR INTEREST'
                        : 'YOUR FIELD'}
                    </span>

                    <h4
                      style={{
                        fontSize: '16px',
                        lineHeight: 1.5,
                        margin: '12px 0',
                        color: colors.navy,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {topic}
                    </h4>

                    <span
                      style={{
                        fontSize: '12px',
                        color: colors.burgundy,
                        fontWeight: 600,
                      }}
                    >
                      Discover papers →
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {!activeTopic && curatedRecommendations.length > 0 && (
            <section style={styles.section}>
              <div className="sp-research-section-header">
                <div>
                  <span style={styles.eyebrow}>
                    SCHOLARPATH COLLECTION
                  </span>

                  <h2>
                    Recommended curated resources
                  </h2>

                  <p>
                    Selected publications related
                    to your academic background
                    and research interests.
                  </p>
                </div>

                <span className="sp-paper-results-count">
                 {curatedRecommendations.length}
                {' '}
                {curatedRecommendations.length === 1
            ? 'resource'
            : 'resources'}
                </span>
              </div>

              <div className="sp-paper-grid">
                {curatedRecommendations.map(
                  ({ paper, reason }) => (
                    <RecommendationCard
                      key={paper.id}
                      paper={paper}
                      reason={reason}
                      savedPapers={savedPapers}
                      onToggleSavedPaper={
                        onToggleSavedPaper
                      }
                      onOpenPaper={onOpenPaper}
                    />
                  )
                )}
              </div>
            </section>
          )}

        <section
  ref={liveResultsRef}
  style={{
    ...styles.section,
    display: activeTopic ? 'block' : 'none',
    scrollMarginTop: '24px',
  }}
>
  <button
    type="button"
    onClick={() => setSelectedTopic('')}
    style={{
      ...styles.secondaryButton,
      marginBottom: '24px',
    }}
  >
    ← Back to recommendations
  </button>

  <div style={styles.hero}>
    <span
      style={{
        ...styles.eyebrow,
        color: colors.gold,
      }}
    >
      EXPLORE YOUR RESEARCH INTEREST
    </span>

    <h2
      style={{
        ...styles.heading,
        color: '#FFFFFF',
      }}
    >
      {activeTopic}
    </h2>

    <p
      style={{
        ...styles.description,
        color: '#D5DCE5',
        marginBottom: 0,
      }}
    >
      Discover relevant academic publications,
      review papers and research opportunities
      related to {activeTopic}.
    </p>
  </div>
            <div className="sp-research-section-header">
              <div>
                <span style={styles.eyebrow}>
                  PERSONALIZED DISCOVERY / OPENALEX
                </span>

                <h2>
            Recommended publications
                </h2>

                <p>
                  Discover open-access publications
                  related to {activeTopic}.
                </p>
              </div>

              {!loading && !error && (
                <span className="sp-paper-results-count">
                 {recommendedLivePapers.length}
                {' '}
                {recommendedLivePapers.length === 1
                ? 'recommendation'
                 : 'recommendations'}
                </span>
              )}
            </div>

            <div style={styles.notice}>
              Recommendations are based on your
              selected research topic. Relevant
              review and survey publications are
              prioritized among the retrieved
              results. Reading difficulty and
              PDF availability must be checked
              separately.
            </div>

            {loading && (
              <div
                className="sp-paper-empty"
                role="status"
                aria-live="polite"
              >
                <span className="sp-paper-empty-icon">
                  ⌕
                </span>

                <h3>
                  Finding research for you...
                </h3>

                <p>
                  Discovering open-access
                  publications related to{' '}
                  {activeTopic}.
                </p>
              </div>
            )}

            {!loading && error && (
              <div
                className="sp-paper-empty"
                role="alert"
              >
                <h3>
                  Recommendations unavailable
                </h3>

                <p>{error}</p>

                <button
                  type="button"
                  onClick={() =>
                    setRetryCount(
                      (previous) => previous + 1
                    )
                  }
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading &&
              !error &&
              recommendedLivePapers.length > 0 && (
                <div className="sp-paper-grid">
                  {recommendedLivePapers.map(
                    (paper) => (
                      <RecommendationCard
                        key={paper.id}
                        paper={paper}
                        reason={
                          `Retrieved for your selected topic: ${activeTopic}.` +
                          (
                            isReviewPaper(paper)
                              ? ' Identified as a potential review or survey resource.'
                              : ''
                          )
                        }
                        savedPapers={savedPapers}
                        onToggleSavedPaper={
                          onToggleSavedPaper
                        }
                        onOpenPaper={onOpenPaper}
                      />
                    )
                  )}
                </div>
              )}

            {!loading &&
              !error &&
              recommendedLivePapers.length === 0 && (
                <div className="sp-paper-empty">
                  <h3>
                    No additional recommendations
                  </h3>

                  <p>
                    Select another research topic
                    or explore publications using
                    the research discovery section.
                  </p>
                </div>
              )}

            {typeof onExplore === 'function' && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginTop: '24px',
                }}
              >
                <button
                  type="button"
                  style={styles.secondaryButton}
                  onClick={() =>
                    onExplore(activeTopic)
                  }
                >
                  Explore More Research →
                </button>
              </div>
            )}
          </section>

          <div
            style={{
              ...styles.notice,
              borderLeft: `3px solid ${colors.gold}`,
            }}
          >
            <strong>
              About your recommendations
            </strong>

            <p style={{ margin: '8px 0 0' }}>
              ScholarPath uses your academic profile,
              research interests and topic selection
              to discover relevant publications.
              Research data is provided by OpenAlex.
              Recommendations are intended to support
              academic exploration and do not replace
              independent evaluation of research
              quality or suitability.
            </p>
          </div>
        </>
      )}
    </section>
  )
}

export default ResearchRecommendations