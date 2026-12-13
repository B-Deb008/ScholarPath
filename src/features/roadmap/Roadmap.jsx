import { useEffect, useState } from 'react'
import { getRoadmap } from '../../services/api'
import '../../styles/roadmap.css'

const pathways = [
  {
    id: 'research',
    title: 'Research Journey',
    subtitle:
      'Build a foundation for discovering and understanding research.',
  },
  {
    id: 'study_abroad',
    title: 'Study Abroad',
    subtitle:
      'Plan your overseas studies, whether research-based, project-based, or coursework-based.',
  },
]

const emptyProgress = {
  total: 0,
  completed: 0,
  percentage: 0,
}

const milestoneDetails = {
  explore_research_fields: {
    description:
      'Add your research interests to your academic profile.',
    page: 'profile',
    button: 'Update Profile',
  },

  save_research_papers: {
    description:
      'Discover and save a research paper to your personal library.',
    page: 'research',
    button: 'Explore Research',
  },

  review_research_papers: {
    description:
      'Review a saved research paper and change its reading status to Completed.',
    page: 'library',
    button: 'Open Library',
  },

  develop_research_skills: {
    description:
      'Organize your saved research papers using a named collection.',
    page: 'library',
    button: 'Organize Library',
  },

  define_research_direction: {
    description:
      'Record your research insights using personal notes on a saved paper.',
    page: 'library',
    button: 'Add Research Notes',
  },

  choose_destinations: {
    description:
      'Select your preferred study destinations in your academic profile.',
    page: 'profile',
    button: 'Update Profile',
  },

  shortlist_universities: {
    description:
      'Explore universities and save a suitable university to My Applications.',
    page: 'scholarships',
    button: 'Explore Universities',
  },

  shortlist_scholarships: {
    description:
      'Explore scholarship opportunities and save a suitable scholarship.',
    page: 'scholarships',
    button: 'Explore Scholarships',
  },

  prepare_documents: {
    page: 'scholarships',
    button: 'Explore Study Abroad',
  },

  plan_funding: {
    page: 'scholarships',
    button: 'Explore Study Abroad',
  },
}

export default function Roadmap({ onNavigate }) {
  const [selected, setSelected] = useState('research')
  const [tasks, setTasks] = useState([])
  const [progress, setProgress] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRoadmap() {
      setLoading(true)
      setError('')

      try {
        const data = await getRoadmap(controller.signal)

        if (!controller.signal.aborted) {
          setTasks(data.tasks || [])
          setProgress(data.progress || {})
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message || 'Unable to load your roadmap.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadRoadmap()

    return () => controller.abort()
  }, [reload])

  const active = pathways.find(
    (path) => path.id === selected
  )

  const activeTasks = tasks.filter(
    (task) => task.category === selected
  )

  const overallProgress =
    progress.overall || emptyProgress

  const activeProgress =
    progress[selected] || emptyProgress

  return (
    <section className="sp-roadmap">
      <header className="sp-roadmap-intro">
        <span className="sp-roadmap-kicker">
          YOUR ACADEMIC WORKSPACE / ROADMAP
        </span>

        <h1>My Academic Roadmap</h1>

        <p>
          Follow your research journey and study-abroad
          preparation through milestones connected to
          your activity in ScholarPath.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            padding: '14px 18px',
            marginBottom: '18px',
            borderRadius: '10px',
            background: '#fef2f2',
            color: '#b91c1c',
          }}
        >
          {error}

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              setReload((value) => value + 1)
            }
            style={{
              marginLeft: '12px',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="sp-roadmap-panel">
          <p role="status">
            Loading your academic roadmap...
          </p>
        </div>
      ) : (
        <>
          <div className="sp-roadmap-summary">
            <div className="sp-roadmap-summary-card">
              <span>Overall progress</span>

              <strong>
                {overallProgress.percentage}%
              </strong>

              <p>
                {overallProgress.completed} of{' '}
                {overallProgress.total} milestones completed
              </p>
            </div>

            {pathways.map((path) => {
              const pathProgress =
                progress[path.id] || emptyProgress

              return (
                <button
                  key={path.id}
                  type="button"
                  className={`sp-roadmap-summary-card sp-roadmap-summary-button ${
                    selected === path.id ? 'selected' : ''
                  }`}
                  onClick={() => setSelected(path.id)}
                >
                  <span>{path.title}</span>

                  <strong>
                    {pathProgress.percentage}%
                  </strong>

                  <p>
                    {pathProgress.completed} of{' '}
                    {pathProgress.total} milestones completed
                  </p>
                </button>
              )
            })}
          </div>

          <div className="sp-roadmap-panel">
            <div className="sp-roadmap-panel-header">
              <div>
                <span className="sp-roadmap-kicker">
                  YOUR PERSONALIZED PATHWAY
                </span>

                <h2>Track your progress</h2>
              </div>

              <div
                className="sp-roadmap-switch"
                role="group"
                aria-label="Choose a roadmap pathway"
              >
                {pathways.map((path) => (
                  <button
                    key={path.id}
                    type="button"
                    className={
                      selected === path.id ? 'active' : ''
                    }
                    onClick={() => setSelected(path.id)}
                    aria-pressed={selected === path.id}
                  >
                    {path.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-roadmap-progress">
              <div className="sp-roadmap-progress-top">
                <div>
                  <span>CURRENT PATHWAY</span>

                  <h3>{active.title}</h3>
                </div>

                <strong>
                  {activeProgress.percentage}%
                </strong>
              </div>

              <div
                className="sp-roadmap-track"
                role="progressbar"
                aria-valuenow={activeProgress.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${active.title} progress`}
              >
                <div
                  style={{
                    width: `${activeProgress.percentage}%`,
                  }}
                />
              </div>

              <p>{active.subtitle}</p>
            </div>

            <div className="sp-roadmap-milestones">
              {activeTasks.length === 0 && (
                <p>No milestones available.</p>
              )}

              {activeTasks.map((task, position) => {
                const done = task.is_completed

                const details =
                  milestoneDetails[task.task_key] || {}

                const destination =
                  details.page ||
                  (selected === 'research'
                    ? 'research'
                    : 'scholarships')

                return (
                  <div
                    key={task.task_key}
                    className={`sp-roadmap-milestone ${
                      done ? 'completed' : ''
                    }`}
                  >
                    <div className="sp-roadmap-step">
                      {done
                        ? '✓'
                        : String(position + 1).padStart(
                            2,
                            '0'
                          )}
                    </div>

                    <div className="sp-roadmap-task">
                      <span>
                        MILESTONE{' '}
                        {String(position + 1).padStart(
                          2,
                          '0'
                        )}
                      </span>

                      <h3>{task.title}</h3>

                      <p>
                        {done
                          ? 'Completed based on your recorded activity.'
                          : task.description ||
                            details.description ||
                            'Continue your preparation in ScholarPath.'}
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: '10px',
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '7px 12px',
                          borderRadius: '7px',
                          fontSize: '12px',
                          fontWeight: '600',
                          background: done
                            ? '#eaf4ed'
                            : '#f4efeb',
                          color: done
                            ? '#397451'
                            : '#8b715e',
                        }}
                      >
                        {done ? '✓ Completed' : 'Pending'}
                      </span>

                      {!done && (
                        <button
                          type="button"
                          onClick={() =>
                            onNavigate?.(destination)
                          }
                          style={{
                            padding: '10px 15px',
                            border: '1px solid #742d43',
                            borderRadius: '8px',
                            background: 'transparent',
                            color: '#742d43',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                          }}
                        >
                          {details.button || 'Explore'}
                          {' →'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="sp-roadmap-bottom">
              <p>
                Your progress reflects recorded activity
                in ScholarPath. Return here after completing
                relevant activities to view your updated
                milestones.
              </p>

              <button
                type="button"
                onClick={() =>
                  onNavigate?.(
                    selected === 'research'
                      ? 'research'
                      : 'scholarships'
                  )
                }
              >
                {selected === 'research'
                  ? 'Explore Research'
                  : 'Explore Study Abroad'}
                {' →'}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}